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
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLORS = {
  primary: '#2B6AFF',
  primaryDark: '#2255CC',
  white: '#FFFFFF',
  border: '#E0E0E0',
  underline: '#E0E0E0',
  text: '#1A1A1A',
  textMuted: '#666666',
  blobLight: 'rgba(255,255,255,0.22)',
};

export default function LoginScreen({
  onSuccess,
  onGoRegister,
  onGoBack,
}: {
  onSuccess: () => void;
  onGoRegister?: () => void;
  onGoBack?: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { login } = useAuth();
  const navigation = useNavigation();

  const isEmailValid = email.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  function handleBack() {
    if (onGoBack) onGoBack();
    else if (navigation.canGoBack()) navigation.goBack();
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      await login(email, password);
      onSuccess();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  function handleForgotPassword() {
    Alert.alert('Forgot password?', 'Password reset can be added here.');
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {/* Blue header with lighter blob shapes */}
      <View style={styles.header}>
        <View style={styles.blob1} />
        <View style={styles.blob2} />
        <View style={styles.blob3} />
        <TouchableOpacity style={styles.backBtn} onPress={handleBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Welcome Back</Text>
      </View>

      {/* Smooth white wave between blue and white content */}
      <View style={styles.waveWrap}>
        <Svg width={SCREEN_WIDTH} height={32} viewBox="0 0 100 24" preserveAspectRatio="none" style={styles.waveSvg}>
          <Path
            d="M 0,24 L 0,0 Q 50,14 100,0 L 100,24 Z"
            fill={COLORS.white}
          />
        </Svg>
      </View>

      {/* White content */}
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
            {/* Email input */}
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.input}
                placeholder="water@gmail.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              {isEmailValid && (
                <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} style={styles.inputIconRight} />
              )}
            </View>

            {/* Password input */}
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={styles.inputField}
                placeholder="Password"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!passwordVisible}
                autoComplete="password"
              />
              <TouchableOpacity
                onPress={() => setPasswordVisible((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotWrap}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonPrimary} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.buttonPrimaryText}>Log in</Text>
              )}
            </TouchableOpacity>

            <View style={styles.orWrap}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.orLine} />
            </View>

            {onGoRegister && (
              <TouchableOpacity style={styles.buttonSecondary} onPress={onGoRegister}>
                <Text style={styles.buttonSecondaryText}>Sign up</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  header: {
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 32,
    minHeight: 180,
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
  backBtn: {
    position: 'absolute',
    top: 56,
    left: 20,
    zIndex: 2,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  contentWrap: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  contentScroll: {
    flex: 1,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  waveWrap: {
    backgroundColor: COLORS.primary,
  },
  waveSvg: {
    backgroundColor: 'transparent',
  },
  contentScrollInner: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
  content: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.underline,
    paddingHorizontal: 4,
    marginBottom: 20,
    minHeight: 48,
  },
  inputIconLeft: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    paddingVertical: 14,
  },
  inputField: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    paddingVertical: 14,
  },
  inputIconRight: {
    marginLeft: 8,
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 4,
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonPrimaryText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  orWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  orText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: COLORS.textMuted,
  },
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
  buttonSecondaryText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
