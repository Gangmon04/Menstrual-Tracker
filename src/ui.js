import React, { useState } from 'react';
import { Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { F, useTheme } from './theme';

export function Card({ style, children, ...rest }) {
  const C = useTheme();
  return (
    <View style={[{ backgroundColor: C.white, borderRadius: 28, padding: 18 }, style]} {...rest}>
      {children}
    </View>
  );
}

const PATHS = {
  back: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  minus: 'M6 12h12',
  plus: 'M12 6v12M6 12h12',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  edit: 'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
  check: 'M20 6L9 17l-5-5',
  close: 'M18 6L6 18M6 6l12 12',
  sun: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
  moon: 'M20.35 14.85A8.5 8.5 0 019.15 3.65a8.5 8.5 0 1011.2 11.2zM17.5 4.2v4.6M15.2 6.5h4.6',
  gear: 'M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  home: 'M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  track: 'M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z',
  insights: 'M4 20V14M10 20V6M16 20v-9M22 20v-5',
  lock: 'M7 11V7a5 5 0 0110 0v4M5 11h14a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7a2 2 0 012-2z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  droplet: 'M12 2.5C12 2.5 5 10.2 5 15a7 7 0 0014 0c0-4.8-7-12.5-7-12.5z',
  file: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h5',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
  copy: 'M9 9h10a2 2 0 012 2v8a2 2 0 01-2 2H9a2 2 0 01-2-2v-8a2 2 0 012-2zM5 15H4a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v1',
  share: 'M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13',
  upload: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12',
  info: 'M12 16v-4M12 8h.01',
  bell: 'M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0',
  globe: 'M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z',
  heart: 'M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z',
  bolt: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
};

export function Icon({ name, size = 20, color, strokeWidth = 2.2 }) {
  const C = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? C.ink}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'gear' ? <Circle cx="12" cy="12" r="3" /> : null}
      {name === 'sun' ? <Circle cx="12" cy="12" r="4" /> : null}
      {name === 'info' || name === 'globe' ? <Circle cx="12" cy="12" r="10" /> : null}
      <Path d={PATHS[name] || PATHS.info} />
    </Svg>
  );
}

// 44pt circular button: the minimum comfortable touch target.
export function IconButton({ icon, label, onPress, bordered, color, strokeWidth, size = 20, style }) {
  const C = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        {
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: C.white,
          borderWidth: bordered ? 1.5 : 0,
          borderColor: C.line,
          opacity: pressed ? 0.6 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} size={size} color={color} strokeWidth={strokeWidth} />
    </Pressable>
  );
}

export function StepPill({ icon, label, onPress }) {
  const C = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: C.tabActive,
        borderWidth: 1,
        borderColor: C.line,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Icon name={icon} size={16} color={C.ink} strokeWidth={2.4} />
    </Pressable>
  );
}

export function Toggle({ value, onValueChange, label }) {
  const C = useTheme();
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      style={({ pressed }) => ({
        width: 44,
        height: 26,
        borderRadius: 13,
        padding: 3,
        justifyContent: 'center',
        alignItems: value ? 'flex-end' : 'flex-start',
        backgroundColor: value ? C.rose : C.switchOff,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: C.onAccent,
          shadowColor: C.ink,
          shadowOpacity: 0.18,
          shadowRadius: 2,
          shadowOffset: { width: 0, height: 1 },
          elevation: 2,
        }}
      />
    </Pressable>
  );
}

export function StyledInput({ style, error, ...rest }) {
  const C = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={C.muted}
      onFocus={(e) => {
        setFocused(true);
        if (rest.onFocus) rest.onFocus(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        if (rest.onBlur) rest.onBlur(e);
      }}
      style={[
        {
          height: 40,
          backgroundColor: C.white,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: error ? C.danger : focused ? C.rose : C.line,
          paddingHorizontal: 12,
          color: C.ink,
        },
        Platform.OS === 'web' ? { outlineStyle: 'none' } : null,
        style,
      ]}
      {...rest}
    />
  );
}

export function ConfirmModal({
  visible,
  icon = 'trash',
  title,
  highlightText,
  body,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  destructive = true,
  onCancel,
  onConfirm,
}) {
  const C = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <Pressable
        onPress={onCancel}
        accessibilityRole="button"
        accessibilityLabel={cancelLabel}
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
            padding: 22,
            alignItems: 'center',
            gap: 14,
            borderWidth: 1,
            borderColor: C.line,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: C.blush,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={icon} size={22} color={C.onPeriod} strokeWidth={2} />
          </View>

          <View style={{ alignItems: 'center', gap: 6 }}>
            <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 21, color: C.ink, textAlign: 'center' }}>
              {title}
            </Text>
            {highlightText ? (
              <View style={{ backgroundColor: C.cream, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: C.line }}>
                <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink, textAlign: 'center' }}>
                  {highlightText}
                </Text>
              </View>
            ) : null}
            {body ? (
              <Text style={{ fontFamily: F.reg, fontSize: 13, lineHeight: 19, color: C.muted, textAlign: 'center', marginTop: 2 }}>
                {body}
              </Text>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 4 }}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flex: 1,
                height: 48,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: C.soft,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flex: 1,
                height: 48,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: destructive ? C.wine : C.rose,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.onAccent }}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
