import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { addDays } from './dates';
import { createTranslator } from './i18n';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
}

function periodBody(daysLeft, customNote, t) {
  let base;
  if (daysLeft === 0) base = t('notifications.expectedToday');
  else if (daysLeft === 1) base = t('notifications.expectedTomorrow');
  else base = t('notifications.expectedInDays', { days: daysLeft });
  const note = typeof customNote === 'string' ? customNote.trim() : '';
  return note ? `${base} ${note}` : base;
}

/**
 * Cancels existing scheduled notifications to avoid duplicates and schedules
 * upcoming period reminders (`remindDays` before `nextISO`) & expected day alert.
 */
export async function syncReminders(settings, nextISO) {
  if (Platform.OS === 'web') {
    return { permissionStatus: 'web', scheduledCount: 0 };
  }
  const t = createTranslator(settings?.language || 'en');
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const wantPeriod = Boolean(settings?.remind && nextISO);
    if (!wantPeriod) {
      return { permissionStatus: 'idle', scheduledCount: 0 };
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      ({ status } = await Notifications.requestPermissionsAsync());
    }
    if (status !== 'granted') {
      return { permissionStatus: status || 'denied', scheduledCount: 0 };
    }

    let scheduledCount = 0;
    const days = clampInt(settings.remindDays, 1, 7, 2);
    const hour = clampInt(settings.remindHour, 0, 23, 9);
    const minute = clampInt(settings.remindMinute, 0, 59, 0);
    const includeExpected = settings.remindOnExpected !== false;
    const now = new Date();
    const minLeft = includeExpected ? 0 : 1;

    for (let left = days; left >= minLeft; left--) {
      const [y, m, d] = addDays(nextISO, -left).split('-').map(Number);
      const when = new Date(y, m - 1, d, hour, minute, 0);
      if (when > now) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: t('notifications.periodTitle'),
            body: periodBody(left, settings.remindCustomNote, t),
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: when,
          },
        });
        scheduledCount++;
      }
    }

    return { permissionStatus: 'granted', scheduledCount };
  } catch (e) {
    return { permissionStatus: 'error', scheduledCount: 0 };
  }
}

export async function clearAllScheduledNotifications() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    // Best-effort cleanup
  }
}

// Legacy wrapper compatibility
export async function syncReminder(enabled, nextISO, remindDays = 2, remindHour = 9, remindMinute = 0) {
  return syncReminders(
    { remind: enabled, remindDays, remindHour, remindMinute, remindOnExpected: true, medRemind: false },
    nextISO
  );
}
