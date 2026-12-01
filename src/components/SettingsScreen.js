import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Card, ConfirmModal, Icon, StepPill, StyledInput, Toggle } from '../ui';
import BackupCard from './BackupCard';
import PdfReportModal from './PdfReportModal';
import { useI18n } from '../i18n';
import { getBiometricCapabilities, removePin, savePin, verifyPin } from '../security';

function fmtTime(hour, minute) {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  const mm = minute < 10 ? '0' + minute : String(minute);
  return h12 + ':' + mm + ' ' + period;
}

function PinSetupModal({ visible, mode, onClose, onCompleted }) {
  const C = useTheme();
  const { t } = useI18n();
  const [step, setStep] = useState(mode === 'create' ? 'new' : 'current');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setStep(mode === 'create' ? 'new' : 'current');
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setError('');
    }
  }, [visible, mode]);

  const title =
    step === 'current'
      ? t('security.currentPin')
      : step === 'new'
        ? t('security.createPin')
        : t('security.confirmPin');

  const submit = async () => {
    setError('');
    if (step === 'current') {
      const ok = await verifyPin(currentPin);
      if (!ok) {
        setError(t('security.wrongPin'));
        setCurrentPin('');
        return;
      }
      if (mode === 'disable') {
        await removePin();
        onCompleted('disabled');
        return;
      }
      setStep('new');
      return;
    }

    if (step === 'new') {
      if (!/^\d{4}$/.test(newPin)) {
        setError(t('security.createPin'));
        return;
      }
      setStep('confirm');
      return;
    }

    if (confirmPin !== newPin) {
      setError(t('security.pinMismatch'));
      setConfirmPin('');
      return;
    }
    await savePin(newPin);
    onCompleted('enabled');
  };

  const val = step === 'current' ? currentPin : step === 'new' ? newPin : confirmPin;
  const setVal = step === 'current' ? setCurrentPin : step === 'new' ? setNewPin : setConfirmPin;

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        style={{
          flex: 1,
          backgroundColor: 'rgba(18, 12, 14, 0.56)',
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 24,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          accessibilityViewIsModal
          style={{
            width: '100%',
            maxWidth: 340,
            backgroundColor: C.white,
            borderRadius: 28,
            padding: 20,
            gap: 14,
            borderWidth: 1,
            borderColor: C.line,
          }}
        >
          <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 20, color: C.ink }}>
            {title}
          </Text>
          <StyledInput
            value={val}
            onChangeText={(txt) => {
              setError('');
              setVal(txt.replace(/[^0-9]/g, '').slice(0, 4));
            }}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            placeholder="••••"
            autoFocus
            error={Boolean(error)}
            style={{
              height: 52,
              backgroundColor: C.cream,
              borderRadius: 16,
              textAlign: 'center',
              fontFamily: F.display,
              fontSize: 24,
              letterSpacing: 10,
            }}
          />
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
              onPress={submit}
              accessibilityRole="button"
              style={{ flex: 1, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.rose }}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onAccent }}>{t('common.ok')}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function IconBadge({ icon, color, bg }) {
  return (
    <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={17} color={color} strokeWidth={2.1} />
    </View>
  );
}

