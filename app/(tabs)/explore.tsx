import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    PanResponder,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  const router = useRouter();

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 40 && Math.abs(gestureState.dy) < 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100) { // Swipe Right (Back to Social)
          router.push('/(tabs)/social');
        }
      },
    })
  ).current;

  const resources = [
    { title: 'Tarih', icon: 'flag', color: '#FF6B6B', items: '240 Not, 15 Test' },
    { title: 'Coğrafya', icon: 'earth', color: '#4ECDC4', items: '180 Not, 12 Test' },
    { title: 'Vatandaşlık', icon: 'balance-scale', color: '#6C63FF', items: '120 Not, 8 Test' },
    { title: 'Türkçe', icon: 'text', color: '#FFD700', items: '310 Not, 20 Test' },
    { title: 'Matematik', icon: 'calculator', color: '#FF9F43', items: '450 Not, 30 Test' },
    { title: 'Güncel Bilgiler', icon: 'newspaper', color: '#10AC84', items: '90 Not, 5 Test' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Keşfet</Text>
        <Text style={styles.headerSubtitle}>Ders notları ve çalışma kaynakları</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        {...panResponder.panHandlers}
      >
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#555D7A" />
          <Text style={styles.searchText}>Konu veya ders ara…</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ders Kategorileri</Text>
          <View style={styles.grid}>
            {resources.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.resourceCard}
                onPress={() => router.push('/features/lessons')}
              >
                <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                  <Ionicons name={item.icon as any} size={28} color={item.color} />
                </View>
                <Text style={styles.resourceTitle}>{item.title}</Text>
                <Text style={styles.resourceItems}>{item.items}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.extraSection}>
            <Text style={styles.sectionTitle}>Faydalı Bağlantılar</Text>
            <TouchableOpacity style={styles.linkCard}>
                <Ionicons name="link-outline" size={20} color="#FF8C42" />
                <View style={styles.linkInfo}>
                    <Text style={styles.linkTitle}>KPSS 2024 Takvimi</Text>
                    <Text style={styles.linkDesc}>Sınav ve başvuru tarihlerini görün</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#555D7A" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.linkCard}>
                <Ionicons name="document-text-outline" size={20} color="#3ECFB2" />
                <View style={styles.linkInfo}>
                    <Text style={styles.linkTitle}>Örnek Soru Bankası</Text>
                    <Text style={styles.linkDesc}>Geçmiş yıl sorularını incele</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#555D7A" />
            </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const C = {
  bgBase: '#16181F',
  bgSurface: '#1E2130',
  accent: '#FF8C42',
  teal: '#3ECFB2',
  lavender: '#8B7FE8',
  textPrimary: '#F0F2FF',
  textSecondary: '#8E94B0',
  textMuted: '#555D7A',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bgBase,
  },
  header: {
    padding: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: C.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: C.textSecondary,
    marginTop: 3,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  searchBar: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: C.bgSurface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  searchText: {
    color: C.textMuted,
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.textPrimary,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  resourceCard: {
    width: '48%',
    backgroundColor: C.bgSurface,
    borderRadius: 18,
    padding: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    position: 'relative',
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  resourceTitle: {
    color: C.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  resourceItems: {
    color: C.textMuted,
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
  extraSection: {
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 10,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.bgSurface,
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 12,
  },
  linkInfo: {
    flex: 1,
  },
  linkTitle: {
    color: C.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  linkDesc: {
    color: C.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
});
