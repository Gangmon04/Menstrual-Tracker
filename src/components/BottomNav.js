import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '../theme';
import { Icon } from '../ui';
import { useI18n } from '../i18n';

const ITEMS = [
  { id: 'home', icon: 'home', key: 'tabs.home' },
  { id: 'calendar', icon: 'calendar', key: 'tabs.calendar' },
  { id: 'insights', icon: 'insights', key: 'tabs.insights' },
  { id: 'settings', icon: 'gear', key: 'tabs.settings' },
];

export default function BottomNav({ active, onSelect }) {
  const C = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: C.white,
        borderTopWidth: 1,
        borderTopColor: C.line,
        paddingTop: 8,
        paddingBottom: Math.max(8, insets.bottom),
        paddingHorizontal: 10,
        flexDirection: 'row',
        gap: 4,
      }}
    >
      {ITEMS.map((item) => {
        const on = active === item.id;
        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t(item.key)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 48,
              borderRadius: 16,
              backgroundColor: on ? C.blush : 'transparent',
              paddingVertical: 5,
              paddingHorizontal: 4,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Icon name={item.icon} size={20} color={on ? C.rose : C.muted} strokeWidth={on ? 2.4 : 1.9} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={{
                fontFamily: on ? F.semi : F.med,
                fontSize: 11,
                color: on ? C.onPeriod : C.muted,
                marginTop: 3,
              }}
            >
              {t(item.key)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
