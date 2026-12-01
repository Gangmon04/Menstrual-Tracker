import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Icon, IconButton } from '../ui';
import { addDays, countLabel, fmtLong, fmtShort, inRange, monthGrid, stepMonth, ymOf } from '../dates';
import { useI18n } from '../i18n';

export default function DateEntry({ start, end, today, periodLen = 5, onChange, onSave }) {
  const C = useTheme();
  const { t, dict } = useI18n();
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState('start'); // 'start' | 'end'
  const [pk, setPk] = useState(() => ymOf(start));
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const openModal = () => {
    setPicking('start');
    setPk(ymOf(start));
    setErr('');
    setOpen(true);
  };

  const pick = (iso) => {
    setErr('');
    if (picking === 'start') {
      onChange({ start: iso, end: addDays(iso, Math.max(0, periodLen - 1)) });
      setPicking('end');
      setPk(ymOf(iso));
    } else {
      if (iso < start) {
        setErr(t('dateEntry.invalidRange'));
        return;
      }
      onChange({ end: iso });
    }
  };

  const setTodayStart = () => {
    setErr('');
    onChange({ start: today, end: addDays(today, Math.max(0, periodLen - 1)) });
    setPk(ymOf(today));
    setPicking('end');
  };

  const save = () => {
    if (end < start) {
      setErr(t('dateEntry.invalidRange'));
      return;
    }
    if (onSave({ start, end })) {
      setErr('');
      setOpen(false);
      setSaved(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setSaved(false), 1800);
    }
  };

  const daysText = countLabel(start, end, t('common.day'), t('common.days'));
  const isTodayStart = start === today;

  return (
    <>
      <View
        style={{
          backgroundColor: C.blush,
          borderRadius: 22,
          padding: 14,
          gap: 10,
          borderWidth: 1,
          borderColor: C.pink,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onPeriod, flexShrink: 1 }}>
            {t('dateEntry.title')}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {daysText ? (
              <View
                style={{
                  backgroundColor: C.white,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 9,
                  borderWidth: 1,
                  borderColor: C.pink,
                }}
              >
                <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.muted }}>{daysText}</Text>
              </View>
            ) : null}
            <Pressable
              onPress={setTodayStart}
              accessibilityRole="button"
              accessibilityLabel={t('common.today')}
              style={({ pressed }) => ({
                backgroundColor: isTodayStart ? C.rose : C.white,
                paddingHorizontal: 9,
                paddingVertical: 3,
                borderRadius: 9,
                borderWidth: 1,
                borderColor: isTodayStart ? C.rose : C.pink,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 11, color: isTodayStart ? C.onAccent : C.rose }}>
                {t('common.today')}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            onPress={openModal}
            accessibilityRole="button"
            accessibilityLabel={t('dateEntry.title')}
            style={({ pressed }) => ({
              flex: 1,
              height: 40,
              borderRadius: 14,
              backgroundColor: C.white,
              borderWidth: 1,
              borderColor: C.pink,
              paddingHorizontal: 11,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 7,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Icon name="calendar" size={15} color={C.rose} strokeWidth={2.1} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              style={{ flex: 1, fontFamily: F.semi, fontSize: 13.5, color: C.ink }}
            >
              {`${fmtShort(start, dict.monthsShort)} – ${fmtShort(end, dict.monthsShort)}`}
            </Text>
            <Icon name="edit" size={12} color={C.muted} strokeWidth={2} />
          </Pressable>

          <Pressable
            onPress={save}
            accessibilityRole="button"
            accessibilityLabel={t('common.save')}
            style={({ pressed }) => ({
              paddingHorizontal: 14,
              height: 36,
              borderRadius: 18,
              backgroundColor: saved ? C.wine : C.rose,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.onAccent }}>
              {saved ? t('dateEntry.savedCheck') : t('common.save')}
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <Pressable
          onPress={() => setOpen(false)}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          style={{
            flex: 1,
            backgroundColor: 'rgba(18, 12, 14, 0.56)',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 18,
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            accessibilityViewIsModal
            style={{
              width: '100%',
              maxWidth: 380,
              maxHeight: '88%',
              backgroundColor: C.white,
              borderRadius: 28,
              padding: 18,
              borderWidth: 1,
              borderColor: C.line,
            }}
          >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 20, color: C.ink, flex: 1 }}>
                  {t('dateEntry.title')}
                </Text>
                <Pressable
                  onPress={setTodayStart}
                  accessibilityRole="button"
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 12,
                    backgroundColor: C.blush,
                    borderWidth: 1,
                    borderColor: C.pink,
                  }}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.rose }}>{t('common.today')}</Text>
                </Pressable>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable
                  onPress={() => { setPicking('start'); setPk(ymOf(start)); }}
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    padding: 10,
                    backgroundColor: picking === 'start' ? C.blush : C.cream,
                    borderWidth: 1.5,
                    borderColor: picking === 'start' ? C.rose : C.line,
                  }}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.muted }}>{t('dateEntry.startDate')}</Text>
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, marginTop: 2 }}>
                    {fmtLong(start, dict.monthsShort)}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => { setPicking('end'); setPk(ymOf(end)); }}
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    padding: 10,
                    backgroundColor: picking === 'end' ? C.blush : C.cream,
                    borderWidth: 1.5,
                    borderColor: picking === 'end' ? C.rose : C.line,
                  }}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.muted }}>{t('dateEntry.endDate')}</Text>
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, marginTop: 2 }}>
                    {fmtLong(end, dict.monthsShort)}
                  </Text>
                </Pressable>
              </View>

              <View style={{ backgroundColor: C.cream, borderRadius: 20, padding: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 6 }}>
                  <IconButton icon="back" label={t('common.back')} onPress={() => setPk(stepMonth(pk, -1))} />
                  <View style={{ alignItems: 'center' }}>
                    <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.rose }}>
                      {picking === 'end' ? t('dateEntry.chooseEnd') : t('dateEntry.chooseStart')}
                    </Text>
                    <Text style={{ fontFamily: F.display, fontSize: 17, color: C.ink }}>
                      {dict.months[pk.m - 1]} {pk.y}
                    </Text>
                  </View>
                  <IconButton icon="next" label={t('common.ok')} onPress={() => setPk(stepMonth(pk, 1))} />
                </View>

                <View style={{ flexDirection: 'row' }}>
                  {dict.weekdaysLetter.map((d, i) => (
                    <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.reg, fontSize: 11, color: C.muted, paddingBottom: 4 }}>
                      {d}
                    </Text>
                  ))}
                </View>

                {monthGrid(pk.y, pk.m).map((row, ri) => (
                  <View key={ri} style={{ flexDirection: 'row' }}>
                    {row.map((iso, ci) => {
                      if (!iso) return <View key={ci} style={{ flex: 1, height: 38 }} />;
                      const active = inRange(iso, start, end);
                      const edge = iso === start || iso === end;
                      const off = picking === 'end' && iso < start;
                      return (
                        <View key={ci} style={{ flex: 1, height: 38, alignItems: 'center', justifyContent: 'center' }}>
                          <Pressable
                            disabled={off}
                            onPress={() => pick(iso)}
                            accessibilityLabel={fmtLong(iso, dict.monthsShort)}
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 17,
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: edge ? C.rose : active ? C.blush : 'transparent',
                              borderWidth: iso === today && !edge ? 1.5 : 0,
                              borderColor: C.todayRing,
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: F.semi,
                                fontSize: 13,
                                color: edge ? C.onAccent : off ? C.offDay : active ? C.onPeriod : C.ink,
                              }}
                            >
                              {Number(iso.slice(8))}
                            </Text>
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>

              {err ? <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.danger }}>{err}</Text> : null}

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable
                  onPress={() => setOpen(false)}
                  accessibilityRole="button"
                  style={{ flex: 1, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.soft }}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('common.cancel')}</Text>
                </Pressable>
                <Pressable
                  onPress={save}
                  accessibilityRole="button"
                  style={{ flex: 1.5, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.rose }}
                >
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onAccent }}>{t('dateEntry.saveDates')}</Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
