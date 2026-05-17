
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { authStyles } from '../../styles/auth.styles';
const API_URL = process.env.EXPO_PUBLIC_API_URL;
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { loginSchema } from '../../utils/validation';

export default function Login() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    }
  });

  const onLogin = async (data: any) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      let result: any;
      try {
        result = await response.json();
      } catch {
        throw new Error('Sunucudan geçersiz yanıt alındı.');
      }

      if (!response.ok || result.status === 'error') {
        throw new Error(result.message || 'Kullanıcı adı veya şifre hatalı.');
      }

      const tokenValue = result.data?.access_token;
      const refreshTokenValue = result.data?.refresh_token;
      const userData = result.data?.user;

      if (!tokenValue || !userData) {
        throw new Error('Giriş bilgileri eksik döndü. Lütfen tekrar deneyin.');
      }

      await signIn(tokenValue, refreshTokenValue, userData);
    } catch (err: any) {
      Alert.alert('Giriş Hatası', err.message || 'Bir hata oluştu.');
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
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                placeholder="Kullanıcı Adı"
                placeholderTextColor="#aaa"
                style={[authStyles.input, errors.username && { borderColor: '#FF6B6B', borderWidth: 1 }]}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                autoCapitalize="none"
              />
            )}
          />
        </View>
        {errors.username && <Text style={{ color: '#FF6B6B', fontSize: 12, marginBottom: 10, marginLeft: 5 }}>{errors.username.message}</Text>}

        <View style={authStyles.inputContainer}>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                placeholder="Şifre"
                placeholderTextColor="#aaa"
                style={[authStyles.input, errors.password && { borderColor: '#FF6B6B', borderWidth: 1 }]}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                secureTextEntry
              />
            )}
          />
        </View>
        {errors.password && <Text style={{ color: '#FF6B6B', fontSize: 12, marginBottom: 10, marginLeft: 5 }}>{errors.password.message}</Text>}

        <TouchableOpacity style={authStyles.button} onPress={handleSubmit(onLogin)} disabled={loading}>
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
