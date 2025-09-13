import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../hooks/firebase.config';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Handle Firebase login
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Mohon isi email dan password');
      return;
    }

    setLoading(true);
    console.log('🔄 Attempting Firebase login with:', email.trim());
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      console.log('✅ Login successful:', userCredential.user.email);
      console.log('✅ User UID:', userCredential.user.uid);
      
      // Navigate to tabs after successful authentication
      console.log('🚀 Navigating to tabs...');
      router.replace('/(tabs)' as any);
      
    } catch (error: any) {
      console.error('❌ Login error:', error);
      let errorMessage = 'Terjadi kesalahan saat login';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Email tidak terdaftar. Silakan daftar terlebih dahulu.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Password salah';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Format email tidak valid';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Email atau password salah. Pastikan Anda sudah mendaftar terlebih dahulu.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Terlalu banyak percobaan login. Coba lagi nanti.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Koneksi internet bermasalah. Periksa koneksi Anda.';
      }
      
      Alert.alert('Login Gagal', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo / Title */}
        <Text style={styles.logo}>ABDULLAH.STREAM</Text>

        {/* Email Input */}
        <TextInput
          style={styles.input}
          placeholder="Email atau nomor telepon"
          placeholderTextColor="#888"
          value={email}
          onChangeText={(text) => {
            // Clean up double @ symbols and other invalid characters
            const cleanedText = text.replace(/@@+/g, '@').replace(/\s/g, '');
            setEmail(cleanedText);
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />

        {/* Password Input */}
        <TextInput
          style={styles.input}
          placeholder="Kata Sandi"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        {/* Login Button */}
        <TouchableOpacity
          style={[
            styles.loginButton,
            (!email.trim() || !password.trim() || loading) && styles.loginButtonDisabled
          ]}
          onPress={handleLogin}
          disabled={!email.trim() || !password.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Masuk</Text>
          )}
        </TouchableOpacity>

        {/* Forgot Password */}
        <TouchableOpacity style={styles.forgotPassword}>
          <Text style={styles.forgotPasswordText}>Lupa kata sandi?</Text>
        </TouchableOpacity>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>
            Baru di abdullah.tv?{' '}
            <Text
              style={styles.registerLink}
              onPress={() => router.push('/register')}
            >
              Daftar sekarang
            </Text>
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logo: {
    color: '#DC2626',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 48,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#262626',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingVertical: 14,
    marginBottom: 16,
    marginTop: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#4B5563',
  },
  loginButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  forgotPassword: {
    alignItems: 'center',
    marginBottom: 32,
  },
  forgotPasswordText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  registerContainer: {
    alignItems: 'center',
  },
  registerText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  registerLink: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
