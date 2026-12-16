import { useLayoutEffect, useRef, useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { logoutUser } from '@/features/auth/logout';
import { useAuth } from '@/features/auth/use-auth';
import { useTheme } from '@/hooks/use-theme';
import {
  type AccountProfile,
  type ProfileUpdate,
  useAccountProfile,
  useUpdateAccountProfile,
} from '@/services/profile';

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  houseNo: string;
  street: string;
  area: string;
  city: string;
  postalCode: string;
};

const editableProfileFields: (keyof ProfileForm)[] = [
  'name',
  'phone',
  'houseNo',
  'street',
  'area',
  'city',
  'postalCode',
];

function toForm(profile: AccountProfile): ProfileForm {
  return {
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? '',
    houseNo: profile.houseNo ?? '',
    street: profile.street ?? '',
    area: profile.area ?? '',
    city: profile.city ?? '',
    postalCode: profile.postalCode ?? '',
  };
}

function getAddressLines(form: ProfileForm) {
  const houseNo = form.houseNo.trim();
  const street = form.street.trim();
  const area = form.area.trim();
  const city = form.city.trim();
  const postalCode = form.postalCode.trim();

  return [
    houseNo && `House ${houseNo}`,
    street,
    area,
    [city, postalCode].filter(Boolean).join(' '),
  ].filter(Boolean);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'N/A'
    : new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(date);
}

function formatStatusDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'N/A'
    : new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(date);
}

function getRelativeTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 30 * 86400) {
    const days = Math.floor(seconds / 86400);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }
  return formatStatusDate(value);
}

