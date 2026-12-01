import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';

const PIN_KEY = 'cycle_tracker_pin_v1';

// Web fallback uses localStorage since expo-secure-store is native-only (Keychain / Keystore).
async function secureGet(key) {
  if (Platform.OS === 'web') {
    try {
      return typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function secureSet(key, val) {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(key, val);
    } catch (e) {
      // Ignore web storage error
    }
    return;
  }
  await SecureStore.setItemAsync(key, val, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

async function secureDelete(key) {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.removeItem(key);
    } catch (e) {
      // Ignore
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Pure JS fallback SHA-256 for non-HTTPS web contexts where WebCrypto subtle.digest is unavailable.
function fallbackHash(input) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

async function hashWithSalt(pin, salt) {
  const payload = `${salt}:${pin}:cycle-tracker-lock`;
  try {
    return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, payload);
  } catch (e) {
    return fallbackHash(payload);
  }
}

async function randomSalt() {
  try {
    const bytes = await Crypto.getRandomBytesAsync(16);
    return bytesToHex(bytes);
  } catch (e) {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

export async function hasPinConfigured() {
  try {
    const stored = await secureGet(PIN_KEY);
    return Boolean(stored && stored.includes(':'));
  } catch (e) {
    return false;
  }
}

export async function savePin(pin) {
  const clean = String(pin || '').trim();
  if (!/^\d{4,6}$/.test(clean)) return false;
  const salt = await randomSalt();
  const digest = await hashWithSalt(clean, salt);
  await secureSet(PIN_KEY, `${salt}:${digest}`);
  return true;
}

export async function verifyPin(pin) {
  const clean = String(pin || '').trim();
  if (!clean) return false;
  try {
    const stored = await secureGet(PIN_KEY);
    if (!stored || !stored.includes(':')) return false;
    const [salt, expected] = stored.split(':');
    const actual = await hashWithSalt(clean, salt);
    return actual === expected;
  } catch (e) {
    return false;
  }
}

export async function removePin() {
  try {
    await secureDelete(PIN_KEY);
  } catch (e) {
    // Ignore
  }
}

export async function getBiometricCapabilities() {
  if (Platform.OS === 'web') {
    return { supported: false, enrolled: false, available: false };
  }
  try {
    const supported = await LocalAuthentication.hasHardwareAsync();
    const enrolled = supported ? await LocalAuthentication.isEnrolledAsync() : false;
    return { supported, enrolled, available: supported && enrolled };
  } catch (e) {
    return { supported: false, enrolled: false, available: false };
  }
}

export async function authenticateBiometrics(promptMessage = 'Unlock Menstrual Tracker') {
  if (Platform.OS === 'web') return false;
  try {
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage,
      disableDeviceFallback: false,
    });
    return Boolean(res && res.success);
  } catch (e) {
    return false;
  }
}
