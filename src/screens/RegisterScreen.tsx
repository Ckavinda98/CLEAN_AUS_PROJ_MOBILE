import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Modal,
  Pressable,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { SKIP_REGISTER_API } from '../config';
import type { BranchAddressInput } from '../api/auth';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLORS = {
  primary: '#2B6AFF',
  white: '#FFFFFF',
  border: '#E0E0E0',
  underline: '#E0E0E0',
  text: '#1A1A1A',
  textMuted: '#666666',
  blobLight: 'rgba(255,255,255,0.22)',
};

const AU_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'] as const;

const emptyBranch = (): BranchAddressInput => ({
  addressLine1: '',
  addressLine2: '',
  suburb: '',
  state: 'NSW',
  postcode: '',
});

/** Predefined legal agreement text (replace with real legal document as needed). */
const AGREEMENT_LEGAL_TEXT = `
This Registration Agreement ("Agreement") is entered into between you ("Client") and the Service Provider.

By registering, you confirm that:
• You are registering a business with one or more branch locations.
• Each branch address provided is unique and accurate.
• You agree to the terms of service and pricing based on your registered branches.
• Pricing will be calculated per your branch count and you may select a subscription package in the next step.

You acknowledge that the following branch locations will be registered under your account:
`;

function formatBranchAddress(b: BranchAddressInput, index: number): string {
  const parts = [b.addressLine1.trim(), b.addressLine2?.trim(), b.suburb.trim(), b.state, b.postcode.trim()].filter(Boolean);
  return `${index + 1}. ${parts.join(', ')}`;
}

function getAddressKey(b: BranchAddressInput): string {
  return [b.addressLine1.trim(), b.suburb.trim(), b.state, b.postcode.trim()].map((s) => s.toLowerCase()).join('|');
}

