import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Card, IconButton } from '../ui';
import {
  countLabel,
  fmtLong,
  fmtShort,
  getCalendarDayMeta,
  inRange,
  monthGrid,
  stepMonth,
  ymOf,
} from '../dates';
import { useI18n } from '../i18n';

function Legend({ color, label, dashed, bordered, borderColor }) {
  const C = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View
        style={{
          width: 11,
          height: 11,
          borderRadius: 5.5,
          backgroundColor: color,
          borderWidth: dashed || bordered ? 1.5 : 0,
          borderStyle: dashed ? 'dashed' : 'solid',
          borderColor: borderColor || C.todayRing,
        }}
      />
      <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted }}>{label}</Text>
    </View>
  );
}

function MonthGrid({
  ym,
  periods,
  info,
  dailyLogs,
  today,
  selectedDate,
  draft,
  draftActive,
  onPickDay,
}) {
  const C = useTheme();
  const { dict } = useI18n();

  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        {dict.weekdaysLetter.map((d, i) => (
          <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.reg, fontSize: 12, color: C.muted, paddingBottom: 4 }}>
            {d}
          </Text>
        ))}
      </View>
      {monthGrid(ym.y, ym.m).map((row, ri) => (
        <View key={ri} style={{ flexDirection: 'row', marginBottom: 4 }}>
          {row.map((iso, ci) => {
            if (!iso) return <View key={ci} style={{ flex: 1, height: 44 }} />;

            const meta = getCalendarDayMeta(iso, periods, info, dailyLogs);
            const inDraft = draftActive && draft && inRange(iso, draft.start, draft.end);
            const isSelected = !draftActive && selectedDate === iso;

            const wrap = { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' };
            const dot = {
              width: 38,
              height: 38,
              borderRadius: 19,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: iso === today ? 2 : 0,
              borderColor: C.todayRing,
            };
            let color = C.ink;
            let weight = F.med;

            if (inDraft) {
              const first = iso === draft.start;
              const last = iso === draft.end;
              const rl = first || ci === 0 ? 20 : 0;
              const rr = last || ci === 6 ? 20 : 0;
              wrap.backgroundColor = C.blush;
              wrap.borderTopLeftRadius = rl;
              wrap.borderBottomLeftRadius = rl;
              wrap.borderTopRightRadius = rr;
              wrap.borderBottomRightRadius = rr;
              if (first || last) {
                dot.backgroundColor = C.wine;
                dot.borderWidth = iso === today ? 2 : 0;
                dot.borderColor = C.onAccent;
                color = C.onAccent;
                weight = F.semi;
              } else {
                dot.borderWidth = 1.5;
                dot.borderColor = C.rose;
                color = C.onPeriod;
                weight = F.semi;
              }
            } else if (meta.isCurrentPeriod) {
              const cur = periods[0];
              const first = iso === cur.start;
              const last = iso === cur.end;
              const rl = first || ci === 0 ? 20 : 0;
              const rr = last || ci === 6 ? 20 : 0;
              wrap.backgroundColor = C.blush;
              wrap.borderTopLeftRadius = rl;
              wrap.borderBottomLeftRadius = rl;
              wrap.borderTopRightRadius = rr;
              wrap.borderBottomRightRadius = rr;
              if (first || last) {
                dot.backgroundColor = C.rose;
                color = C.onAccent;
                weight = F.semi;
              } else {
                color = C.onPeriod;
                weight = F.semi;
              }
            } else if (meta.isEarlierPeriod) {
              dot.backgroundColor = C.pink;
              color = C.onPeriod;
              weight = F.semi;
            }

            if (isSelected && !inDraft) {
              dot.borderWidth = 2.2;
              dot.borderStyle = 'solid';
              dot.borderColor = C.ink;
            }

            return (
              <Pressable
                key={ci}
                onPress={() => onPickDay(iso)}
                accessibilityRole="button"
                accessibilityLabel={fmtLong(iso, dict.monthsShort)}
                accessibilityState={{ selected: inDraft || isSelected }}
                style={({ pressed }) => [wrap, { opacity: pressed ? 0.65 : 1 }]}
              >
                <View style={dot}>
                  <Text style={{ fontFamily: weight, fontSize: 14, color }}>{Number(iso.slice(8))}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function MiniMonth({ y, m, periods, info, today, onOpen }) {
  const C = useTheme();
  const { dict } = useI18n();
  const cur = periods[0];
  const cells = monthGrid(y, m).flat();
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={dict.months[m - 1] + ' ' + y}
      style={{ width: '31.5%', backgroundColor: C.cream, borderRadius: 14, padding: 8 }}
    >
      <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.ink, marginBottom: 6 }}>
        {dict.monthsShort[m - 1]}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((iso, i) => {
          let bg = C.line;
          if (cur && iso && inRange(iso, cur.start, cur.end)) bg = C.rose;
          else if (iso && periods.some((p) => inRange(iso, p.start, p.end))) bg = C.yearSaved;
          return (
            <View key={i} style={{ width: `${100 / 7}%`, height: 12, padding: 1 }}>
              {iso ? (
                <View
                  style={{
                    flex: 1,
                    borderRadius: 3,
                    backgroundColor: bg,
                    borderWidth: iso === today ? 1.5 : 0,
                    borderColor: C.ink,
                  }}
                />
              ) : null}
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

export default function CalendarCard({
  ym,
  onChangeMonth,
  periods,
  info,
  dailyLogs = {},
  today,
  selectedDate,
  draft,
  draftActive,
  pickEnd,
  onPickDay,
  onSaveDraft,
  onClearDraft,
  onJumpToday,
}) {
  const C = useTheme();
  const { t, dict } = useI18n();
  const [view, setView] = useState('month');

  const step = (dir) => onChangeMonth(view === 'year' ? { y: ym.y + dir, m: ym.m } : stepMonth(ym, dir));
  const yearCount = periods.filter((p) => Number(p.start.slice(0, 4)) === ym.y).length;

  const Tab = ({ id, label }) => {
    const on = view === id;
    return (
      <Pressable
        onPress={() => setView(id)}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        style={{
          flex: 1,
          height: 36,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? C.tabActive : 'transparent',
          shadowColor: C.ink,
          shadowOpacity: on ? 0.12 : 0,
          shadowRadius: 3,
          shadowOffset: { width: 0, height: 1 },
          elevation: on ? 1 : 0,
        }}
      >
        <Text style={{ fontFamily: F.semi, fontSize: 14, color: on ? C.rose : C.muted }}>{label}</Text>
      </Pressable>
    );
  };

  const draftDays =
    draftActive && draft
      ? countLabel(draft.start, draft.end, t('common.day'), t('common.days'))
      : '';

  const todayYm = ymOf(today);
  const notCurrentMonth = ym.y !== todayYm.y || ym.m !== todayYm.m;

  return (
    <Card accessibilityLabel={t('tabs.calendar')} style={{ paddingTop: 18, paddingHorizontal: 12, paddingBottom: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 10 }}>
        <IconButton icon="back" bordered label={t('common.back')} onPress={() => step(-1)} />
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={{ fontFamily: F.display, fontSize: 21, color: C.ink }}>
            {view === 'year' ? String(ym.y) : dict.months[ym.m - 1] + ' ' + ym.y}
          </Text>
          {notCurrentMonth && onJumpToday ? (
            <Pressable onPress={onJumpToday} accessibilityRole="button" style={{ paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.rose }}>{t('common.today')}</Text>
            </Pressable>
          ) : null}
        </View>
        <IconButton icon="next" bordered label={t('common.ok')} onPress={() => step(1)} />
      </View>

      <View style={{ flexDirection: 'row', backgroundColor: C.soft, borderRadius: 22, padding: 4, marginHorizontal: 6, marginBottom: 12 }}>
        <Tab id="month" label={t('calendar.month')} />
        <Tab id="year" label={t('calendar.year')} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingBottom: 8 }}>
        <Legend color={C.rose} label={t('calendar.legendPeriod')} />
        <Legend color={C.pink} label={t('calendar.legendEarlier')} />
        {draftActive ? <Legend color={C.wine} label={t('calendar.legendSelected')} bordered /> : null}
      </View>

      {view === 'month' ? (
        <>
          <Text style={{ fontFamily: F.reg, fontSize: 12, color: pickEnd ? C.onPeriod : C.muted, paddingHorizontal: 10, paddingBottom: 10 }}>
            {draftActive && pickEnd
              ? t('calendar.tapEndDate', {
                  start: fmtShort(draft.start, dict.monthsShort),
                  end: fmtShort(draft.end, dict.monthsShort),
                })
              : t('calendar.tapToView')}
          </Text>

          <MonthGrid
            ym={ym}
            periods={periods}
            info={info}
            dailyLogs={dailyLogs}
            today={today}
            selectedDate={selectedDate}
            draft={draft}
            draftActive={draftActive}
            onPickDay={onPickDay}
          />

          {draftActive && draft ? (
            <View style={{ marginTop: 10, backgroundColor: C.cream, borderRadius: 20, padding: 12, gap: 10, borderWidth: 1, borderColor: C.line }}>
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, textAlign: 'center' }}>
                {fmtShort(draft.start, dict.monthsShort)} – {fmtShort(draft.end, dict.monthsShort)}
                {draftDays ? '  ·  ' + draftDays : ''}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  onPress={onClearDraft}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flex: 1,
                    height: 44,
                    borderRadius: 22,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: C.soft,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('common.cancel')}</Text>
                </Pressable>
                <Pressable
                  onPress={onSaveDraft}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flex: 2,
                    height: 44,
                    borderRadius: 22,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: C.rose,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onAccent }}>{t('dateEntry.saveDates')}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </>
      ) : (
        <View>
          <Text style={{ fontFamily: F.reg, fontSize: 13, color: C.muted, paddingHorizontal: 10, paddingBottom: 10 }}>
            {t('calendar.periodsInYear', {
              count: yearCount,
              unit: yearCount === 1 ? t('calendar.periodSingular') : t('calendar.periodPlural'),
              year: ym.y,
            })}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
            {Array.from({ length: 12 }, (_, i) => (
              <MiniMonth
                key={i}
                y={ym.y}
                m={i + 1}
                periods={periods}
                info={info}
                today={today}
                onOpen={() => {
                  onChangeMonth({ y: ym.y, m: i + 1 });
                  setView('month');
                }}
              />
            ))}
          </View>
        </View>
      )}
    </Card>
  );
}
