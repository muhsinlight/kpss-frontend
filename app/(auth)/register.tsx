import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { authStyles } from '../../styles/auth.styles';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import { registerSchema } from '../../utils/validation';

export default function Register() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      username: '',
      password: '',
      role: 'MEMBER' as 'MEMBER' | 'PARENT',
      childCode: '',
    }
  });

  const selectedRole = watch('role');

  const onRegister = async (data: any) => {
    setLoading(true);
    try {
      // 1. Kayıt ol
      const regResponse = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      let regResult: any;
      try { regResult = await regResponse.json(); } catch { throw new Error('Sunucudan geçersiz yanıt alındı.'); }
      if (!regResponse.ok || regResult.status === 'error') {
        throw new Error(regResult.message || 'Kayıt olunamadı.');
      }

      // 2. Aynı bilgilerle otomatik login yap
      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: data.username, password: data.password }),
      });

      let loginResult: any;
      try { loginResult = await loginResponse.json(); } catch { throw new Error('Giriş yapılamadı.'); }

      const tokenValue = loginResult.data?.access_token;
      const refreshTokenValue = loginResult.data?.refresh_token;
      const userData = loginResult.data?.user;

      if (tokenValue && userData) {
        await signIn(tokenValue, refreshTokenValue, userData);
      } else {
        // Fallback: login başarısız olursa login sayfasına yönlendir
        Alert.alert('Başarılı', 'Kayıt oluşturuldu. Giriş yapabilirsiniz.', [
          { text: 'Tamam', onPress: () => router.replace('/(auth)/login') }
        ]);
      }
    } catch (error: any) {
      Alert.alert('Kayıt Hatası', error.message || 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={authStyles.container}>
      <View style={authStyles.card}>
        <Text style={authStyles.title}>Hesap Oluştur</Text>
        <Text style={authStyles.subtitle}>Uygulamaya erişmek için kayıt olun.</Text>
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

        <Text style={{ color: '#fff', marginBottom: 10, fontWeight: '700' }}>Hesap Türü:</Text>
        <Controller
          control={control}
          name="role"
          render={({ field: { onChange, value } }) => (
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
              <TouchableOpacity 
                style={{ 
                  flex: 1, 
                  padding: 12, 
                  borderRadius: 10, 
                  backgroundColor: value === 'MEMBER' ? '#FF8C42' : 'rgba(255,255,255,0.1)',
                  alignItems: 'center'
                }} 
                onPress={() => onChange('MEMBER')}
              >
                <Text style={{ color: value === 'MEMBER' ? '#000' : '#fff', fontWeight: '800' }}>Öğrenci</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={{ 
                  flex: 1, 
                  padding: 12, 
                  borderRadius: 10, 
                  backgroundColor: value === 'PARENT' ? '#FF8C42' : 'rgba(255,255,255,0.1)',
                  alignItems: 'center'
                }} 
                onPress={() => onChange('PARENT')}
              >
                <Text style={{ color: value === 'PARENT' ? '#000' : '#fff', fontWeight: '800' }}>Ebeveyn</Text>
              </TouchableOpacity>
            </View>
          )}
        />
        {errors.role && <Text style={{ color: '#FF6B6B', fontSize: 12, marginBottom: 10, marginLeft: 5 }}>{errors.role.message}</Text>}

        {selectedRole === 'PARENT' && (
          <>
            <View style={authStyles.inputContainer}>
              <Controller
                control={control}
                name="childCode"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    placeholder="Öğrenci Takip Kodu"
                    placeholderTextColor="#aaa"
                    style={[authStyles.input, errors.childCode && { borderColor: '#FF6B6B', borderWidth: 1 }]}
                    onBlur={onBlur}
                    onChangeText={(val) => onChange(val.toUpperCase())}
                    value={value}
                    autoCapitalize="characters"
                  />
                )}
              />
            </View>
            {errors.childCode && <Text style={{ color: '#FF6B6B', fontSize: 12, marginBottom: 10, marginLeft: 5 }}>{errors.childCode.message}</Text>}
          </>
        )}

        <TouchableOpacity style={authStyles.button} onPress={handleSubmit(onRegister)} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={authStyles.buttonText}>Kayıt Ol</Text>
          )}
        </TouchableOpacity>
        <View style={authStyles.footer}>
          <Text style={authStyles.footerText}>Zaten hesabınız var mı?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={authStyles.link}>Giriş Yap</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
