import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { F, useTheme } from '../theme';
import { ConfirmModal, IconButton } from '../ui';
import { addDays, countLabel, fmtLong, fmtShort, inRange, monthGrid, stepMonth, ymOf } from '../dates';
import { useI18n } from '../i18n';

function EditPeriodModal({ period, today, onClose, onSave }) {
  const C = useTheme();
  const { t, dict } = useI18n();
  const [start, setStart] = useState(period.start);
  const [end, setEnd] = useState(period.end);
  const [picking, setPicking] = useState('start');
  const [ym, setYm] = useState(() => ymOf(period.start));
  const [error, setError] = useState('');

  const pick = (iso) => {
    setError('');
    if (picking === 'start') {
      setStart(iso);
      if (iso > end) setEnd(addDays(iso, 4));
      setPicking('end');
    } else {
      if (iso < start) {
        setError(t('dateEntry.invalidRange'));
        return;
      }
      setEnd(iso);
    }
  };

  const handleSave = () => {
    if (end < start) {
      setError(t('dateEntry.invalidRange'));
      return;
    }
    onSave(period, start, end);
  };

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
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
            gap: 12,
            borderWidth: 1,
            borderColor: C.line,
          }}
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            <View>
              <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 21, color: C.ink }}>
                {t('savedPeriods.editTitle')}
              </Text>
              <Text style={{ fontFamily: F.reg, fontSize: 13, color: C.muted, marginTop: 2 }}>
                {t('savedPeriods.editBody')}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => { setPicking('start'); setYm(ymOf(start)); }}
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
                onPress={() => { setPicking('end'); setYm(ymOf(end)); }}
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
                <IconButton icon="back" label={t('common.back')} onPress={() => setYm(stepMonth(ym, -1))} />
                <Text style={{ fontFamily: F.display, fontSize: 17, color: C.ink }}>
                  {dict.months[ym.m - 1]} {ym.y}
                </Text>
                <IconButton icon="next" label={t('common.ok')} onPress={() => setYm(stepMonth(ym, 1))} />
              </View>
              <View style={{ flexDirection: 'row' }}>
                {dict.weekdaysLetter.map((d, i) => (
                  <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.reg, fontSize: 11, color: C.muted, paddingBottom: 4 }}>
                    {d}
                  </Text>
                ))}
              </View>
              {monthGrid(ym.y, ym.m).map((row, ri) => (
                <View key={ri} style={{ flexDirection: 'row' }}>
                  {row.map((iso, ci) => {
                    if (!iso) return <View key={ci} style={{ flex: 1, height: 38 }} />;
                    const active = inRange(iso, start, end);
                    const edge = iso === start || iso === end;
                    const disabled = picking === 'end' && iso < start;
                    return (
                      <View key={ci} style={{ flex: 1, height: 38, alignItems: 'center', justifyContent: 'center' }}>
                        <Pressable
                          disabled={disabled}
                          onPress={() => pick(iso)}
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
                              color: edge ? C.onAccent : disabled ? C.offDay : active ? C.onPeriod : C.ink,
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

            {error ? <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.danger }}>{error}</Text> : null}

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                style={{ flex: 1, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.soft }}
              >
                <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('common.cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                accessibilityRole="button"
                style={{ flex: 1, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.rose }}
              >
                <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onAccent }}>{t('common.save')}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function SavedPeriods({ periods, today, onEdit, onDelete }) {
  const C = useTheme();
  const { t, dict } = useI18n();
  const [all, setAll] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [editing, setEditing] = useState(null);

  if (!periods.length) return null;
  const shown = all ? periods : periods.slice(0, 3);

  const days = pendingDelete
    ? countLabel(pendingDelete.start, pendingDelete.end, t('common.day'), t('common.days'))
    : '';

  return (
    <View style={{ gap: 8 }}>
      <Text accessibilityRole="header" style={{ fontFamily: F.semi, fontSize: 13, color: C.muted, marginTop: 4, marginHorizontal: 8 }}>
        {t('savedPeriods.title')}
      </Text>
      {shown.map((p) => (
          <View
            key={p.start}
            style={{
              backgroundColor: C.white,
              borderRadius: 20,
              paddingVertical: 8,
              paddingLeft: 16,
              paddingRight: 6,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Svg width={15} height={19} viewBox="0 0 18 22">
              <Path d="M9 1C9 1 2 9 2 14a7 7 0 0014 0C16 9 9 1 9 1z" fill={C.rose} />
            </Svg>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>
                {fmtShort(p.start, dict.monthsShort)} – {fmtShort(p.end, dict.monthsShort)}
              </Text>
              <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted, marginTop: 1 }}>
                {countLabel(p.start, p.end, t('common.day'), t('common.days'))}
              </Text>
            </View>
            {onEdit ? (
              <IconButton
                icon="edit"
                size={17}
                color={C.rose}
                strokeWidth={2}
                label={t('common.edit') + ' ' + fmtShort(p.start, dict.monthsShort)}
                onPress={() => setEditing(p)}
              />
            ) : null}
            <IconButton
              icon="trash"
              size={18}
              color={C.muted}
              strokeWidth={2}
              label={t('common.delete') + ' ' + fmtShort(p.start, dict.monthsShort)}
              onPress={() => setPendingDelete(p)}
            />
          </View>
      ))}
      {periods.length > 3 ? (
        <Pressable onPress={() => setAll(!all)} accessibilityRole="button" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.rose }}>
            {all ? t('savedPeriods.showFewer') : t('savedPeriods.showAll', { count: periods.length })}
          </Text>
        </Pressable>
      ) : null}

      <ConfirmModal
        visible={!!pendingDelete}
        icon="trash"
        title={t('savedPeriods.deleteTitle')}
        highlightText={
          pendingDelete
            ? `${fmtShort(pendingDelete.start, dict.monthsShort)} – ${fmtShort(pendingDelete.end, dict.monthsShort)}${days ? '  ·  ' + days : ''}`
            : ''
        }
        body={t('savedPeriods.deleteBody')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('common.delete')}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onDelete(pendingDelete);
          setPendingDelete(null);
        }}
      />

      {editing ? (
        <EditPeriodModal
          period={editing}
          today={today}
          onClose={() => setEditing(null)}
          onSave={(oldP, newStart, newEnd) => {
            onEdit(oldP, newStart, newEnd);
            setEditing(null);
          }}
        />
      ) : null}
    </View>
  );
}
