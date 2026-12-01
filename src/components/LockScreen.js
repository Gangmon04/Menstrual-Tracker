import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '../theme';
import { Icon } from '../ui';
import { useI18n } from '../i18n';
import { authenticateBiometrics, getBiometricCapabilities, verifyPin } from '../security';

const PAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'];

export default function LockScreen({ biometricsEnabled, onUnlock }) {
  const C = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [bioAvailable, setBioAvailable] = useState(false);

  const tryBio = async () => {
    const ok = await authenticateBiometrics(t('security.biometricPrompt'));
    if (ok) onUnlock();
  };

  useEffect(() => {
    let mounted = true;
    getBiometricCapabilities().then((cap) => {
      if (!mounted) return;
      const ok = Boolean(cap.available && biometricsEnabled);
      setBioAvailable(ok);
      if (ok) tryBio();
    });
    return () => { mounted = false; };
  }, [biometricsEnabled]);

  const pressDigit = async (d) => {
    if (error) setError('');
    const next = pin + d;
    if (next.length > 4) return;
    setPin(next);
    if (next.length === 4) {
      const ok = await verifyPin(next);
      if (ok) {
        setPin('');
        onUnlock();
      } else {
        setPin('');
        setError(t('security.wrongPin'));
      }
    }
  };

  const pressBackspace = () => {
    if (error) setError('');
    setPin((p) => p.slice(0, -1));
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.bg,
        paddingTop: insets.top + 32,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 24,
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <View style={{ alignItems: 'center', gap: 10, marginTop: 20 }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: C.blush,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="lock" size={28} color={C.rose} strokeWidth={2.2} />
        </View>
        <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 24, color: C.ink, textAlign: 'center' }}>
          {t('security.unlockTitle')}
        </Text>
        <Text style={{ fontFamily: F.reg, fontSize: 14, color: C.muted, textAlign: 'center', maxWidth: 260 }}>
          {t('security.unlockSubtitle')}
        </Text>

        <View style={{ flexDirection: 'row', gap: 14, marginTop: 18 }}>
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length;
            return (
              <View
                key={i}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: filled ? C.rose : 'transparent',
                  borderWidth: 2,
                  borderColor: filled ? C.rose : C.switchOff,
                }}
              />
            );
          })}
        </View>

        <Text style={{ fontFamily: F.med, fontSize: 13, color: C.danger, minHeight: 20, marginTop: 6 }}>
          {error}
        </Text>
      </View>

      <View style={{ width: '100%', maxWidth: 280, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 }}>
        {PAD.map((key) => {
          if (key === 'bio') {
            if (!bioAvailable) return <View key={key} style={{ width: '30%', height: 64 }} />;
            return (
              <Pressable
                key={key}
                onPress={tryBio}
                accessibilityRole="button"
                accessibilityLabel={t('security.useBiometrics')}
                style={({ pressed }) => ({
                  width: '30%',
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: C.blush,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: pressed ? 0.65 : 1,
                })}
              >
                <Icon name="shield" size={22} color={C.rose} />
              </Pressable>
            );
          }
          if (key === 'del') {
            return (
              <Pressable
                key={key}
                onPress={pressBackspace}
                accessibilityRole="button"
                accessibilityLabel={t('common.delete')}
                style={({ pressed }) => ({
                  width: '30%',
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: C.soft,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: pressed ? 0.65 : 1,
                })}
              >
                <Icon name="back" size={22} color={C.ink} />
              </Pressable>
            );
          }
          return (
            <Pressable
              key={key}
              onPress={() => pressDigit(key)}
              accessibilityRole="button"
              accessibilityLabel={key}
              style={({ pressed }) => ({
                width: '30%',
                height: 64,
                borderRadius: 32,
                backgroundColor: C.white,
                borderWidth: 1,
                borderColor: C.line,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text style={{ fontFamily: F.display, fontSize: 24, color: C.ink }}>{key}</Text>
            </Pressable>
          );
        })}
      </View>

      {bioAvailable ? (
        <Pressable onPress={tryBio} accessibilityRole="button" style={{ padding: 10 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.rose }}>{t('security.useBiometrics')}</Text>
        </Pressable>
      ) : (
        <View style={{ height: 32 }} />
      )}
    </View>
  );
}
