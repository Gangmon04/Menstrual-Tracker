import React from 'react';
import { Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { fmtShort } from '../dates';
import { useI18n } from '../i18n';

function Fact({ label, value }) {
  const C = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: C.white, borderRadius: 22, paddingVertical: 14, paddingHorizontal: 10, justifyContent: 'space-between' }}>
      <Text style={{ fontFamily: F.reg, fontSize: 11.5, lineHeight: 15, color: C.muted }}>
        {label}
      </Text>
      <Text style={{ fontFamily: F.display, fontSize: 16, lineHeight: 21, color: C.ink, marginTop: 4 }}>
        {value}
      </Text>
    </View>
  );
}

export default function QuickFacts({ info }) {
  const { t, dict } = useI18n();
  if (info.empty) return null;

  const regTitle = info.isRegular ? t('quickFacts.regular') : t('quickFacts.varies');
  const { lo, hi } = info.regRangeNumbers || { lo: info.avg, hi: info.avg };
  const rangeStr = (lo === hi ? String(lo) : `${lo}–${hi}`) + ' ' + t('common.days');

  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Fact label={t('quickFacts.phaseNow')} value={t(`phases.${info.phaseKey}.short`)} />
      <Fact label={t('quickFacts.ovulationEst')} value={fmtShort(info.ovISO, dict.monthsShort)} />
      <Fact label={regTitle} value={rangeStr} />
    </View>
  );
}
