import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

const API = process.env.EXPO_PUBLIC_API_URL;

export default function ParentDashboard() {
  const { token, user } = useAuth();
  const router = useRouter();
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const response = await fetch(`${API}/parent/my-children`, {
        headers: { 'Authorization': `Bearer ${token}` }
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={RedesignColors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Veli Paneli</Text>
        <Text style={styles.subGreeting}>Hoş geldin, {user?.username} 👋</Text>
      </View>

      <View style={styles.statsOverview}>
        <View style={styles.mainStatCard}>
          <Text style={styles.statTitle}>Bağlı Öğrenci</Text>
          <Text style={styles.statValue}>{children.length}</Text>
        </View>
        <TouchableOpacity 
          style={styles.addBtn}
          onPress={() => router.push('/features/parent-shield')}
        >
          <Ionicons name="person-add" size={24} color="#000" />
          <Text style={styles.addBtnText}>Ekle</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Öğrenci Durumları</Text>

      {children.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="people-outline" size={48} color={RedesignColors.textMuted} />
          <Text style={styles.emptyText}>Henüz bir öğrenci bağlamadınız.</Text>
          <TouchableOpacity 
            style={styles.linkBtn}
            onPress={() => router.push('/features/parent-shield')}
          >
            <Text style={styles.linkBtnText}>Öğrenci Bağla</Text>
          </TouchableOpacity>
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
                <Text style={styles.childLevel}>Seviye {child.level}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: child.isUsingApp ? 'rgba(78, 205, 196, 0.1)' : 'rgba(255,255,255,0.05)' }]}>
                <Text style={[styles.statusText, { color: child.isUsingApp ? '#4ECDC4' : '#aaa' }]}>
                  {child.isUsingApp ? 'Şu an çalışıyor' : 'Pasif'}
                </Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Ionicons name="time-outline" size={20} color={RedesignColors.teal} />
                <Text style={styles.statVal}>{Math.floor(child.studyTimeTodaySeconds / 60)} dk</Text>
                <Text style={styles.statLabel}>Bugün Çalıştı</Text>
              </View>
              <View style={styles.statBox}>
                <Ionicons name="checkmark-done-circle-outline" size={20} color={RedesignColors.accent} />
                <Text style={styles.statVal}>{child.examCountToday || 0}</Text>
                <Text style={styles.statLabel}>Sınav Çözdü</Text>
              </View>
            </View>
          </View>
        ))
      )}

      <TouchableOpacity 
        style={styles.fullReportBtn}
        onPress={() => router.push('/features/parent-shield')}
      >
        <Text style={styles.fullReportText}>Detaylı Raporları Gör</Text>
        <Ionicons name="arrow-forward" size={18} color={RedesignColors.accent} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 25 },
  greeting: { fontSize: 28, fontWeight: '900', color: '#fff' },
  subGreeting: { fontSize: 16, color: RedesignColors.textSecondary, marginTop: 4 },
  statsOverview: { flexDirection: 'row', gap: 15, marginBottom: 30 },
  mainStatCard: { 
    flex: 1, 
    backgroundColor: RedesignColors.bgSurface, 
    padding: 20, 
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  statTitle: { color: RedesignColors.textSecondary, fontSize: 13, fontWeight: '600' },
  statValue: { color: '#fff', fontSize: 32, fontWeight: '900', marginTop: 5 },
  addBtn: { 
    backgroundColor: RedesignColors.accent, 
    paddingHorizontal: 20, 
    borderRadius: 24, 
    alignItems: 'center', 
    justifyContent: 'center',
    gap: 5
  },
  addBtnText: { fontWeight: '800', fontSize: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 15 },
  childCard: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  childHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: RedesignColors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: RedesignColors.accent, fontWeight: '900', fontSize: 20 },
  childInfo: { flex: 1, marginLeft: 15 },
  childName: { fontSize: 18, fontWeight: '800', color: '#fff' },
  childLevel: { fontSize: 13, color: RedesignColors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', gap: 12 },
  statBox: { 
    flex: 1, 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    padding: 15, 
    borderRadius: 20,
    alignItems: 'center'
  },
  statVal: { color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 8 },
  statLabel: { color: RedesignColors.textMuted, fontSize: 11, marginTop: 2 },
  emptyCard: { 
    backgroundColor: RedesignColors.bgSurface, 
    borderRadius: 24, 
    padding: 40, 
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.1)'
  },
  emptyText: { color: RedesignColors.textMuted, marginTop: 15, textAlign: 'center' },
  linkBtn: { marginTop: 20, backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  linkBtnText: { color: RedesignColors.accent, fontWeight: '700' },
  fullReportBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 8, 
    marginTop: 20, 
    padding: 15 
  },
  fullReportText: { color: RedesignColors.accent, fontWeight: '700' }
});
