import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Card } from '../ui';
import CalendarCard from './CalendarCard';
import { addDays, cycleDayForDate, fmtLong, getCalendarDayMeta, ymOf } from '../dates';
import { useI18n } from '../i18n';

export default function CalendarScreen({ data, info, today, update }) {
  const C = useTheme();
  const { t, dict } = useI18n();
  const periods = data.periods || [];
  const periodLen = data.periodLen ?? 5;

  const [ym, setYm] = useState(() => ymOf(today));
  const [selectedDate, setSelectedDate] = useState(today);
  const [draft, setDraft] = useState(null);
  const [draftActive, setDraftActive] = useState(false);
  const [pickEnd, setPickEnd] = useState(false);

  const handlePickDay = (iso) => {
    setSelectedDate(iso);
    if (!draftActive) return;
    if (!pickEnd || iso < draft.start) {
      setDraft({ start: iso, end: addDays(iso, Math.max(0, periodLen - 1)) });
      setPickEnd(true);
    } else {
      setDraft((d) => ({ ...d, end: iso }));
      setPickEnd(false);
    }
  };

  const startPeriodFromSelected = () => {
    setDraft({ start: selectedDate, end: addDays(selectedDate, Math.max(0, periodLen - 1)) });
    setDraftActive(true);
    setPickEnd(true);
  };

  const saveDraft = () => {
    if (!draft || draft.end < draft.start) return false;
    const rest = periods.filter((p) => p.end < draft.start || p.start > draft.end);
    const next = [{ start: draft.start, end: draft.end }, ...rest].sort((a, b) => (a.start < b.start ? 1 : -1));
    update({ periods: next });
    setYm(ymOf(draft.start));
    setDraftActive(false);
    setPickEnd(false);
    setDraft(null);
    return true;
  };

  const clearDraft = () => {
    setDraftActive(false);
    setPickEnd(false);
    setDraft(null);
  };

  const meta = getCalendarDayMeta(selectedDate, periods, info);
  const cd = cycleDayForDate(selectedDate, periods, info.avg || 28);

  return (
    <View style={{ gap: 16 }}>
      <CalendarCard
        ym={ym}
        onChangeMonth={setYm}
        periods={periods}
        info={info}
        today={today}
        selectedDate={selectedDate}
        draft={draft}
        draftActive={draftActive}
        pickEnd={pickEnd}
        onPickDay={handlePickDay}
        onSaveDraft={saveDraft}
        onClearDraft={clearDraft}
        onJumpToday={() => {
          setYm(ymOf(today));
          setSelectedDate(today);
        }}
      />

      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.muted }}>{t('calendar.selectedDate')}</Text>
            <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 20, color: C.ink, marginTop: 2 }}>
              {fmtLong(selectedDate, dict.monthsShort)}
            </Text>
          </View>
          {cd ? (
            <View style={{ backgroundColor: C.blush, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.onPeriod }}>
                {t('calendar.cycleDayTag', { day: cd.cycleDay, phase: t(`phases.${cd.phaseKey}.short`) })}
              </Text>
            </View>
          ) : null}
        </View>

        {meta.isLoggedPeriod ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <View style={{ backgroundColor: C.rose, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.onAccent }}>{t('calendar.legendPeriod')}</Text>
            </View>
          </View>
        ) : null}

        <Pressable
          onPress={startPeriodFromSelected}
          accessibilityRole="button"
          style={({ pressed }) => ({
            minHeight: 44,
            borderRadius: 22,
            paddingHorizontal: 14,
            paddingVertical: 10,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: C.blush,
            borderWidth: 1,
            borderColor: C.rose,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.onPeriod, textAlign: 'center' }}>
            {t('calendar.startPeriodHere')}
          </Text>
        </Pressable>
      </Card>
    </View>
  );
}
