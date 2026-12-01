import AsyncStorage from '@react-native-async-storage/async-storage';
import { isValidISO, todayISO } from './dates';

const KEY = 'cycle-tracker:v1';

export const INITIAL_STATE = {
  periods: [],
  remind: true,
  remindDays: 2,
  remindOnExpected: true,
  remindCustomNote: '',
  remindHour: 9,
  remindMinute: 0,
  cycleLen: null,
  periodLen: 5,
  theme: 'light',
  language: 'en',
  lockEnabled: false,
  biometricsEnabled: false,
};

const clamp = (v, min, max, fb) =>
  Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Math.round(Number(v)))) : fb;

function sanitizePeriods(list) {
  if (!Array.isArray(list)) return [];
  const valid = [];
  for (const p of list) {
    if (p && isValidISO(p.start) && isValidISO(p.end) && p.end >= p.start) {
      valid.push({ start: p.start, end: p.end });
    }
  }
  valid.sort((a, b) => (a.start < b.start ? 1 : -1));
  const out = [];
  for (const p of valid) {
    if (!out.some((k) => !(p.end < k.start || p.start > k.end))) {
      out.push(p);
    }
  }
  return out;
}

export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...INITIAL_STATE,
      ...parsed,
      periods: sanitizePeriods(parsed.periods),
      remindDays: clamp(parsed.remindDays, 1, 7, 2),
      remindHour: clamp(parsed.remindHour, 0, 23, 9),
      remindMinute: clamp(parsed.remindMinute, 0, 59, 0),
      cycleLen:
        parsed.cycleLen === null || parsed.cycleLen === undefined
          ? null
          : clamp(parsed.cycleLen, 21, 45, null),
      periodLen: clamp(parsed.periodLen, 1, 10, 5),
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      language: parsed.language === 'ta' ? 'ta' : 'en',
      lockEnabled: Boolean(parsed.lockEnabled),
      biometricsEnabled: Boolean(parsed.biometricsEnabled),
    };
  } catch (e) {
    return null;
  }
}

export async function saveState(state) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // Storage failure should never crash the app.
  }
}

export async function clearAllStorage() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch (e) {
    // Ignore error
  }
}

export function exportBackup(state) {
  return JSON.stringify(
    {
      app: 'cycle-tracker',
      version: 2,
      exportedAt: todayISO(),
      periods: Array.isArray(state.periods) ? state.periods : [],
      remind: Boolean(state.remind),
      remindDays: state.remindDays ?? 2,
      remindOnExpected: state.remindOnExpected !== false,
      remindCustomNote: state.remindCustomNote || '',
      remindHour: state.remindHour ?? 9,
      remindMinute: state.remindMinute ?? 0,
      cycleLen: state.cycleLen ?? null,
      periodLen: state.periodLen ?? 5,
      theme: state.theme === 'dark' ? 'dark' : 'light',
      language: state.language === 'ta' ? 'ta' : 'en',
    },
    null,
    2
  );
}

export function parseBackup(raw, t) {
  const msg = (key, fb) => (typeof t === 'function' ? t(key) : fb);
  if (!raw || typeof raw !== 'string' || !raw.trim()) {
    return { ok: false, error: msg('backup.missingInput', 'Paste your backup code or choose a backup file.') };
  }
  let obj;
  try {
    obj = JSON.parse(raw.trim());
  } catch (e) {
    return { ok: false, error: msg('backup.invalidJson', 'Invalid backup format. Please paste the full JSON backup.') };
  }
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.periods)) {
    return { ok: false, error: msg('backup.missingPeriods', 'Backup is missing period dates.') };
  }

  for (const p of obj.periods) {
    if (!p || !isValidISO(p.start) || !isValidISO(p.end) || p.end < p.start) {
      return { ok: false, error: msg('backup.invalidPeriod', 'Backup contains an invalid period date.') };
    }
  }
  const periods = sanitizePeriods(obj.periods);

  const cycleLen =
    obj.cycleLen === null || obj.cycleLen === undefined
      ? null
      : clamp(obj.cycleLen, 21, 45, null);

  return {
    ok: true,
    state: {
      periods,
      remind: typeof obj.remind === 'boolean' ? obj.remind : true,
      remindDays: clamp(obj.remindDays, 1, 7, 2),
      remindOnExpected: typeof obj.remindOnExpected === 'boolean' ? obj.remindOnExpected : true,
      remindCustomNote: typeof obj.remindCustomNote === 'string' ? obj.remindCustomNote.slice(0, 120) : '',
      remindHour: clamp(obj.remindHour, 0, 23, 9),
      remindMinute: clamp(obj.remindMinute, 0, 59, 0),
      cycleLen,
      periodLen: clamp(obj.periodLen, 1, 10, 5),
      theme: obj.theme === 'dark' ? 'dark' : 'light',
      language: obj.language === 'ta' ? 'ta' : 'en',
    },
  };
}
