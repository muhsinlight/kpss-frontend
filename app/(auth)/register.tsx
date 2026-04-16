import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { authStyles } from '../../styles/auth.styles';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'MEMBER' | 'PARENT'>('MEMBER');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!username || !password) {
      Alert.alert('Hata', 'Lütfen tüm kullanıcı adı ve şifre alanlarını doldurun.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password, role }),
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

        <Text style={{ color: '#fff', marginBottom: 10, fontWeight: '700' }}>Hesap Türü:</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <TouchableOpacity 
            style={{ 
              flex: 1, 
              padding: 12, 
              borderRadius: 10, 
              backgroundColor: role === 'MEMBER' ? '#FF8C42' : 'rgba(255,255,255,0.1)',
              alignItems: 'center'
            }} 
            onPress={() => setRole('MEMBER')}
          >
            <Text style={{ color: role === 'MEMBER' ? '#000' : '#fff', fontWeight: '800' }}>Öğrenci</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={{ 
              flex: 1, 
              padding: 12, 
              borderRadius: 10, 
              backgroundColor: role === 'PARENT' ? '#FF8C42' : 'rgba(255,255,255,0.1)',
              alignItems: 'center'
            }} 
            onPress={() => setRole('PARENT')}
          >
            <Text style={{ color: role === 'PARENT' ? '#000' : '#fff', fontWeight: '800' }}>Ebeveyn</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={authStyles.button} onPress={handleRegister} disabled={loading}>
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