export default function SettingsScreen({ data, info, notifStatus, update, onDeleteAllData }) {
  const C = useTheme();
  const { t } = useI18n();

  const [reminderExpanded, setReminderExpanded] = useState(false);
  const [pinModal, setPinModal] = useState(null);
  const [bioCaps, setBioCaps] = useState({ supported: false, enrolled: false, available: false });
  const [pdfOpen, setPdfOpen] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [deletedBanner, setDeletedBanner] = useState(false);

  useEffect(() => {
    getBiometricCapabilities().then(setBioCaps);
  }, []);

  const { remind, cycleLen } = data;
  const periodLen = data.periodLen ?? 5;
  const remindDays = data.remindDays ?? 2;
  const remindHour = data.remindHour ?? 9;
  const remindMinute = data.remindMinute ?? 0;
  const avg = info.avg;

  const timeChips = [
    ['8:00 AM', 8, 0],
    ['9:00 AM', 9, 0],
    ['6:00 PM', 18, 0],
    ['9:00 PM', 21, 0],
  ];

  const sectionLabel = { fontFamily: F.semi, fontSize: 12, letterSpacing: 0.4, textTransform: 'uppercase', color: C.muted, paddingHorizontal: 8 };

  const stepTime = (deltaMins, hourKey = 'remindHour', minKey = 'remindMinute') => {
    const h = data[hourKey] ?? 9;
    const m = data[minKey] ?? 0;
    const total = (((h * 60 + m + deltaMins) % 1440) + 1440) % 1440;
    update({ [hourKey]: Math.floor(total / 60), [minKey]: total % 60 });
  };

  const timeLabel = fmtTime(remindHour, remindMinute);

  return (
    <View style={{ gap: 32, paddingTop: 6 }}>
      {/* Cycle Configuration */}
      <View style={{ gap: 8 }}>
        <Text style={sectionLabel}>{t('settings.sections.cycle')}</Text>
        <Card style={{ borderRadius: 24, paddingVertical: 14, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{t('settings.cycleLength')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2, flexWrap: 'wrap' }}>
                <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted }}>
                  {cycleLen ? t('settings.setByYou') : t('settings.autoFromHistory')}
                </Text>
                {cycleLen ? (
                  <Pressable
                    onPress={() => update({ cycleLen: null })}
                    accessibilityRole="button"
                    style={{ backgroundColor: C.blush, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 }}
                  >
                    <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.rose }}>{t('settings.autoChip')}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.cream, borderRadius: 22, padding: 3, borderWidth: 1, borderColor: C.line }}>
              <StepPill icon="minus" label="One day shorter" onPress={() => update({ cycleLen: Math.max(21, avg - 1) })} />
              <Text style={{ fontFamily: F.display, fontSize: 16, color: C.ink, minWidth: 74, paddingHorizontal: 4, textAlign: 'center' }}>
                {avg} {t('common.days')}
              </Text>
              <StepPill icon="plus" label="One day longer" onPress={() => update({ cycleLen: Math.min(45, avg + 1) })} />
            </View>
          </View>

          <View style={{ height: 1, backgroundColor: C.line }} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{t('settings.periodLength')}</Text>
              <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted, marginTop: 1 }}>{t('settings.prefillsEnd')}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.cream, borderRadius: 22, padding: 3, borderWidth: 1, borderColor: C.line }}>
              <StepPill icon="minus" label="Shorter period" onPress={() => update({ periodLen: Math.max(1, periodLen - 1) })} />
              <Text style={{ fontFamily: F.display, fontSize: 16, color: C.ink, minWidth: 74, paddingHorizontal: 4, textAlign: 'center' }}>
                {periodLen} {periodLen === 1 ? t('common.day') : t('common.days')}
              </Text>
              <StepPill icon="plus" label="Longer period" onPress={() => update({ periodLen: Math.min(10, periodLen + 1) })} />
            </View>
          </View>
        </Card>
      </View>

      {/* Reminders */}
      <View style={{ gap: 8 }}>
        <Text style={sectionLabel}>{t('settings.sections.reminders')}</Text>
        <Card style={{ borderRadius: 24, paddingVertical: 14, gap: 12 }}>
        {notifStatus === 'denied' ? (
          <View style={{ backgroundColor: C.warnBg, borderRadius: 14, padding: 10 }}>
            <Text style={{ fontFamily: F.reg, fontSize: 12, lineHeight: 17, color: C.warnInk }}>
              {t('settings.permDenied')}
            </Text>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconBadge icon="bell" color={C.rose} bg={C.blush} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{t('settings.periodReminders')}</Text>
            <Text style={{ fontFamily: F.reg, fontSize: 12, color: remind ? C.onPeriod : C.muted, marginTop: 1 }}>
              {remind
                ? t('settings.daysBeforeBadge', {
                  days: remindDays,
                  unit: remindDays === 1 ? t('common.day') : t('common.days'),
                  time: timeLabel,
                })
                : t('settings.off')}
            </Text>
          </View>
          {remind ? (
            <Pressable
              onPress={() => setReminderExpanded(!reminderExpanded)}
              accessibilityRole="button"
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                height: 30,
                borderRadius: 15,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: reminderExpanded ? C.rose : C.blush,
                borderWidth: 1,
                borderColor: C.rose,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: reminderExpanded ? C.onAccent : C.onPeriod }}>
                {reminderExpanded ? t('settings.done') : t('settings.customize')}
              </Text>
            </Pressable>
          ) : null}
          <Toggle value={remind} onValueChange={(v) => update({ remind: v })} label={t('settings.periodReminders')} />
        </View>

        {remind && reminderExpanded ? (
          <View style={{ backgroundColor: C.cream, borderRadius: 18, padding: 12, gap: 12, borderWidth: 1, borderColor: C.line }}>
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink }}>{t('settings.daysBefore')}</Text>
                <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted }}>{t('settings.dailyUntilStart')}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 4, backgroundColor: C.white, borderRadius: 18, padding: 3, borderWidth: 1, borderColor: C.line }}>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => {
                  const on = remindDays === d;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => update({ remindDays: d })}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      style={{
                        flex: 1,
                        height: 34,
                        borderRadius: 15,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: on ? C.rose : 'transparent',
                      }}
                    >
                      <Text style={{ fontFamily: F.semi, fontSize: 13, color: on ? C.onAccent : C.ink }}>{d}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink }}>{t('settings.expectedDayToggle')}</Text>
                <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted }}>{t('settings.expectedDayDesc')}</Text>
              </View>
              <Toggle
                value={data.remindOnExpected !== false}
                onValueChange={(v) => update({ remindOnExpected: v })}
                label={t('settings.expectedDayToggle')}
              />
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink }}>{t('settings.alertTime')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.white, borderRadius: 20, padding: 3, borderWidth: 1, borderColor: C.line }}>
                <StepPill icon="minus" label="15 minutes earlier" onPress={() => stepTime(-15)} />
                <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink, minWidth: 68, textAlign: 'center' }}>{timeLabel}</Text>
                <StepPill icon="plus" label="15 minutes later" onPress={() => stepTime(15)} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 6 }}>
              {timeChips.map(([text, h, m]) => {
                const on = remindHour === h && remindMinute === m;
                return (
                  <Pressable
                    key={text}
                    onPress={() => update({ remindHour: h, remindMinute: m })}
                    accessibilityRole="button"
                    style={{
                      flex: 1,
                      height: 30,
                      borderRadius: 15,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: on ? C.blush : C.white,
                      borderWidth: 1,
                      borderColor: on ? C.rose : C.line,
                    }}
                  >
                    <Text style={{ fontFamily: F.semi, fontSize: 11, color: on ? C.onPeriod : C.muted }}>{text}</Text>
                  </Pressable>
                );
              })}
            </View>

            <StyledInput
              value={data.remindCustomNote || ''}
              onChangeText={(txt) => update({ remindCustomNote: txt.slice(0, 120) })}
              placeholder={t('settings.customNotePlaceholder')}
              style={{
                fontFamily: F.reg,
                fontSize: 13,
              }}
            />
          </View>
        ) : null}
        </Card>
      </View>

      {/* Privacy & Security */}
      <View style={{ gap: 8 }}>
        <Text style={sectionLabel}>{t('settings.sections.security')}</Text>
        <Card style={{ borderRadius: 24, paddingVertical: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconBadge icon="lock" color={C.rose} bg={C.blush} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{t('settings.appLock')}</Text>
            <Text style={{ fontFamily: F.reg, fontSize: 12, color: data.lockEnabled ? C.rose : C.muted, marginTop: 1 }}>
              {data.lockEnabled ? t('settings.appLockOn') : t('settings.appLockOff')}
            </Text>
          </View>
          {!data.lockEnabled ? (
            <Pressable
              onPress={() => setPinModal('create')}
              accessibilityRole="button"
              style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: C.rose }}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.onAccent }}>{t('settings.setupPin')}</Text>
            </Pressable>
          ) : null}
        </View>

        {data.lockEnabled ? (
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() => setPinModal('change')}
                accessibilityRole="button"
                style={{ flex: 1, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: C.blush, borderWidth: 1, borderColor: C.rose }}
              >
                <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.onPeriod }}>{t('settings.changePin')}</Text>
              </Pressable>
              <Pressable
                onPress={() => setPinModal('disable')}
                accessibilityRole="button"
                style={{ flex: 1, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: C.soft }}
              >
                <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink }}>{t('settings.disablePin')}</Text>
              </Pressable>
            </View>
            <View style={{ height: 1, backgroundColor: C.line }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconBadge icon="shield" color={C.fertileInk} bg={C.fertileBg} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('settings.biometricLock')}</Text>
                <Text style={{ fontFamily: F.reg, fontSize: 11, color: C.muted, marginTop: 1 }}>
                  {bioCaps.available ? t('settings.biometricSupported') : t('settings.biometricUnavailable')}
                </Text>
              </View>
              <Toggle
                value={Boolean(data.biometricsEnabled && bioCaps.available)}
                onValueChange={(v) => {
                  if (bioCaps.available) update({ biometricsEnabled: v });
                }}
                label={t('settings.biometricLock')}
              />
            </View>
          </>
        ) : null}
        </Card>
      </View>

      {/* Reports, Backup & Data (3 compact action tiles + Delete below) */}
      <View style={{ gap: 8 }}>
        <Text style={sectionLabel}>{t('settings.sections.data')}</Text>
        <BackupCard data={data} update={update} onOpenPdf={() => setPdfOpen(true)} />

        <Pressable
          onPress={() => setConfirmDeleteAll(true)}
          accessibilityRole="button"
          style={({ pressed }) => ({
            backgroundColor: C.white,
            borderRadius: 22,
            paddingVertical: 13,
            paddingHorizontal: 16,
            borderWidth: 1,
            borderColor: C.line,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginTop: 6,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <IconBadge icon="trash" color={C.danger} bg={C.blush} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.danger }}>{t('settings.deleteAllTitle')}</Text>
            <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.muted, marginTop: 1 }}>
              {deletedBanner ? t('settings.deletedNotice') : t('settings.deleteAllDesc')}
            </Text>
          </View>
        </Pressable>
      </View>

      <Text style={{ fontFamily: F.reg, fontSize: 12, lineHeight: 18, color: C.muted, paddingHorizontal: 8 }}>
        {t('settings.localOnlyNote')}
      </Text>

      <PinSetupModal
        visible={!!pinModal}
        mode={pinModal || 'create'}
        onClose={() => setPinModal(null)}
        onCompleted={(res) => {
          setPinModal(null);
          if (res === 'enabled') update({ lockEnabled: true });
          else if (res === 'disabled') update({ lockEnabled: false, biometricsEnabled: false });
        }}
      />

      <PdfReportModal visible={pdfOpen} onClose={() => setPdfOpen(false)} data={data} info={info} />

      <ConfirmModal
        visible={confirmDeleteAll}
        icon="trash"
        title={t('settings.deleteAllConfirmTitle')}
        body={t('settings.deleteAllConfirmBody')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('settings.deleteAllBtn')}
        onCancel={() => setConfirmDeleteAll(false)}
        onConfirm={async () => {
          setConfirmDeleteAll(false);
          await onDeleteAllData();
          setDeletedBanner(true);
          setTimeout(() => setDeletedBanner(false), 3000);
        }}
      />
    </View>
  );
}
