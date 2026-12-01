import React, { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, Share, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { F, useTheme } from '../theme';
import { Icon, StyledInput } from '../ui';
import { todayISO } from '../dates';
import { exportBackup, parseBackup } from '../storage';
import { useI18n } from '../i18n';

function BackupModal({ visible, title, subtitle, onClose, closeLabel = 'Close', children }) {
  const C = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={closeLabel + ' ' + title}
        style={{
          flex: 1,
          backgroundColor: 'rgba(18, 12, 14, 0.56)',
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 20,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          accessibilityViewIsModal
          style={{
            width: '100%',
            maxWidth: 370,
            backgroundColor: C.white,
            borderRadius: 28,
            padding: 20,
            gap: 12,
            borderWidth: 1,
            borderColor: C.line,
          }}
        >
          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <Text accessibilityRole="header" style={{ flex: 1, fontFamily: F.display, fontSize: 21, color: C.ink }}>
                {title}
              </Text>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                hitSlop={6}
                style={({ pressed }) => ({
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: C.cream,
                  borderWidth: 1,
                  borderColor: C.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Icon name="close" size={14} color={C.ink} strokeWidth={2.2} />
              </Pressable>
            </View>
            <Text style={{ fontFamily: F.reg, fontSize: 13, lineHeight: 19, color: C.muted }}>{subtitle}</Text>
          </View>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function BackupCard({ data, update, onOpenPdf }) {
  const C = useTheme();
  const { t } = useI18n();
  const [mode, setMode] = useState(null); // 'export' | 'import' | null
  const [copied, setCopied] = useState(false);
  const [restored, setRestored] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const timer = useRef(null);
  const fileRef = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const backupJson = mode === 'export' ? exportBackup(data) : '';

  const openExport = () => {
    setCopied(false);
    setMode('export');
  };

  const openImport = () => {
    setInput('');
    setError('');
    setMode('import');
  };

  const handleCopy = async () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(backupJson);
        setCopied(true);
        return;
      } catch (e) {
        // Fall through to Share
      }
    }
    try {
      await Share.share({ message: backupJson, title: t('appName') });
    } catch (e) {
      // User dismissed
    }
  };

  const handleDownloadWeb = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cycle-tracker-backup-' + todayISO() + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNativePickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets || !res.assets.length) return;
      const asset = res.assets[0];
      const file = new File(asset.uri);
      const text = await file.text();
      setInput(text);
      setError('');
    } catch (e) {
      setError(t('backup.invalidFile'));
    }
  };

  const handleRestore = () => {
    const res = parseBackup(input, t);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    update(res.state);
    setMode(null);
    setRestored(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRestored(false), 2400);
  };

  const handleWebFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setInput(String(reader.result || ''));
      setError('');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tiles = [
    ...(onOpenPdf
      ? [
          {
            key: 'pdf',
            label: 'PDF',
            icon: 'file',
            color: C.rose,
            bg: C.blush,
            onPress: onOpenPdf,
          },
        ]
      : []),
    {
      key: 'export',
      label: t('backup.exportBtn'),
      icon: 'download',
      color: C.waterInk,
      bg: C.waterBg,
      onPress: openExport,
    },
    {
      key: 'restore',
      label: restored ? t('backup.restored') : t('backup.restoreBtn'),
      icon: 'upload',
      color: C.ovulationInk,
      bg: C.ovulationBg,
      onPress: openImport,
    },
  ];

  return (
    <>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {tiles.map((tile) => (
          <Pressable
            key={tile.key}
            onPress={tile.onPress}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: C.white,
              borderRadius: 16,
              paddingVertical: 8,
              paddingHorizontal: 6,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              borderWidth: 1,
              borderColor: C.line,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 9,
                backgroundColor: tile.bg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={tile.icon} size={13} color={tile.color} strokeWidth={2.1} />
            </View>
            <Text style={{ fontFamily: F.semi, fontSize: 11.5, lineHeight: 14, color: C.ink, textAlign: 'center' }}>
              {tile.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <BackupModal
        visible={mode === 'export'}
        title={t('backup.exportTitle')}
        subtitle={t('backup.exportSubtitle')}
        closeLabel={t('common.close')}
        onClose={() => setMode(null)}
      >
        <StyledInput
          value={backupJson}
          editable={false}
          multiline
          selectTextOnFocus
          style={{
            height: 150,
            backgroundColor: C.cream,
            borderRadius: 16,
            padding: 12,
            fontFamily: F.reg,
            fontSize: 12,
            textAlignVertical: 'top',
          }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
          {copied ? (
            <Text style={{ flex: 1, fontFamily: F.semi, fontSize: 12.5, color: C.rose }}>
              {t('backup.copied')}
            </Text>
          ) : null}
          {Platform.OS === 'web' ? (
            <Pressable
              onPress={handleDownloadWeb}
              accessibilityRole="button"
              accessibilityLabel={t('backup.download')}
              hitSlop={6}
              style={({ pressed }) => ({
                width: 34,
                height: 34,
                borderRadius: 17,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: C.blush,
                borderWidth: 1,
                borderColor: C.pink,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Icon name="download" size={15} color={C.rose} strokeWidth={2.1} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleCopy}
            accessibilityRole="button"
            accessibilityLabel={Platform.OS === 'web' ? (copied ? t('backup.copied') : t('backup.copy')) : t('backup.shareSave')}
            hitSlop={6}
            style={({ pressed }) => ({
              width: 34,
              height: 34,
              borderRadius: 17,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: copied ? C.wine : C.rose,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Icon
              name={copied ? 'check' : Platform.OS === 'web' ? 'copy' : 'share'}
              size={15}
              color={C.onAccent}
              strokeWidth={2.1}
            />
          </Pressable>
        </View>
      </BackupModal>

      <BackupModal
        visible={mode === 'import'}
        title={t('backup.restoreTitle')}
        subtitle={t('backup.restoreSubtitle')}
        closeLabel={t('common.close')}
        onClose={() => setMode(null)}
      >
        {Platform.OS === 'web' ? (
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleWebFile}
              style={{ display: 'none' }}
            />
            <Pressable
              onPress={() => fileRef.current && fileRef.current.click()}
              accessibilityRole="button"
              style={({ pressed }) => ({
                height: 40,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: C.blush,
                borderWidth: 1,
                borderColor: C.rose,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.onPeriod }}>{t('backup.chooseFile')}</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            onPress={handleNativePickFile}
            accessibilityRole="button"
            style={({ pressed }) => ({
              height: 40,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: C.blush,
              borderWidth: 1,
              borderColor: C.rose,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.onPeriod }}>{t('backup.chooseFile')}</Text>
          </Pressable>
        )}

        <StyledInput
          value={input}
          onChangeText={(txt) => {
            setInput(txt);
            if (error) setError('');
          }}
          placeholder={t('backup.placeholder')}
          multiline
          error={Boolean(error)}
          style={{
            height: 140,
            backgroundColor: C.cream,
            borderRadius: 16,
            padding: 12,
            fontFamily: F.reg,
            fontSize: 12,
            textAlignVertical: 'top',
          }}
        />
        {error ? <Text style={{ fontFamily: F.reg, fontSize: 12, color: C.danger }}>{error}</Text> : null}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => setMode(null)}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flex: 1,
              height: 46,
              borderRadius: 23,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: C.soft,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.ink }}>{t('common.cancel')}</Text>
          </Pressable>
          <Pressable
            onPress={handleRestore}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flex: 1,
              height: 46,
              borderRadius: 23,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: C.rose,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.onAccent }}>{t('backup.restoreBtn')}</Text>
          </Pressable>
        </View>
      </BackupModal>
    </>
  );
}
