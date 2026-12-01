import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { F, useTheme } from '../theme';
import { Card, Icon } from '../ui';
import PdfReportModal from './PdfReportModal';
import { computePhaseRanges, fmtShort } from '../dates';
import { useI18n } from '../i18n';

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

function StatBox({ label, value }) {
  const C = useTheme();
  return (
    <View style={{ flex: 1, minWidth: '46%', backgroundColor: C.white, borderRadius: 22, padding: 14, gap: 4 }}>
      <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted }}>{label}</Text>
      <Text style={{ fontFamily: F.display, fontSize: 18, lineHeight: 24, color: C.ink }}>{value}</Text>
    </View>
  );
}

export default function InsightsScreen({ data, info }) {
  const C = useTheme();
  const { t, dict } = useI18n();
  const [pdfOpen, setPdfOpen] = useState(false);

  const periods = data.periods || [];
  const monthsShort = dict.monthsShort;
  const cycleLen = info.avg || 28;
  const pLen = info.periodLen || data.periodLen || 5;
  const ranges = info.phaseRanges || computePhaseRanges(pLen, cycleLen);
  const wheelSize = 148;
  const cx = wheelSize / 2;
  const cy = wheelSize / 2;
  const radius = 56;
  const strokeW = 14;
  const segGap = 16;
  const usableDeg = 360 - segGap * 4;
  const clampedDay = !info.empty && info.cycleDay ? Math.min(cycleLen, Math.max(1, info.cycleDay)) : 1;

  const rawPhases = [
    { key: 'menstrual', color: C.rose, range: ranges.menstrual },
    { key: 'follicular', color: C.barOld, range: ranges.follicular },
    { key: 'ovulation', color: C.fertileInk, range: ranges.ovulation },
    { key: 'luteal', color: C.switchOff, range: ranges.luteal },
  ];

  let cursor = segGap / 2;
  let todayDeg = cursor;
  const wheelSegments = rawPhases.map((p) => {
    const len = Math.max(1, p.range.end - p.range.start + 1);
    const sweep = Math.max(4, (len / cycleLen) * usableDeg);
    const startDeg = cursor;
    const endDeg = cursor + sweep;
    cursor = endDeg + segGap;
    if (clampedDay >= p.range.start && clampedDay <= p.range.end) {
      const frac = (clampedDay - p.range.start + 0.5) / len;
      todayDeg = startDeg + frac * sweep;
    }
    return { ...p, startDeg, endDeg, path: arcPath(cx, cy, radius, startDeg, endDeg) };
  });
  const todayPt = polar(cx, cy, radius, todayDeg);

  // Regularity insight message
  let insightMsg = t('insights.needMoreMsg');
  if (info.bars.length > 0 && info.regRangeNumbers) {
    const { lo, hi } = info.regRangeNumbers;
    const spread = Math.max(0, hi - lo);
    if (info.isRegular) {
      insightMsg = t('insights.regularMsg', {
        spread,
        unit: spread === 1 ? t('common.day') : t('common.days'),
        avg: info.histAvg,
      });
    } else {
      insightMsg = t('insights.variesMsg', { spread, lo, hi });
    }
  }

  return (
    <View style={{ gap: 16 }}>
      {/* Cycle Summary & Regularity Hero */}
      <Card style={{ backgroundColor: C.blush, borderWidth: 1, borderColor: C.pink, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 19, color: C.onPeriod }}>
            {t('insights.summaryTitle')}
          </Text>
          {info.bars.length > 0 ? (
            <View style={{ backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.onPeriod }}>
                {info.isRegular ? t('quickFacts.regular') : t('quickFacts.varies')}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={{ fontFamily: F.reg, fontSize: 13.5, lineHeight: 20, color: C.ink }}>
          {insightMsg}
        </Text>

        {!info.empty ? (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
            <View style={{ flex: 1, backgroundColor: C.white, borderRadius: 14, padding: 10 }}>
              <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted }}>{t('phasesCard.expectedPeriod')}</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, marginTop: 2 }}>
                {fmtShort(info.nextISO, monthsShort)}
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: C.white, borderRadius: 14, padding: 10 }}>
              <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted }}>{t('phasesCard.ovulationDate')}</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, marginTop: 2 }}>
                {fmtShort(info.ovISO, monthsShort)}
              </Text>
            </View>
            <View style={{ flex: 1.2, backgroundColor: C.white, borderRadius: 14, padding: 10 }}>
              <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted }}>{t('phasesCard.fertileWindow')}</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink, marginTop: 2 }}>
                {fmtShort(info.fertileStartISO, monthsShort)} – {fmtShort(info.fertileEndISO, monthsShort)}
              </Text>
            </View>
          </View>
        ) : null}
      </Card>

      {/* Core Metrics 2x2 */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <StatBox
          label={t('insights.stats.avgCycle')}
          value={info.bars.length ? `${info.histAvg} ${t('common.days')}` : t('insights.stats.noCyclesYet')}
        />
        <StatBox
          label={t('insights.stats.avgPeriod')}
          value={periods.length ? `${info.avgPeriodLen} ${t('common.days')}` : '—'}
        />
        <StatBox
          label={t('insights.stats.cycleRange')}
          value={
            info.shortestCycle && info.longestCycle
              ? info.shortestCycle === info.longestCycle
                ? `${info.shortestCycle} ${t('common.days')}`
                : `${info.shortestCycle}–${info.longestCycle} ${t('common.days')}`
              : '—'
          }
        />
        <StatBox label={t('insights.stats.loggedCount')} value={String(periods.length)} />
      </View>

      {/* Cycle Phase Diagram */}
      <Card style={{ gap: 14 }}>
        <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 19, color: C.ink }}>
          {t('insights.cycleWheelTitle')}
        </Text>

        {!info.empty ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ width: wheelSize, height: wheelSize, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={wheelSize} height={wheelSize} viewBox={`0 0 ${wheelSize} ${wheelSize}`}>
                {wheelSegments.map((seg) => (
                  <Path
                    key={seg.key}
                    d={seg.path}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={strokeW}
                    strokeLinecap="round"
                  />
                ))}
                <Circle cx={todayPt.x} cy={todayPt.y} r={8.5} fill={C.white} />
                <Circle cx={todayPt.x} cy={todayPt.y} r={5} fill={C.wine} />
              </Svg>
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  width: wheelSize,
                  height: wheelSize,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontFamily: F.display, fontSize: 21, lineHeight: 25, color: C.ink }}>
                  {t('prediction.dayN', { day: info.cycleDay })}
                </Text>
                <Text style={{ fontFamily: F.semi, fontSize: 11.5, color: C.rose, marginTop: 1 }}>
                  {t(`phases.${info.phaseKey}.short`)}
                </Text>
              </View>
            </View>

            <View style={{ flex: 1, gap: 9 }}>
              {wheelSegments.map((seg) => {
                const active = seg.key === info.phaseKey;
                return (
                  <View
                    key={seg.key}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      paddingVertical: 4,
                      paddingHorizontal: 8,
                      borderRadius: 10,
                      backgroundColor: active ? C.blush : 'transparent',
                    }}
                  >
                    <View style={{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: seg.color }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: active ? F.semi : F.reg, fontSize: 12.5, color: C.ink }}>
                        {t(`phases.${seg.key}.short`)}
                      </Text>
                      <Text style={{ fontFamily: F.reg, fontSize: 10.5, color: C.muted }}>
                        {t('phasesCard.dayRange', { start: seg.range.start, end: seg.range.end })}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <Text style={{ fontFamily: F.reg, fontSize: 13, lineHeight: 20, color: C.muted }}>
            {t('insights.cycleWheelEmpty')}
          </Text>
        )}
      </Card>

      {/* Compact PDF Export Button */}
      <Pressable
        onPress={() => setPdfOpen(true)}
        accessibilityRole="button"
        style={({ pressed }) => ({
          backgroundColor: C.white,
          borderRadius: 22,
          padding: 15,
          borderWidth: 1,
          borderColor: C.line,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: C.blush,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="file" size={18} color={C.rose} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('insights.exportReportCta')}</Text>
          <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted, marginTop: 1 }}>{t('insights.exportReportSub')}</Text>
        </View>
        <Icon name="next" size={18} color={C.muted} />
      </Pressable>

      <Text style={{ fontFamily: F.reg, fontSize: 11.5, lineHeight: 17, color: C.muted, paddingHorizontal: 8 }}>
        {t('insights.estimatesNote')}
      </Text>

      <PdfReportModal visible={pdfOpen} onClose={() => setPdfOpen(false)} data={data} info={info} />
    </View>
  );
}