export default function RegisterScreen({ onSuccess, onGoLogin }: { onSuccess: () => void; onGoLogin?: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [branches, setBranches] = useState<BranchAddressInput[]>([emptyBranch()]);
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { register, setDemoAuthForPackageSelection } = useAuth();
  const navigation = useNavigation();

  function handleBack() {
    if (navigation.canGoBack()) navigation.goBack();
  }

  function updateBranch(index: number, field: keyof BranchAddressInput, value: string) {
    setBranches((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  function addBranch() {
    setBranches((prev) => [...prev, emptyBranch()]);
  }

  function removeBranch(index: number) {
    if (branches.length <= 1) return;
    setBranches((prev) => prev.filter((_, i) => i !== index));
  }

  function getTrimmedBranches(): BranchAddressInput[] {
    return branches
      .map((b) => ({
        ...b,
        addressLine2: b.addressLine2?.trim() || undefined,
      }))
      .filter((b) => b.addressLine1.trim() || b.suburb.trim() || b.postcode.trim());
  }

  function validateAndOpenAgreement() {
    const trimmed = getTrimmedBranches();
    const missing: string[] = [];
    if (!email.trim()) missing.push('Email');
    if (!password.trim()) missing.push('Password');
    if (!businessName.trim()) missing.push('Business name');
    if (!contactName.trim()) missing.push('Contact name');
    if (trimmed.length === 0) missing.push('At least one branch address (Address Line 1, Suburb, or Postcode)');

    if (missing.length > 0) {
      Alert.alert(
        'Complete required fields',
        'Please fill in:\n\n' + missing.join('\n') + '\n\nThen tap Sign up again to see the agreement.',
        [{ text: 'OK' }]
      );
      return;
    }

    const keys = trimmed.map(getAddressKey);
    const uniqueKeys = new Set(keys);
    if (keys.length !== uniqueKeys.size) {
      Alert.alert('Invalid addresses', 'Each branch must have a unique address (different Address Line 1, Suburb, State or Postcode).');
      return;
    }

    setAgreedToTerms(false);
    setShowAgreementModal(true);
  }

  function handleSubmitRegistrationPress() {
    if (!agreedToTerms) return;
    setShowAgreementModal(false);
    doSubmit();
  }

  async function doSubmit() {
    const trimmedBranches = getTrimmedBranches();
    setLoading(true);
    try {
      if (SKIP_REGISTER_API) {
        // Backend not set up yet: skip API and go straight to Package Selection (demo)
        setDemoAuthForPackageSelection();
        onSuccess();
      } else {
        await register({
          email,
          password,
          businessName,
          contactName,
          phone: phone.trim() || undefined,
          branches: trimmedBranches.length > 0 ? trimmedBranches : undefined,
        });
        onSuccess();
      }
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.blob1} />
        <View style={styles.blob2} />
        <View style={styles.blob3} />
        <TouchableOpacity style={styles.backBtn} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Account</Text>
      </View>

      <View style={styles.waveWrap}>
        <Svg width={SCREEN_WIDTH} height={32} viewBox="0 0 100 24" preserveAspectRatio="none" style={styles.waveSvg}>
          <Path d="M 0,24 L 0,0 Q 50,14 100,0 L 100,24 Z" fill={COLORS.white} />
        </Svg>
      </View>

      <KeyboardAvoidingView
        style={styles.contentWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.contentScrollInner}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Account fields */}
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.inputField}
                placeholder="Password"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!passwordVisible}
                autoComplete="new-password"
              />
              <TouchableOpacity
                onPress={() => setPasswordVisible((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="business-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.input}
                placeholder="Business name"
                placeholderTextColor={COLORS.textMuted}
                value={businessName}
                onChangeText={setBusinessName}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.input}
                placeholder="Contact name"
                placeholderTextColor={COLORS.textMuted}
                value={contactName}
                onChangeText={setContactName}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.input}
                placeholder="Phone (optional)"
                placeholderTextColor={COLORS.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Branch locations */}
            <Text style={styles.sectionTitle}>Branch locations</Text>
            <Text style={styles.sectionSubtitle}>Add one or more branch addresses (Australian format)</Text>

            {branches.map((branch, index) => (
              <View key={index} style={styles.branchCard}>
                <View style={styles.branchCardHeader}>
                  <Text style={styles.branchCardTitle}>Location {index + 1}</Text>
                  {branches.length > 1 && (
                    <TouchableOpacity onPress={() => removeBranch(index)} style={styles.removeBranchBtn} hitSlop={8}>
                      <Ionicons name="trash-outline" size={20} color="#c00" />
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.inputWrap}>
                  <Ionicons name="location-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
                  <TextInput
                    style={styles.input}
                    placeholder="Address Line 1 (e.g. 12/45 Kangaroo Ave)"
                    placeholderTextColor={COLORS.textMuted}
                    value={branch.addressLine1}
                    onChangeText={(v) => updateBranch(index, 'addressLine1', v)}
                    autoCapitalize="sentences"
                  />
                </View>
                <View style={styles.inputWrap}>
                  <Ionicons name="business-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
                  <TextInput
                    style={styles.input}
                    placeholder="Address Line 2 (Level, Building — optional)"
                    placeholderTextColor={COLORS.textMuted}
                    value={branch.addressLine2 || ''}
                    onChangeText={(v) => updateBranch(index, 'addressLine2', v)}
                  />
                </View>
                <View style={styles.inputWrap}>
                  <Ionicons name="location-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
                  <TextInput
                    style={styles.input}
                    placeholder="Suburb"
                    placeholderTextColor={COLORS.textMuted}
                    value={branch.suburb}
                    onChangeText={(v) => updateBranch(index, 'suburb', v)}
                  />
                </View>
                <Text style={styles.fieldLabel}>State</Text>
                <View style={styles.stateChipRow}>
                  {AU_STATES.map((s) => (
                    <TouchableOpacity
                      key={s}
                      style={[styles.stateChip, branch.state === s && styles.stateChipSelected]}
                      onPress={() => updateBranch(index, 'state', s)}
                    >
                      <Text style={[styles.stateChipText, branch.state === s && styles.stateChipTextSelected]}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.inputWrap}>
                  <Ionicons name="keypad-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
                  <TextInput
                    style={styles.input}
                    placeholder="Postcode (4 digits)"
                    placeholderTextColor={COLORS.textMuted}
                    value={branch.postcode}
                    onChangeText={(v) => updateBranch(index, 'postcode', v.replace(/\D/g, '').slice(0, 4))}
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.addBranchBtn} onPress={addBranch}>
              <Ionicons name="add-circle-outline" size={22} color={COLORS.primary} />
              <Text style={styles.addBranchText}>Add another location</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonPrimary} onPress={validateAndOpenAgreement} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.buttonPrimaryText}>Sign up</Text>
              )}
            </TouchableOpacity>

            {/* Agreement modal: I agree + Submit registration → closes modal, submits, then app routes to Package Selection */}
            <Modal
              visible={showAgreementModal}
              animationType="slide"
              transparent
              onRequestClose={() => setShowAgreementModal(false)}
            >
              <Pressable style={styles.modalOverlay} onPress={() => setShowAgreementModal(false)}>
                <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                  <Text style={styles.modalTitle}>Registration Agreement</Text>
                  <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalScrollInner}>
                    <Text style={styles.agreementBody}>{AGREEMENT_LEGAL_TEXT}</Text>
                    <Text style={styles.branchListTitle}>Registered branches:</Text>
                    {getTrimmedBranches().map((b, i) => (
                      <Text key={i} style={styles.branchListItem}>
                        {formatBranchAddress(b, i)}
                      </Text>
                    ))}
                  </ScrollView>
                  <TouchableOpacity
                    style={[styles.checkboxRow, agreedToTerms && styles.checkboxRowChecked]}
                    onPress={() => setAgreedToTerms((v) => !v)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={agreedToTerms ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={agreedToTerms ? COLORS.primary : COLORS.textMuted}
                    />
                    <Text style={styles.checkboxLabel}>I agree to the terms and conditions</Text>
                  </TouchableOpacity>
                  <View style={styles.modalButtons}>
                    <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowAgreementModal(false)}>
                      <Text style={styles.modalCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalSubmitBtn, !agreedToTerms && styles.modalSubmitBtnDisabled]}
                      onPress={handleSubmitRegistrationPress}
                      disabled={!agreedToTerms}
                    >
                      <Text style={styles.modalSubmitText}>Submit registration</Text>
                    </TouchableOpacity>
                  </View>
                </Pressable>
              </Pressable>
            </Modal>

            <View style={styles.orWrap}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.orLine} />
            </View>

            {onGoLogin && (
              <TouchableOpacity style={styles.buttonSecondary} onPress={onGoLogin}>
                <Text style={styles.buttonSecondaryText}>Log in</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.primary },
  header: {
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 32,
    minHeight: 160,
    justifyContent: 'flex-end',
  },
  blob1: {
    position: 'absolute',
    top: 40,
    right: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.blobLight,
  },
  blob2: {
    position: 'absolute',
    bottom: 20,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.blobLight,
  },
  blob3: {
    position: 'absolute',
    top: 90,
    right: 50,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.blobLight,
  },
  backBtn: { position: 'absolute', top: 56, left: 20, zIndex: 2 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.white, textAlign: 'center' },
  waveWrap: { backgroundColor: COLORS.primary },
  waveSvg: { backgroundColor: 'transparent' },
  contentWrap: { flex: 1, backgroundColor: 'transparent' },
  contentScroll: { flex: 1, backgroundColor: COLORS.white, overflow: 'hidden' },
  contentScrollInner: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 },
  content: { maxWidth: 400, width: '100%', alignSelf: 'center' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.underline,
    paddingHorizontal: 4,
    marginBottom: 16,
    minHeight: 48,
  },
  inputIconLeft: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: COLORS.text, paddingVertical: 12 },
  inputField: { flex: 1, fontSize: 16, color: COLORS.text, paddingVertical: 12 },
  eyeBtn: { padding: 4, marginLeft: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: COLORS.text, marginTop: 8, marginBottom: 4 },
  sectionSubtitle: { fontSize: 13, color: COLORS.textMuted, marginBottom: 16 },
  branchCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  branchCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  branchCardTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  removeBranchBtn: { padding: 4 },
  fieldLabel: { fontSize: 14, color: COLORS.textMuted, marginBottom: 8 },
  stateChipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16, gap: 8 },
  stateChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stateChipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stateChipText: { fontSize: 14, color: COLORS.text },
  stateChipTextSelected: { color: COLORS.white },
  addBranchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 24,
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 6,
  },
  addBranchText: { fontSize: 15, color: COLORS.primary, fontWeight: '500' },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonPrimaryText: { color: COLORS.white, fontSize: 16, fontWeight: '600' },
  orWrap: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  orLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  orText: { marginHorizontal: 16, fontSize: 14, color: COLORS.textMuted },
  buttonSecondary: {
    backgroundColor: COLORS.white,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonSecondaryText: { color: COLORS.primary, fontSize: 16, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    maxWidth: 440,
    width: '100%',
    maxHeight: '85%',
    padding: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 16, textAlign: 'center' },
  modalScroll: { maxHeight: 280, marginBottom: 16 },
  modalScrollInner: { paddingBottom: 8 },
  agreementBody: { fontSize: 14, color: COLORS.text, lineHeight: 22, marginBottom: 12 },
  branchListTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginTop: 8, marginBottom: 6 },
  branchListItem: { fontSize: 13, color: COLORS.textMuted, marginBottom: 4, paddingLeft: 4 },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 10,
  },
  checkboxRowChecked: {},
  checkboxLabel: { fontSize: 15, color: COLORS.text, flex: 1 },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalCancelText: { color: COLORS.textMuted, fontSize: 16 },
  modalSubmitBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  modalSubmitBtnDisabled: { backgroundColor: COLORS.textMuted, opacity: 0.7 },
  modalSubmitText: { color: COLORS.white, fontSize: 16, fontWeight: '600' },
});
