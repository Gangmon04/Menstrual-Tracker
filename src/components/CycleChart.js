import React from 'react';
import { Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Card } from '../ui';
import { useI18n } from '../i18n';

export default function CycleChart({ bars, histAvg, title, emptyText }) {
  const C = useTheme();
  const { t } = useI18n();
  const maxDays = bars.length ? Math.max(...bars.map((b) => b.days), 28) : 35;

  return (
    <Card accessibilityLabel={title || t('insights.cycleChartTitle')} style={{ paddingTop: 20, paddingBottom: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 20, color: C.ink }}>
          {title || t('insights.cycleChartTitle')}
        </Text>
        {bars.length ? (
          <Text style={{ fontFamily: F.reg, fontSize: 13, color: C.muted }}>
            {histAvg} {t('common.days')}
          </Text>
        ) : null}
      </View>
      {bars.length ? (
        <>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              gap: 10,
              height: 160,
              marginTop: 14,
              borderBottomWidth: 2,
              borderBottomColor: C.line,
            }}
          >
            {bars.map((b, i) => {
              const barH = Math.min(125, Math.max(14, Math.round((b.days / maxDays) * 120)));
              return (
                <View key={i} style={{ flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink }}>{b.days}</Text>
                  <View
                    style={{
                      width: '100%',
                      maxWidth: 42,
                      height: barH,
                      borderTopLeftRadius: 12,
                      borderTopRightRadius: 12,
                      borderBottomLeftRadius: 4,
                      borderBottomRightRadius: 4,
                      backgroundColor: i === bars.length - 1 ? C.rose : C.barOld,
                    }}
                  />
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            {bars.map((b, i) => (
              <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.reg, fontSize: 11, color: C.muted }}>
                {b.month}
              </Text>
            ))}
          </View>
        </>
      ) : (
        <Text style={{ fontFamily: F.reg, fontSize: 13, lineHeight: 20, color: C.muted, marginTop: 10 }}>
          {emptyText || t('insights.cycleChartEmpty')}
        </Text>
      )}
    </Card>
  );
}
