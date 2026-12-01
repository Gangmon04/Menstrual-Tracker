import React, { useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Icon } from '../ui';
import { useI18n } from '../i18n';
import { generateAndSharePdfReport } from '../reports';

export default function PdfReportModal({ visible, onClose, data, info }) {
  const C = useTheme();
  const { t, lang } = useI18n();

  const [options, setOptions] = useState({
    includePeriods: true,
    includeStats: true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const toggle = (key) => setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  const hasAny = Object.values(options).some(Boolean);

  const rows = [
    ['includePeriods', t('reports.includePeriods')],
    ['includeStats', t('reports.includeStats')],
  ];

  const handleGenerate = async () => {
    if (!hasAny || busy) return;
    setBusy(true);
    setError('');
    try {
      await generateAndSharePdfReport({ data, info, options, lang });
      onClose();
    } catch (e) {
      setError(t('reports.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
        style={{
          flex: 1,
          backgroundColor: 'rgba(18, 12, 14, 0.56)',
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 20,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          accessibilityViewIsModal
          style={{
            width: '100%',
            maxWidth: 380,
            backgroundColor: C.white,
            borderRadius: 28,
            padding: 20,
            gap: 12,
            borderWidth: 1,
            borderColor: C.line,
          }}
        >
          <View style={{ gap: 4 }}>
            <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 21, color: C.ink }}>
              {t('reports.title')}
            </Text>
            <Text style={{ fontFamily: F.reg, fontSize: 13, lineHeight: 19, color: C.muted }}>
              {t('reports.subtitle')}
            </Text>
          </View>

          <View style={{ gap: 8 }}>
            {rows.map(([key, label]) => {
              const checked = options[key];
              return (
                <Pressable
                  key={key}
                  onPress={() => toggle(key)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 16,
                    backgroundColor: checked ? C.blush : C.cream,
                    borderWidth: 1,
                    borderColor: checked ? C.rose : C.line,
                  }}
                >
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 7,
                      backgroundColor: checked ? C.rose : 'transparent',
                      borderWidth: 2,
                      borderColor: checked ? C.rose : C.switchOff,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {checked ? <Icon name="check" size={14} color={C.onAccent} strokeWidth={2.8} /> : null}
                  </View>
                  <Text style={{ flex: 1, fontFamily: F.med, fontSize: 14, color: C.ink }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          {Platform.OS === 'web' ? (
            <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted }}>{t('reports.webNotice')}</Text>
          ) : null}

          {error ? <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.danger }}>{error}</Text> : null}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flex: 1,
                height: 46,
                borderRadius: 23,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: C.soft,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('common.cancel')}</Text>
            </Pressable>
            <Pressable
              onPress={handleGenerate}
              disabled={!hasAny || busy}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flex: 1.6,
                height: 46,
                borderRadius: 23,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: !hasAny || busy ? C.switchOff : C.rose,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onAccent }}>
                {busy ? t('reports.generating') : t('reports.generateBtn')}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
