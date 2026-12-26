import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { findFacultyById } from '@/constants/inonuFaculties';
import { Radius, Spacing, ThemePalette, THEMES } from '@/constants/theme';
import { pick, useI18n } from '@/i18n/I18nProvider';
import { useAuth } from '@/lib/auth';
import { loadMyFacultyId, saveMyFacultyId } from '@/lib/myFaculty';
import { deleteReportPhoto, getPhotoUrl, uploadAvatarPhoto } from '@/lib/photos';
import { clearProgress } from '@/lib/progress';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeProvider';

function readAvatarPath(metadata: Record<string, unknown> | undefined): string | null {
  const value = metadata?.avatar_path;
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export default function SettingsScreen() {
  const router = useRouter();
  const { lang, t, row, textAlign } = useI18n();
  const { colors, isInonuTheme, setTheme } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { session, isAdmin } = useAuth();

  const [cameraPermission, requestCameraPermission] = ImagePicker.useCameraPermissions();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [myFacultyId, setMyFacultyId] = useState<number | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const userId = session?.user.id ?? null;
  const currentAvatarPath = readAvatarPath(session?.user.user_metadata);
  const myFaculty = findFacultyById(myFacultyId);

  useFocusEffect(
    useCallback(() => {
      loadMyFacultyId()
        .then(setMyFacultyId)
        .catch(() => {});
    }, [])
  );

  const handleClearMyFaculty = async () => {
    setMyFacultyId(null);
    try {
      await saveMyFacultyId(null);
    } catch {
      // sessiz gecis
    }
  };

  useEffect(() => {
    let active = true;
    if (!currentAvatarPath) {
      setAvatarUrl(null);
      return;
    }

    getPhotoUrl(currentAvatarPath)
      .then((url) => {
        if (active) setAvatarUrl(url);
      })
      .catch(() => {
        if (active) setAvatarUrl(null);
      });

    return () => {
      active = false;
    };
  }, [currentAvatarPath]);

  const savePickedAvatar = async (localUri: string, base64?: string | null) => {
    if (!userId) return;

    setPhotoBusy(true);
    setPhotoError(null);
    let uploadedPath: string | null = null;

    try {
      uploadedPath = await uploadAvatarPhoto(userId, localUri, base64);

      const { error: metaError } = await supabase.auth.updateUser({
        data: { avatar_path: uploadedPath },
      });

      if (metaError) {
        await deleteReportPhoto(uploadedPath).catch(() => {});
        setPhotoError(`${t('photoUploadError')} (${metaError.message})`);
        return;
      }

      if (currentAvatarPath && currentAvatarPath !== uploadedPath) {
        await deleteReportPhoto(currentAvatarPath).catch(() => {});
      }

      const signed = await getPhotoUrl(uploadedPath);
      setAvatarUrl(signed ?? localUri);
    } catch (err) {
      if (uploadedPath) {
        await deleteReportPhoto(uploadedPath).catch(() => {});
      }
      const detail = err instanceof Error ? err.message : '';
      setPhotoError(detail ? `${t('photoUploadError')} (${detail})` : t('photoUploadError'));
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleTakePhoto = async () => {
    setPhotoError(null);
    if (!cameraPermission) {
      return;
    }

    if (!cameraPermission.granted) {
      const response = await requestCameraPermission();
      if (!response.granted) {
        setCameraDenied(true);
        return;
      }
    }

    setCameraDenied(false);
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (result.canceled) {
        return;
      }
      const asset = result.assets[0];
      if (asset?.uri) {
        await savePickedAvatar(asset.uri, asset.base64 ?? null);
      }
    } catch {
      setPhotoError(t('cameraError'));
    }
  };

  const handlePickFromGallery = async () => {
    setPhotoError(null);
    setCameraDenied(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (result.canceled) {
        return;
      }
      const asset = result.assets[0];
      if (asset?.uri) {
        await savePickedAvatar(asset.uri, asset.base64 ?? null);
      }
    } catch {
      setPhotoError(t('photoError'));
    }
  };

  const handleRemoveAvatar = () => {
    if (!currentAvatarPath) return;

    Alert.alert(t('removePhoto'), t('deleteConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          setPhotoBusy(true);
          setPhotoError(null);
          try {
            const { error } = await supabase.auth.updateUser({
              data: { avatar_path: null },
            });
            if (error) {
              setPhotoError(t('deleteError'));
              return;
            }
            await deleteReportPhoto(currentAvatarPath).catch(() => {});
            setAvatarUrl(null);
          } catch {
            setPhotoError(t('deleteError'));
          } finally {
            setPhotoBusy(false);
          }
        },
      },
    ]);
  };

  const handleAvatarPress = () => {
    if (photoBusy) return;
    Alert.alert(t('profilePhoto'), t('choosePhotoSource'), [
      { text: t('takePhoto'), onPress: handleTakePhoto },
      { text: t('pickFromGallery'), onPress: handlePickFromGallery },
      { text: t('cancel'), style: 'cancel' },
    ]);
  };

  const handleResetProgress = () => {
    Alert.alert(t('clearAllProgress'), t('deleteConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('ok'),
        style: 'destructive',
        onPress: async () => {
          try {
            await clearProgress();
            Alert.alert(t('appName'), t('progressCleared'));
          } catch {
            Alert.alert(t('appName'), t('deleteError'));
          }
        },
      },
    ]);
  };

  const handleSignOut = () => {
    Alert.alert(t('logout'), t('logoutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('logout'),
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          try {
            await supabase.auth.signOut();
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={[styles.sectionTitle, { textAlign }]}>{t('account')}</Text>

        <View style={[styles.accountRow, { flexDirection: row }]}>
          <Pressable
            onPress={handleAvatarPress}
            disabled={photoBusy}
            style={styles.avatarWrap}
          >
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person-outline" size={30} color={colors.primaryContrast} />
              </View>
            )}

            {photoBusy ? (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator size="small" color={colors.text} />
              </View>
            ) : (
              <View style={styles.cameraBadge}>
                <Ionicons name="camera" size={13} color={colors.primaryContrast} />
              </View>
            )}
          </Pressable>

          <View style={styles.accountInfo}>
            <Text style={[styles.email, { textAlign }]}>{session?.user.email ?? '-'}</Text>
            <View style={[styles.roleRow, { flexDirection: row }]}>
              <Text style={styles.roleLabel}>{t('role')}:</Text>
              <View style={[styles.roleBadge, isAdmin && styles.roleBadgeAdmin]}>
                <Text style={[styles.roleText, isAdmin && styles.roleTextAdmin]}>
                  {isAdmin ? t('roleAdmin') : t('roleStudent')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.photoButtons, { flexDirection: row }]}>
          <AppButton
            title={t('takePhoto')}
            icon="camera-outline"
            variant="primary"
            compact
            disabled={photoBusy || cameraPermission === null}
            onPress={handleTakePhoto}
            style={styles.flexBtn}
          />
          <AppButton
            title={t('pickFromGallery')}
            icon="images-outline"
            variant="secondary"
            compact
            disabled={photoBusy}
            onPress={handlePickFromGallery}
            style={styles.flexBtn}
          />
        </View>

        {avatarUrl ? (
          <AppButton
            title={t('removePhoto')}
            icon="trash-outline"
            variant="ghost"
            compact
            disabled={photoBusy}
            onPress={handleRemoveAvatar}
          />
        ) : null}

        {cameraDenied ? (
          <View style={styles.deniedBox}>
            <Text style={[styles.deniedTitle, { textAlign }]}>{t('cameraDenied')}</Text>
            <Text style={[styles.deniedHint, { textAlign }]}>
              {t('cameraDeniedHint')} {t('orGallery')}
            </Text>
            <View style={[styles.photoButtons, { flexDirection: row }]}>
              <AppButton
                title={t('askAgain')}
                variant="secondary"
                compact
                onPress={handleTakePhoto}
                style={styles.flexBtn}
              />
              <AppButton
                title={t('openSettings')}
                icon="settings-outline"
                variant="secondary"
                compact
                onPress={() => Linking.openSettings()}
                style={styles.flexBtn}
              />
            </View>
          </View>
        ) : null}

        {photoError ? (
          <Text style={[styles.errorText, { textAlign }]}>{photoError}</Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <View style={[styles.adminHeader, { flexDirection: row }]}>
          <Ionicons name="color-palette-outline" size={20} color={colors.primaryDark} />
          <Text style={[styles.sectionTitle, { textAlign }]}>{t('themeTitle')}</Text>
        </View>
        <Text style={[styles.bodyText, { textAlign }]}>{t('themeHint')}</Text>

        <View style={[styles.themeSwitchBox, { flexDirection: row }]}>
          <View style={[styles.themeOption, { flexDirection: row }]}>
            <View style={[styles.colorDot, { backgroundColor: THEMES.yellow.primary }]} />
            <Text style={[styles.themeOptionLabel, !isInonuTheme && styles.themeOptionActive]}>
              {t('themeYellow')}
            </Text>
          </View>

          <Switch
            value={isInonuTheme}
            onValueChange={(enabled) => setTheme(enabled ? 'inonu' : 'yellow')}
            trackColor={{ false: THEMES.yellow.border, true: THEMES.inonu.primary }}
            thumbColor={isInonuTheme ? THEMES.inonu.white : THEMES.yellow.primary}
          />

          <View style={[styles.themeOption, { flexDirection: row }]}>
            <View style={[styles.colorDot, { backgroundColor: THEMES.inonu.primary }]} />
            <Text style={[styles.themeOptionLabel, isInonuTheme && styles.themeOptionActive]}>
              {t('themeInonu')}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={[styles.sectionTitle, { textAlign }]}>{t('language')}</Text>
        <LanguageSwitcher />
      </View>

      <View style={styles.card}>
        <View style={[styles.adminHeader, { flexDirection: row }]}>
          <Ionicons name="school-outline" size={20} color={colors.primaryDark} />
          <Text style={[styles.sectionTitle, { textAlign }]}>{t('myFaculty')}</Text>
        </View>
        <Text style={[styles.bodyText, { textAlign }]}>{t('myFacultyHint')}</Text>
        <View style={styles.disclaimerBox}>
          <Text style={[styles.email, { textAlign }]}>
            {myFaculty
              ? pick(lang, myFaculty.name_tr, myFaculty.name_en, myFaculty.name_ar)
              : t('myFacultyNotSet')}
          </Text>
        </View>
        <View style={[styles.photoButtons, { flexDirection: row }]}>
          <AppButton
            title={myFaculty ? t('changeFaculty') : t('selectFaculty')}
            icon="school-outline"
            variant="primary"
            compact
            onPress={() => router.push('/faculties')}
            style={styles.flexBtn}
          />
          {myFaculty ? (
            <AppButton
              title={t('clearMyFaculty')}
              icon="close-outline"
              variant="secondary"
              compact
              onPress={handleClearMyFaculty}
            />
          ) : null}
        </View>
      </View>

      {isAdmin ? (
        <View style={[styles.card, styles.adminCard]}>
          <View style={[styles.adminHeader, { flexDirection: row }]}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.text} />
            <Text style={[styles.sectionTitle, { textAlign }]}>{t('adminPanel')}</Text>
          </View>
          <Text style={[styles.bodyText, { textAlign }]}>{t('adminPanelHint')}</Text>
          <AppButton
            title={t('adminPanel')}
            icon="construct-outline"
            onPress={() => router.push('/admin')}
          />
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={[styles.sectionTitle, { textAlign }]}>{t('progress')}</Text>
        <AppButton
          title={t('clearAllProgress')}
          icon="trash-outline"
          variant="secondary"
          onPress={handleResetProgress}
        />
      </View>

      <View style={styles.card}>
        <Text style={[styles.sectionTitle, { textAlign }]}>{t('about')}</Text>
        <Text style={[styles.bodyText, { textAlign }]}>{t('aboutText')}</Text>
        <View style={styles.disclaimerBox}>
          <Text style={[styles.disclaimerText, { textAlign }]}>{t('disclaimer')}</Text>
        </View>
      </View>

      <AppButton
        title={t('logout')}
        icon="log-out-outline"
        variant="danger"
        loading={signingOut}
        disabled={signingOut}
        onPress={handleSignOut}
      />
    </ScrollView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      gap: Spacing.lg,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.lg,
      gap: Spacing.md,
    },
    adminCard: {
      backgroundColor: colors.surface,
      borderColor: colors.primaryDark,
    },
    adminHeader: {
      alignItems: 'center',
      gap: Spacing.sm,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.text,
    },
    accountRow: {
      alignItems: 'center',
      gap: Spacing.md,
    },
    avatarWrap: {
      position: 'relative',
      width: 68,
      height: 68,
    },
    avatar: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.primaryDark,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarImage: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 2,
      borderColor: colors.primaryDark,
      backgroundColor: colors.surface,
    },
    avatarOverlay: {
      position: 'absolute',
      inset: 0,
      borderRadius: 34,
      backgroundColor: 'rgba(255, 255, 255, 0.72)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    cameraBadge: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },
    accountInfo: {
      flex: 1,
      gap: 6,
    },
    email: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    roleRow: {
      alignItems: 'center',
      gap: Spacing.xs,
    },
    roleLabel: {
      fontSize: 13,
      color: colors.textMuted,
    },
    roleBadge: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 10,
      paddingVertical: 2,
      borderRadius: Radius.pill,
    },
    roleBadgeAdmin: {
      backgroundColor: colors.primary,
    },
    roleText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.text,
    },
    roleTextAdmin: {
      color: colors.primaryContrast,
    },
    themeSwitchBox: {
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
      gap: Spacing.sm,
    },
    themeOption: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    colorDot: {
      width: 14,
      height: 14,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: 'rgba(0,0,0,0.15)',
    },
    themeOptionLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textMuted,
      flexShrink: 1,
    },
    themeOptionActive: {
      color: colors.text,
      fontWeight: '800',
    },
    photoButtons: {
      gap: Spacing.sm,
    },
    flexBtn: {
      flex: 1,
    },
    deniedBox: {
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      padding: Spacing.md,
      gap: Spacing.sm,
    },
    deniedTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    deniedHint: {
      fontSize: 12,
      color: colors.textMuted,
      lineHeight: 18,
    },
    errorText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '600',
    },
    bodyText: {
      fontSize: 14,
      color: colors.textMuted,
      lineHeight: 20,
    },
    disclaimerBox: {
      backgroundColor: colors.surface,
      borderRadius: Radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
    },
    disclaimerText: {
      fontSize: 12,
      color: colors.text,
      lineHeight: 18,
    },
  });
