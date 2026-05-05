import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { authStyles } from '../../styles/auth.styles';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { registerSchema } from '../../utils/validation';

export default function Register() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<{
    username: string;
    password: string;
    role: 'MEMBER' | 'PARENT';
  }>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      username: '',
      password: '',
      role: 'MEMBER',
    }
  });

  const onRegister = async (data: any) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok || result.status === 'error') {
        throw new Error(result.message || 'Kayıt olunamadı.');
      }
      if (Platform.OS === 'web') {
        window.alert('Kayıt başarıyla oluşturuldu. Giriş yapabilirsiniz.');
        router.push('/(auth)/login');
      } else {
        Alert.alert('Başarılı', 'Kayıt başarıyla oluşturuldu. Giriş yapabilirsiniz.', [
          { text: 'Tamam', onPress: () => router.push('/(auth)/login') }
        ]);
      }
    } catch (error: any) {
      Alert.alert('Kayıt Hatası', error.message);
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
