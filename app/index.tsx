import React, { useState, JSX } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  Pressable,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import AppleIcon from '../components/AppleIcon';
import GoogleIcon from '../components/GoogleIcon';
import {
  signInWithEmail,
  signUpWithEmail,
  resetPassword
} from '../lib/auth';
  

export default function LoginScreen(): JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Enter email and password.');
      return;
    }

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      if (mode === 'signin') {
        await signInWithEmail(normalizedEmail, password);
      } else {
        await signUpWithEmail(normalizedEmail, password);
      }

      router.replace('/(drawer)/home');
    } catch (error: any) {
      Alert.alert('Auth error', error?.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
  if (!email.trim()) {
    Alert.alert('Enter email', 'Please enter your email first.');
    return;
  }

  try {
    await resetPassword(email.trim());
    Alert.alert('Success', 'Password reset email sent.');
  } catch (error: any) {
    Alert.alert('Error', error?.message || 'Something went wrong.');
  }
};

  // const handleGoogle = async () => {
  //   try {
  //     setLoading(true);
  //     await signInWithGoogle();
  //     router.replace('/home');
  //   } catch (error: any) {
  //     Alert.alert('Google sign-in error', error?.message ?? 'Something went wrong.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const handleApple = async () => {
  //   try {
  //     setLoading(true);
  //     await signInWithApple();
  //     router.replace('/home');
  //   } catch (error: any) {
  //     Alert.alert('Apple sign-in error', error?.message ?? 'Something went wrong.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f6fb" />

      <View style={styles.container}>
        <Image
          source={require('../assets/images/company-logo.jpeg')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputForm}>
              <MaterialCommunityIcons name="email-outline" size={20} color="#555" />
              <TextInput
                placeholder="Enter your Email"
                placeholderTextColor="#9aa0a6"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputForm}>
              <Ionicons name="lock-closed-outline" size={20} color="#555" />
              <TextInput
                placeholder="Enter your Password"
                placeholderTextColor="#9aa0a6"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                style={styles.input}
              />
              <Pressable onPress={() => setShowPassword((prev) => !prev)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#555"
                />
              </Pressable>
              
            </View>
            
          </View>
<Pressable onPress={handleForgotPassword}>
  <Text style={styles.linkText}>Forgot password?</Text>
</Pressable>
          

          <Pressable
            style={[styles.submitButton, loading && styles.disabledButton]}
            onPress={handleEmailAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {mode === 'signin' ? 'Sign In' : 'Sign Up'}
              </Text>
            )}
          </Pressable>

          <Text style={styles.centerText}>
            {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
            <Text
              style={styles.linkText}
              onPress={() => setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'))}
            >
              {mode === 'signin' ? ' Sign Up' : ' Sign In'}
            </Text>
          </Text>

          {/* <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>Or With</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialRow}>
            <Pressable
              style={[styles.socialButton, loading && styles.disabledButton]}
              onPress={handleGoogle}
              disabled={loading}
            >
              <GoogleIcon size={20} />
              <Text style={styles.socialButtonText}>Google</Text>
            </Pressable> */}

            {/* <Pressable
              style={[styles.socialButton, loading && styles.disabledButton]}
              onPress={handleApple}
              disabled={loading}
            >
              <AppleIcon size={20} color="#151717" />
              <Text style={styles.socialButtonText}>Apple</Text>
            </Pressable> */}
          {/* </View> */}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
  },
  logo: {
    width: 220,
    height: 220,
    alignSelf: 'center',
    marginBottom: 10,
  },
  form: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    color: '#151717',
    fontWeight: '600',
    marginBottom: 8,
    fontSize: 14,
  },
  inputForm: {
    borderWidth: 1.5,
    borderColor: '#ecedec',
    borderRadius: 10,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  input: {
    marginLeft: 10,
    flex: 1,
    height: '100%',
    color: '#151717',
    fontSize: 14,
  },
  submitButton: {
    marginTop: 20,
    marginBottom: 10,
    backgroundColor: '#151717',
    borderRadius: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  centerText: {
    textAlign: 'center',
    color: '#000',
    fontSize: 14,
    marginVertical: 6,
  },
  linkText: {
    color: '#2d79f3',
    fontWeight: '500',
    
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e6e8ec',
  },
  dividerText: {
    marginHorizontal: 10,
    color: '#555',
    fontSize: 14,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  socialButton: {
    flex: 1,
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ededef',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#151717',
    marginLeft: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
});