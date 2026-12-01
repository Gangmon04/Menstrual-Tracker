import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useFonts,
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_600SemiBold,
  Roboto_700Bold,
} from '@expo-google-fonts/roboto';

import { F, ThemeProvider, useTheme } from './src/theme';
import { IconButton } from './src/ui';
import { I18nProvider, useI18n } from './src/i18n';
import { analyze, todayISO } from './src/dates';
import { clearAllStorage, INITIAL_STATE, loadState, saveState } from './src/storage';
import { clearAllScheduledNotifications, syncReminders } from './src/notifications';
import { hasPinConfigured, removePin } from './src/security';

import BottomNav from './src/components/BottomNav';
import LockScreen from './src/components/LockScreen';
import HomeScreen from './src/components/HomeScreen';
import CalendarScreen from './src/components/CalendarScreen';
import InsightsScreen from './src/components/InsightsScreen';
import SettingsScreen from './src/components/SettingsScreen';

function Shell({ ready, locked, onUnlock, onLockNow, data, update, onDeleteAllData }) {
  const C = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('home');
  const today = todayISO();
  const [notifStatus, setNotifStatus] = useState('unknown');
  const scrollRef = useRef(null);

  const info = useMemo(
    () => analyze(data.periods, data.cycleLen, today, data.periodLen),
    [data.periods, data.cycleLen, today, data.periodLen]
  );

  useEffect(() => {
    if (!ready) return;
    syncReminders(data, info.nextISO).then((res) => {
      if (res && res.permissionStatus) setNotifStatus(res.permissionStatus);
    });
  }, [
    ready,
    data.remind,
    data.remindDays,
    data.remindOnExpected,
    data.remindCustomNote,
    data.remindHour,
    data.remindMinute,
    data.language,
    info.nextISO,
  ]);

  // Android hardware back returns from sub-tabs to Home.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [tab]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    if (scrollRef.current && scrollRef.current.scrollTo) {
      scrollRef.current.scrollTo({ y: 0, animated: false });
    }
  };

  if (!ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  if (locked && data.lockEnabled) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar style={data.theme === 'dark' ? 'light' : 'dark'} />
        <LockScreen biometricsEnabled={data.biometricsEnabled} onUnlock={onUnlock} />
      </View>
    );
  }

  const headerTitle = tab === 'home' ? t('appName') : t(`tabs.${tab}`);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={data.theme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: 24,
          paddingHorizontal: 16,
          gap: 16,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            minHeight: 44,
            paddingLeft: 4,
            gap: 8,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{ fontFamily: F.display, fontSize: 23, lineHeight: 29, color: C.ink, flex: 1 }}
          >
            {headerTitle}
          </Text>
          {tab === 'settings' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <IconButton
                icon="globe"
                size={18}
                color={C.rose}
                bordered
                label={data.language === 'ta' ? t('settings.english') : t('settings.tamil')}
                onPress={() => update({ language: data.language === 'ta' ? 'en' : 'ta' })}
                style={{ width: 40, height: 40, borderRadius: 20 }}
              />
              <IconButton
                icon={data.theme === 'dark' ? 'moon' : 'sun'}
                size={18}
                color={C.rose}
                bordered
                label={data.theme === 'dark' ? t('settings.darkTheme') : t('settings.lightTheme')}
                onPress={() => update({ theme: data.theme === 'dark' ? 'light' : 'dark' })}
                style={{ width: 40, height: 40, borderRadius: 20 }}
              />
            </View>
          ) : null}
          {data.lockEnabled ? (
            <IconButton icon="lock" size={18} color={C.rose} bordered label={t('settings.appLock')} onPress={onLockNow} style={{ width: 40, height: 40, borderRadius: 20 }} />
          ) : null}
        </View>

        {tab === 'home' ? <HomeScreen data={data} info={info} today={today} update={update} /> : null}
        {tab === 'calendar' ? <CalendarScreen data={data} info={info} today={today} update={update} /> : null}
        {tab === 'insights' ? <InsightsScreen data={data} info={info} /> : null}
        {tab === 'settings' ? (
          <SettingsScreen
            data={data}
            info={info}
            notifStatus={notifStatus}
            update={update}
            onDeleteAllData={onDeleteAllData}
          />
        ) : null}
      </ScrollView>

      <BottomNav active={tab} onSelect={switchTab} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_600SemiBold,
    Roboto_700Bold,
  });
  const [ready, setReady] = useState(false);
  const [data, setData] = useState(INITIAL_STATE);
  const [locked, setLocked] = useState(false);
  const bgAtRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadState(), hasPinConfigured()]).then(([saved, pinExists]) => {
      if (!mounted) return;
      const merged = saved ? { ...INITIAL_STATE, ...saved } : INITIAL_STATE;
      if (merged.lockEnabled && !pinExists) {
        merged.lockEnabled = false;
        merged.biometricsEnabled = false;
      }
      setData(merged);
      setLocked(Boolean(merged.lockEnabled && pinExists));
      setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (ready) saveState(data);
  }, [data, ready]);

  // Re-lock after being in background for >= 15 seconds.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background') {
        bgAtRef.current = Date.now();
      } else if (nextState === 'active' && bgAtRef.current) {
        const elapsed = Date.now() - bgAtRef.current;
        bgAtRef.current = null;
        if (elapsed >= 15000 && data.lockEnabled) {
          setLocked(true);
        }
      }
    });
    return () => sub.remove();
  }, [data.lockEnabled]);

  if (!fontsLoaded) return null;

  const update = (patch) => setData((d) => ({ ...d, ...patch }));

  const handleDeleteAllData = async () => {
    await clearAllStorage();
    await removePin();
    await clearAllScheduledNotifications();
    setLocked(false);
    setData(INITIAL_STATE);
  };

  return (
    <SafeAreaProvider>
      <I18nProvider language={data.language}>
        <ThemeProvider mode={data.theme}>
          <Shell
            ready={ready}
            locked={locked}
            onUnlock={() => setLocked(false)}
            onLockNow={() => setLocked(true)}
            data={data}
            update={update}
            onDeleteAllData={handleDeleteAllData}
          />
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
