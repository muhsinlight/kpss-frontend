
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { authStyles } from '../../styles/auth.styles';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok || result.status === 'error') {
        throw new Error(result.message || 'Giriş yapılamadı.');
      }

      // Backend returns { status: 'success', data: { access_token: '...' } }
      // We'll pass the token and use the username as part of user object if user data is not provided
      await signIn(result.data.access_token, { username, id: 'unknown' } as any);
    } catch (error: any) {
      Alert.alert('Giriş Hatası', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={authStyles.container}>
      <View style={authStyles.card}>
        <Text style={authStyles.title}>Hoşgeldiniz</Text>
        <Text style={authStyles.subtitle}>Giriş yapmak için bilgilerinizi giriniz.</Text>

        <View style={authStyles.inputContainer}>
          <TextInput
            placeholder="Kullanıcı Adı"
            placeholderTextColor="#aaa"
            style={authStyles.input}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </View>

        <View style={authStyles.inputContainer}>
          <TextInput
            placeholder="Şifre"
            placeholderTextColor="#aaa"
            style={authStyles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={authStyles.button} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={authStyles.buttonText}>Giriş Yap</Text>
          )}
        </TouchableOpacity>

        <View style={authStyles.footer}>
          <Text style={authStyles.footerText}>Hesabınız yok mu?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={authStyles.link}>Kayıt Ol</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

