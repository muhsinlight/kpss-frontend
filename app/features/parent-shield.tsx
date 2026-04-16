import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { RedesignColors } from '../../constants/theme';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function ParentShield() {
  const { token } = useAuth();
  const router = useRouter();
  const [children, setChildren] = useState<any[]>([]);
  const [childCode, setChildCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const response = await fetch(`${API_URL}/parent/my-children`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.status === 'success') {
        setChildren(result.data);
      }
    } catch (error) {
      console.error('Fetch children error', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkChild = async () => {
    if (!childCode) return;
    setLinking(true);
    try {
      const response = await fetch(`${API_URL}/parent/link-child`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ childCode })
      });
      const result = await response.json();
      if (response.ok && result.status === 'success') {
        Alert.alert('Başarılı', 'Öğrenci başarıyla bağlandı.');
        setChildCode('');
        fetchChildren();
      } else {
        Alert.alert('Hata', result.message || 'Öğrenci bağlanamadı.');
      }
    } catch (error) {
      Alert.alert('Hata', 'İşlem sırasında bir hata oluştu.');
    } finally {
      setLinking(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={RedesignColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Veli Paneli</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Öğrenci Ekle</Text>
          <Text style={styles.cardDesc}>Öğrencinin profilinde bulunan takip kodunu girerek bağlayabilirsiniz.</Text>
          
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Takip Kodu (örn: X7Y2Z9)"
              placeholderTextColor="#aaa"
              value={childCode}
              onChangeText={setChildCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity 
              style={[styles.addBtn, !childCode && { opacity: 0.5 }]} 
              onPress={handleLinkChild}
              disabled={linking || !childCode}
            >
              {linking ? <ActivityIndicator color="#000" /> : <Ionicons name="add" size={24} color="#000" />}
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Bağlı Öğrenciler ({children.length})</Text>

        {loading ? (
          <ActivityIndicator size="large" color={RedesignColors.accent} style={{ marginTop: 40 }} />
        ) : children.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="rgba(255,255,255,0.1)" />
            <Text style={styles.emptyText}>Henüz bağlı bir öğrenci yok.</Text>
          </View>
        ) : (
          children.map((child) => (
            <View key={child.id} style={styles.childCard}>
              <View style={styles.childHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{child.username[0].toUpperCase()}</Text>
                </View>
                <View style={styles.childInfo}>
                  <Text style={styles.childName}>{child.username}</Text>
                  <Text style={styles.childLevel}>Seviye {child.level} • {child.xp} XP</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: child.isUsingApp ? 'rgba(78, 205, 196, 0.2)' : 'rgba(255,255,255,0.05)' }]}>
                  <View style={[styles.statusDot, { backgroundColor: child.isUsingApp ? '#4ECDC4' : '#666' }]} />
                  <Text style={[styles.statusText, { color: child.isUsingApp ? '#4ECDC4' : '#aaa' }]}>
                    {child.isUsingApp ? 'Aktif' : 'Pasif'}
                  </Text>
                </View>
              </View>

              <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{Math.floor(child.studyTimeTodaySeconds / 60)} dk</Text>
                  <Text style={styles.statLabel}>Bugünkü Çalışma</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{child.isUsingApp ? 'Şu an çalışıyor' : 'Mola veriyor'}</Text>
                  <Text style={styles.statLabel}>Durum</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: RedesignColors.bgBase },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 20 
  },
  backBtn: { padding: 8, backgroundColor: RedesignColors.bgSurface, borderRadius: 12 },
  title: { fontSize: 20, fontWeight: '900', color: RedesignColors.textPrimary },
  scrollContent: { padding: 20 },
  card: { 
    backgroundColor: RedesignColors.bgSurface, 
    padding: 20, 
    borderRadius: 24, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 30
  },
  cardTitle: { fontSize: 18, fontWeight: '800', color: RedesignColors.textPrimary, marginBottom: 8 },
  cardDesc: { fontSize: 13, color: RedesignColors.textSecondary, marginBottom: 20, lineHeight: 18 },
  inputRow: { flexDirection: 'row', gap: 12 },
  input: { 
    flex: 1, 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 12, 
    padding: 14, 
    color: '#fff',
    fontWeight: '600'
  },
  addBtn: { 
    backgroundColor: RedesignColors.accent, 
    borderRadius: 12, 
    width: 50, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: RedesignColors.textPrimary, marginBottom: 15, marginLeft: 5 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: RedesignColors.textMuted, marginTop: 15, fontSize: 15 },
  childCard: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  childHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: RedesignColors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: RedesignColors.accent, fontWeight: '900', fontSize: 18 },
  childInfo: { flex: 1, marginLeft: 12 },
  childName: { fontSize: 16, fontWeight: '800', color: '#fff' },
  childLevel: { fontSize: 12, color: RedesignColors.textSecondary, marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: '800' },
  statsContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 12 },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 14, fontWeight: '800', color: '#fff', marginBottom: 2 },
  statLabel: { fontSize: 10, color: RedesignColors.textMuted, fontWeight: '600' },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.1)', height: '100%' }
});