function getValidationErrors(form: ProfileForm) {
  const normalizedPhone = form.phone.replace(/\s+/g, '');
  const errors: Partial<Record<keyof ProfileForm, string>> = {};
  if (form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
  if (form.name.trim().length > 100) errors.name = 'Name must be at most 100 characters.';
  if (normalizedPhone && !/^(?:\+92|92|0)3[0-9]{9}$/.test(normalizedPhone)) {
    errors.phone = 'Enter a valid Pakistani phone number.';
  }
  if (form.postalCode.trim() && !/^\d{5}$/.test(form.postalCode.trim())) {
    errors.postalCode = 'Postal code must be 5 digits.';
  }
  if (form.houseNo.length > 50) errors.houseNo = 'House number must be at most 50 characters.';
  if (form.street.length > 150) errors.street = 'Street must be at most 150 characters.';
  if (form.area.length > 100) errors.area = 'Area must be at most 100 characters.';
  if (form.city.length > 100) errors.city = 'City must be at most 100 characters.';
  if (form.postalCode.length > 20) errors.postalCode = 'Postal code must be at most 20 characters.';
  return errors;
}

function ProfileField({
  label,
  value,
  onChangeText,
  editable,
  placeholder,
  keyboardType = 'default',
  error,
  theme,
}: {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  editable: boolean;
  placeholder?: string;
  keyboardType?: TextInputProps['keyboardType'];
  error?: string;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View className="gap-1.5">
      <ThemedText className="text-xs font-bold">{label}</ThemedText>
      <TextInput
        accessibilityLabel={label}
        editable={editable}
        keyboardType={keyboardType}
        maxLength={label === 'Full name' ? 100 : undefined}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        value={value}
        className={`min-h-12 rounded-xl border px-3 py-2 text-sm ${editable ? 'bg-transparent' : 'opacity-75'}`}
        style={{
          color: theme.text,
          borderColor: error ? theme.destructive : theme.backgroundSelected,
          backgroundColor: editable ? 'transparent' : theme.background,
        }}
      />
      {error ? <ThemedText className="text-xs" style={{ color: theme.alertText }}>{error}</ThemedText> : null}
    </View>
  );
}

function StatusRow({
  label,
  value,
  positive,
  theme,
}: {
  label: string;
  value: string;
  positive?: boolean;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View className="min-h-11 flex-row items-center justify-between gap-3 border-b py-2.5" style={{ borderColor: theme.backgroundSelected }}>
      <ThemedText themeColor="textSecondary" className="flex-1 text-sm">{label}</ThemedText>
      <ThemedText
        className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold"
        style={{
          backgroundColor: positive ? `${theme.success}22` : theme.backgroundSelected,
          color: positive ? theme.success : theme.textSecondary,
        }}>
        {value}
      </ThemedText>
    </View>
  );
}

export default function AccountScreen() {
  const theme = useTheme();
  const { user, loading, status, error: authError } = useAuth();
  const profileQuery = useAccountProfile(user?.id ?? null);
  const updateProfile = useUpdateAccountProfile(user?.id ?? null);
  const [draft, setDraft] = useState<ProfileForm | null>(null);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const activeAccountIdRef = useRef(user?.id ?? null);
  const editingAccountIdRef = useRef(editingAccountId);
  useLayoutEffect(() => {
    activeAccountIdRef.current = user?.id ?? null;
  }, [user?.id]);
  const profile = profileQuery.data;
  const editing = Boolean(user?.id && editingAccountId === user.id);
  const form = (editing ? draft : null) ?? (profile ? toForm(profile) : null);
  const errors = form ? getValidationErrors(form) : {};
  const isDirty = Boolean(
    editing &&
      draft &&
      profile &&
      editableProfileFields.some((key) => draft[key] !== toForm(profile)[key]),
  );
  const addressLines = form ? getAddressLines(form) : [];
  const completionItems = profile && form
    ? [
        { label: 'Name added', done: form.name.trim().length > 0 },
        { label: 'Email added', done: Boolean(form.email) },
        { label: 'Phone number', done: Boolean(form.phone.trim()) },
        { label: 'Delivery address', done: Boolean(form.street.trim() && form.area.trim()) },
        { label: 'Postal code', done: Boolean(form.postalCode.trim()) },
      ]
    : [];
  const completion = completionItems.filter((item) => item.done).length;
  const completionPercent = completionItems.length
    ? Math.round((completion / completionItems.length) * 100)
    : 0;

  async function handleSignOut() {
    setSignOutError(undefined);
    setIsSigningOut(true);
    try {
      await logoutUser();
      router.replace('/(auth)/login');
    } catch (signOutFailure) {
      setSignOutError(
        signOutFailure instanceof Error
          ? signOutFailure.message
          : 'Unable to sign out. Please try again.',
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  function updateField(key: keyof ProfileForm, value: string) {
    setSaved(false);
    updateProfile.reset();
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function cancelEditing() {
    setDraft(null);
    setEditingAccountId(null);
    editingAccountIdRef.current = null;
    setSaved(false);
    updateProfile.reset();
  }

  async function handleSave() {
    if (!form || !profile || !user?.id || !isDirty || Object.keys(errors).length > 0) return;
    const accountId = user.id;
    const input: ProfileUpdate = {
      name: form.name.trim(),
      phone: form.phone.replace(/\s+/g, '') || undefined,
      houseNo: form.houseNo.trim() || undefined,
      street: form.street.trim() || undefined,
      area: form.area.trim() || undefined,
      city: form.city.trim() || undefined,
      postalCode: form.postalCode.trim() || undefined,
    };

    try {
      await updateProfile.save(input);
      if (
        activeAccountIdRef.current !== accountId ||
        editingAccountIdRef.current !== accountId
      ) {
        return;
      }
      setDraft(null);
      setEditingAccountId(null);
      editingAccountIdRef.current = null;
      setSaved(true);
    } catch {
      // The mutation error is rendered below; retain the draft for correction or retry.
    }
  }

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1" edges={['top']}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            className="flex-1"
            contentContainerClassName="w-full self-center gap-5 px-5 pb-10 pt-5"
            contentContainerStyle={{ maxWidth: 760 }}
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View className="gap-1">
              <ThemedText className="text-[11px] font-bold tracking-[1.8px]" style={{ color: theme.primaryText }}>
                YOUR ACCOUNT
              </ThemedText>
              <ThemedText type="subtitle" className="text-[29px] leading-[37px]">
                Profile &amp; delivery details
              </ThemedText>
              <ThemedText themeColor="textSecondary" className="text-sm leading-5">
                Keep your details fresh so every basket arrives at the right doorstep.
              </ThemedText>
            </View>

            {loading ? (
              <View className="min-h-48 items-center justify-center gap-3">
                <ActivityIndicator color={theme.primary} />
                <ThemedText themeColor="textSecondary">
                  {status === 'unknown'
                    ? authError?.message ?? 'Unable to verify your session. Check your connection.'
                    : 'Loading account...'}
                </ThemedText>
              </View>
            ) : !user ? (
              <ThemedText themeColor="textSecondary">Please sign in to view your account.</ThemedText>
            ) : profileQuery.isPending && !profile ? (
              <View className="min-h-48 items-center justify-center gap-3">
                <ActivityIndicator color={theme.primary} />
                <ThemedText themeColor="textSecondary">Loading your profile...</ThemedText>
              </View>
            ) : profileQuery.isError && !profile ? (
              <View className="items-center gap-3 rounded-3xl border p-6" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                <ThemedText accessibilityRole="alert" className="text-center text-sm" style={{ color: theme.alertText }}>
                  {profileQuery.error instanceof Error
                    ? profileQuery.error.message
                    : 'Unable to load your profile right now.'}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void profileQuery.refetch()}
                  className="min-h-11 items-center justify-center rounded-xl px-5"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Try again</ThemedText>
                </Pressable>
              </View>
            ) : profile && form ? (
              <>
                <View className="overflow-hidden rounded-3xl border p-5" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                  <View className="items-center">
                    <View className="h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full border-4" style={{ borderColor: theme.backgroundElement, backgroundColor: theme.accent }}>
                      {profile.image ? (
                        <Image
                          accessibilityLabel={`${profile.name} profile photo`}
                          cachePolicy="memory-disk"
                          contentFit="cover"
                          source={{ uri: profile.image }}
                          style={{ width: 80, height: 80 }}
                        />
                      ) : (
                        <ThemedText className="font-display text-3xl" style={{ color: theme.secondary }}>
                          {profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'K'}
                        </ThemedText>
                      )}
                    </View>
                    <ThemedText className="mt-3 text-center font-display text-2xl">{profile.name}</ThemedText>
                    <ThemedText themeColor="textSecondary" className="mt-1 text-center text-sm">
                      {profile.email}
                    </ThemedText>
                    <View className="mt-3 flex-row items-center gap-1.5 rounded-full px-3 py-1.5" style={{ backgroundColor: theme.accent }}>
                      {profile.emailVerified && (
                        <MaterialCommunityIcons name="check-decagram" size={15} color={theme.secondary} />
                      )}
                      <ThemedText className="text-xs font-bold" style={{ color: theme.secondary }}>
                        {profile.role === 'ADMIN' ? 'Administrator' : 'Customer'}
                      </ThemedText>
                    </View>
                    <ThemedText themeColor="textSecondary" className="mt-2 text-xs">
                      Member since {formatDate(profile.memberSince)}
                    </ThemedText>
                  </View>

                  <View className="mt-5 border-t pt-4" style={{ borderColor: theme.backgroundSelected }}>
                    <View className="flex-row items-center justify-between gap-3">
                      <ThemedText className="text-sm font-bold">Profile completion</ThemedText>
                      <ThemedText className="text-sm font-bold" style={{ color: theme.primaryText }}>{completionPercent}%</ThemedText>
                    </View>
                    <View className="mt-2 h-2 overflow-hidden rounded-full" style={{ backgroundColor: theme.backgroundSelected }}>
                      <View className="h-full rounded-full" style={{ width: `${completionPercent}%`, backgroundColor: theme.primary }} />
                    </View>
                    <View className="mt-3 gap-1.5">
                      {completionItems.map((item) => (
                        <View key={item.label} className="flex-row items-center gap-2">
                          <MaterialCommunityIcons
                            name={item.done ? 'check-circle' : 'circle-outline'}
                            size={15}
                            color={item.done ? theme.success : theme.textSecondary}
                          />
                          <ThemedText themeColor="textSecondary" className="text-xs">
                            {item.label}{item.done ? '' : ' · pending'}
                          </ThemedText>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                <View className="rounded-3xl border p-5" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                  <ThemedText className="font-display text-xl">Account status</ThemedText>
                  <View className="mt-2">
                    <StatusRow
                      label="Email address"
                      value={profile.emailVerified ? 'Verified' : 'Unverified'}
                      positive={profile.emailVerified}
                      theme={theme}
                    />
                    <StatusRow
                      label="Phone number"
                      value={profile.phone ? 'Present' : 'Not added'}
                      positive={Boolean(profile.phone)}
                      theme={theme}
                    />
                    <StatusRow label="Role" value={profile.role === 'ADMIN' ? 'Administrator' : 'Customer'} theme={theme} />
                    <StatusRow label="Account created" value={formatStatusDate(profile.memberSince)} theme={theme} />
                    <StatusRow label="Last updated" value={getRelativeTime(profile.updatedAt)} theme={theme} />
                  </View>
                </View>

                <View className="rounded-3xl border p-5" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                  <ThemedText className="font-display text-xl">Personal information</ThemedText>
                  <ThemedText themeColor="textSecondary" className="mt-1 text-sm leading-5">
                    This is how we address you and reach you about orders.
                  </ThemedText>
                  {editing ? (
                    <View className="mt-4 self-start rounded-full px-3 py-1" style={{ backgroundColor: theme.accent }}>
                      <ThemedText className="text-xs font-bold" style={{ color: theme.secondary }}>Editing</ThemedText>
                    </View>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setDraft(toForm(profile));
                        setEditingAccountId(user.id);
                        editingAccountIdRef.current = user.id;
                        setSaved(false);
                        updateProfile.reset();
                      }}
                      className="mt-4 min-h-11 flex-row self-start items-center gap-2 rounded-xl border px-4"
                      style={{ borderColor: theme.backgroundSelected }}>
                      <MaterialCommunityIcons name="pencil-outline" size={17} color={theme.text} />
                      <ThemedText className="text-sm font-bold">Edit profile</ThemedText>
                    </Pressable>
                  )}
                  <View className="mt-4 gap-4">
                    <ProfileField
                      label="Full name"
                      value={form.name}
                      editable={editing && !updateProfile.isPending}
                      placeholder="Your full name"
                      onChangeText={(value) => updateField('name', value)}
                      error={editing ? errors.name : undefined}
                      theme={theme}
                    />
                    <View className="gap-1.5">
                      <ThemedText className="text-xs font-bold">Email address</ThemedText>
                      <View className="min-h-12 flex-row items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.background }}>
                        <ThemedText className="flex-1 text-sm">{profile.email}</ThemedText>
                        <ThemedText className="text-xs font-bold" style={{ color: profile.emailVerified ? theme.successText : theme.alertText }}>
                          {profile.emailVerified ? 'Verified' : 'Unverified'}
                        </ThemedText>
                      </View>
                      <ThemedText themeColor="textSecondary" className="text-xs">Linked to your sign-in account</ThemedText>
                    </View>
                    <ProfileField
                      label="Phone number"
                      value={form.phone}
                      editable={editing && !updateProfile.isPending}
                      placeholder="+92 3XX XXXXXXX"
                      keyboardType="phone-pad"
                      onChangeText={(value) => updateField('phone', value)}
                      error={editing ? errors.phone : undefined}
                      theme={theme}
                    />
                    <ProfileField
                      label="House / Flat no."
                      value={form.houseNo}
                      editable={editing && !updateProfile.isPending}
                      placeholder="e.g. 25-B"
                      onChangeText={(value) => updateField('houseNo', value)}
                      error={editing ? errors.houseNo : undefined}
                      theme={theme}
                    />
                  </View>
                </View>

                <View className="rounded-3xl border p-5" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                  <View className="flex-row items-center justify-between gap-3">
                    <ThemedText className="font-display text-xl">Delivery address</ThemedText>
                    <View className="flex-row items-center gap-1">
                      <MaterialCommunityIcons name="map-marker-outline" size={15} color={theme.textSecondary} />
                      <ThemedText themeColor="textSecondary" className="text-xs font-bold">Default</ThemedText>
                    </View>
                  </View>
                  <View className="mt-4 gap-4">
                    <ProfileField
                      label="Street"
                      value={form.street}
                      editable={editing && !updateProfile.isPending}
                      placeholder="e.g. Main Boulevard"
                      onChangeText={(value) => updateField('street', value)}
                      error={editing ? errors.street : undefined}
                      theme={theme}
                    />
                    <ProfileField
                      label="Area / colony / society"
                      value={form.area}
                      editable={editing && !updateProfile.isPending}
                      placeholder="e.g. DHA Phase 6"
                      onChangeText={(value) => updateField('area', value)}
                      error={editing ? errors.area : undefined}
                      theme={theme}
                    />
                    <ProfileField
                      label="City"
                      value={form.city}
                      editable={editing && !updateProfile.isPending}
                      placeholder="e.g. Lahore"
                      onChangeText={(value) => updateField('city', value)}
                      error={editing ? errors.city : undefined}
                      theme={theme}
                    />
                    <ProfileField
                      label="Postal code"
                      value={form.postalCode}
                      editable={editing && !updateProfile.isPending}
                      placeholder="54792"
                      keyboardType="number-pad"
                      onChangeText={(value) => updateField('postalCode', value)}
                      error={editing ? errors.postalCode : undefined}
                      theme={theme}
                    />
                  </View>

                  <View className="mt-5 rounded-2xl border p-4" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.background }}>
                    <ThemedText className="text-xs font-bold tracking-widest" style={{ color: theme.textSecondary }}>
                      ADDRESS PREVIEW
                    </ThemedText>
                    {addressLines.length ? (
                      <View className="mt-3 flex-row items-start gap-3">
                        <View className="h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: theme.backgroundElement }}>
                          <MaterialCommunityIcons name="home-outline" size={19} color={theme.primary} />
                        </View>
                        <View className="flex-1 gap-0.5">
                          {addressLines.map((line, index) => (
                            <ThemedText key={`${index}-${line}`} className="text-sm">{line}</ThemedText>
                          ))}
                        </View>
                      </View>
                    ) : (
                      <View className="mt-3 flex-row items-center gap-3">
                        <MaterialCommunityIcons name="map-marker-outline" size={20} color={theme.textSecondary} />
                        <ThemedText themeColor="textSecondary" className="text-sm">No delivery address saved yet.</ThemedText>
                      </View>
                    )}
                  </View>
                </View>

                {saved && !editing ? (
                  <View
                    accessibilityRole="alert"
                    className="flex-row items-center gap-2 rounded-2xl px-4 py-3"
                    style={{ backgroundColor: `${theme.success}22` }}>
                    <MaterialCommunityIcons name="check-circle" size={18} color={theme.successText} />
                    <ThemedText className="flex-1 text-sm font-bold" style={{ color: theme.successText }}>
                      Your profile has been updated.
                    </ThemedText>
                  </View>
                ) : null}

                {editing ? (
                  <View className="gap-3 rounded-3xl border p-5" style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                    {updateProfile.error ? (
                      <ThemedText accessibilityRole="alert" className="rounded-xl px-3 py-2 text-sm" style={{ color: theme.alertText, backgroundColor: `${theme.alert}18` }}>
                        {updateProfile.error.message}
                      </ThemedText>
                    ) : null}
                    {Object.keys(errors).length > 0 ? (
                      <ThemedText className="text-sm" style={{ color: theme.alertText }}>
                        Please fix the highlighted fields before saving.
                      </ThemedText>
                    ) : null}
                    <ThemedText themeColor="textSecondary" className="text-sm">
                      Changes apply to future orders only.
                    </ThemedText>
                    <View className="flex-row gap-3">
                      <Pressable
                        accessibilityRole="button"
                        disabled={updateProfile.isPending}
                        onPress={cancelEditing}
                        className="min-h-[50px] flex-1 items-center justify-center rounded-xl border"
                        style={{ borderColor: theme.backgroundSelected, opacity: updateProfile.isPending ? 0.6 : 1 }}>
                        <ThemedText className="font-bold">Cancel</ThemedText>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: updateProfile.isPending || !isDirty || Object.keys(errors).length > 0 }}
                        disabled={updateProfile.isPending || !isDirty || Object.keys(errors).length > 0}
                        onPress={() => void handleSave()}
                        className="min-h-[50px] flex-1 flex-row items-center justify-center gap-2 rounded-xl"
                        style={{
                          backgroundColor: theme.primary,
                          opacity: updateProfile.isPending || !isDirty || Object.keys(errors).length > 0 ? 0.6 : 1,
                        }}>
                        {updateProfile.isPending ? <ActivityIndicator color={theme.primaryForeground} /> : null}
                        <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>
                          {updateProfile.isPending ? 'Saving...' : 'Save changes'}
                        </ThemedText>
                      </Pressable>
                    </View>
                  </View>
                ) : null}

                {profileQuery.isError ? (
                  <View className="gap-2">
                    <ThemedText themeColor="textSecondary" className="text-xs">
                      Your saved profile is shown, but the latest refresh failed.
                    </ThemedText>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void profileQuery.refetch()}
                      className="min-h-10 self-start justify-center rounded-xl border px-4"
                      style={{ borderColor: theme.backgroundSelected }}>
                      <ThemedText className="text-sm font-bold">Retry profile</ThemedText>
                    </Pressable>
                  </View>
                ) : null}
              </>
            ) : null}
            {user && !loading ? (
              <View className="gap-3">
                {signOutError ? (
                  <ThemedText accessibilityRole="alert" className="text-sm" style={{ color: theme.alertText }}>{signOutError}</ThemedText>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/notifications')}
                  className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-xl border"
                  style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                  <MaterialCommunityIcons name="bell-outline" size={18} color={theme.secondary} />
                  <ThemedText className="text-base font-bold">Notifications</ThemedText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSigningOut }}
                  disabled={isSigningOut}
                  onPress={() => void handleSignOut()}
                  className="min-h-[52px] items-center justify-center rounded-xl"
                  style={{ backgroundColor: theme.primary, opacity: isSigningOut ? 0.72 : 1 }}>
                  <ThemedText className="text-base font-bold" style={{ color: theme.primaryForeground }}>
                    {isSigningOut ? 'Signing out...' : 'Sign out'}
                  </ThemedText>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}
