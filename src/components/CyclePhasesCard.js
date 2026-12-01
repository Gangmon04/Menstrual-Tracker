import React from 'react';
import { Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Card } from '../ui';
import { fmtShort } from '../dates';
import { useI18n } from '../i18n';

const PHASE_KEYS = ['menstrual', 'follicular', 'ovulation', 'luteal'];

export default function CyclePhasesCard({ info }) {
  const C = useTheme();
  const { t, dict } = useI18n();
  if (info.empty) return null;

  const ranges = info.phaseRanges || {};
  const monthsShort = dict.monthsShort;

  const phaseDot = (key) => {
    if (key === 'menstrual') return C.rose;
    if (key === 'follicular') return C.barOld;
    if (key === 'ovulation') return C.ovulationInk;
    return C.wine;
  };

  return (
    <Card style={{ paddingVertical: 18, gap: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <View>
          <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 20, color: C.ink }}>
            {t('phasesCard.title')}
          </Text>
          <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted, marginTop: 2 }}>
            {t('phasesCard.subtitle')}
          </Text>
        </View>
        <View style={{ backgroundColor: C.blush, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.onPeriod }}>
            {t('prediction.todayDay', { day: info.cycleDay })}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <View style={{ flex: 1, minWidth: 135, backgroundColor: C.fertileBg, borderRadius: 16, padding: 12 }}>
          <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.fertileInk }}>{t('phasesCard.fertileWindow')}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, marginTop: 3 }}>
            {fmtShort(info.fertileStartISO, monthsShort)} – {fmtShort(info.fertileEndISO, monthsShort)}
          </Text>
        </View>
        <View style={{ flex: 1, minWidth: 135, backgroundColor: C.ovulationBg, borderRadius: 16, padding: 12 }}>
          <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.ovulationInk }}>{t('phasesCard.ovulationDate')}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, marginTop: 3 }}>
            {fmtShort(info.ovISO, monthsShort)}
          </Text>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        {PHASE_KEYS.map((key) => {
          const active = info.phaseKey === key;
          const r = ranges[key] || { start: 1, end: 1 };
          return (
            <View
              key={key}
              style={{
                backgroundColor: active ? C.blush : C.cream,
                borderRadius: 18,
                padding: 12,
                borderWidth: 1.5,
                borderColor: active ? C.rose : C.line,
                gap: 4,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: phaseDot(key) }} />
                <Text style={{ flex: 1, fontFamily: F.semi, fontSize: 14, color: C.ink }}>
                  {t(`phases.${key}.name`)}
                </Text>
                <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted }}>
                  {t('phasesCard.dayRange', { start: r.start, end: r.end })}
                </Text>
                {active ? (
                  <View style={{ backgroundColor: C.rose, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.onAccent }}>
                      {t('phasesCard.currentBadge')}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={{ fontFamily: F.reg, fontSize: 12, lineHeight: 17, color: C.muted }}>
                {t(`phases.${key}.desc`)}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={{ fontFamily: F.reg, fontSize: 11, lineHeight: 16, color: C.muted }}>
        {t('phasesCard.disclaimer')}
      </Text>
    </Card>
  );
}
