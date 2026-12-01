import React from 'react';
import { Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { fmtWeekday } from '../dates';
import { useI18n } from '../i18n';

export default function PredictionCard({ info }) {
  const C = useTheme();
  const { t, dict } = useI18n();

  if (info.empty) {
    return (
      <View style={{ backgroundColor: C.wine, borderRadius: 32, padding: 22, gap: 8 }}>
        <Text style={{ fontFamily: F.semi, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', color: C.onWineTitle }}>
          {t('prediction.welcome')}
        </Text>
        <Text style={{ fontFamily: F.display, fontSize: 30, lineHeight: 36, color: C.onAccent }}>
          {t('prediction.logFirstTitle')}
        </Text>
        <Text style={{ fontFamily: F.reg, fontSize: 15, lineHeight: 22, color: C.onWine }}>
          {t('prediction.logFirstBody')}
        </Text>
      </View>
    );
  }

  const { daysLeft, daysLate, avg, cycleDay, periodLen, nextISO } = info;
  let headline =
    daysLeft === 1
      ? t('prediction.inOneDay')
      : t('prediction.inDays', { n: daysLeft });
  if (daysLeft === 0 && daysLate === 0) headline = t('prediction.today');
  if (daysLate > 0) {
    headline =
      daysLate === 1
        ? t('prediction.daysLateOne')
        : t('prediction.daysLate', { n: daysLate });
  }

  const marker = Math.min(cycleDay, avg);
  const ticks = [];
  for (let i = 1; i <= avg; i++) {
    let bg = 'rgba(255,255,255,0.22)';
    let h = 22;
    if (i <= periodLen) bg = '#FFB3C4';
    else if (i < marker) bg = '#D79AAB';
    if (i === marker) {
      bg = C.onAccent;
      h = 40;
    }
    ticks.push(<View key={i} style={{ flex: 1, height: h, borderRadius: 4, backgroundColor: bg }} />);
  }

  return (
    <View style={{ backgroundColor: C.wine, borderRadius: 32, paddingTop: 26, paddingHorizontal: 22, paddingBottom: 22, gap: 18 }}>
      <View>
        <Text style={{ fontFamily: F.semi, fontSize: 12, letterSpacing: 0.9, textTransform: 'uppercase', color: C.onWineTitle }}>
          {t('prediction.nextPeriod')}
        </Text>
        <Text
          style={{ fontFamily: F.display, fontSize: 40, lineHeight: 48, color: C.onAccent, marginTop: 6 }}
        >
          {headline}
        </Text>
        <Text style={{ fontFamily: F.reg, fontSize: 15, color: C.onWine, marginTop: 4 }}>
          {t('prediction.aroundDate', { date: fmtWeekday(nextISO, dict.weekdaysShort, dict.monthsShort) })}
        </Text>
      </View>
      <View>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('prediction.cycleDayLabel', { day: cycleDay, avg })}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 3, height: 44 }}
        >
          {ticks}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.onWine }}>{t('prediction.day1')}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.onAccent }}>
            {t('prediction.todayDay', { day: cycleDay })}
          </Text>
          <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.onWine }}>
            {t('prediction.dayN', { day: avg })}
          </Text>
        </View>
      </View>
    </View>
  );
}
