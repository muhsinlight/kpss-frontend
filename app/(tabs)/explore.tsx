import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  PanResponder,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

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
                <Ionicons name="link-outline" size={24} color="#6C63FF" />
                <View style={styles.linkInfo}>
                    <Text style={styles.linkTitle}>KPSS 2024 Takvimi</Text>
                    <Text style={styles.linkDesc}>Sınav ve başvuru tarihlerini görün</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#444" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.linkCard}>
                <Ionicons name="document-text-outline" size={24} color="#FF6B6B" />
                <View style={styles.linkInfo}>
                    <Text style={styles.linkTitle}>Çıkmış Sorular</Text>
                    <Text style={styles.linkDesc}>Son 10 yılın tüm soruları</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#444" />
            </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  header: {
    padding: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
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
    backgroundColor: '#1A1A24',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#252535',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  resourceTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  resourceItems: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  extraSection: {
      paddingHorizontal: 20,
      marginTop: 30,
  },
  linkCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1A1A24',
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#252535',
  },
  linkInfo: {
      flex: 1,
      marginLeft: 16,
  },
  linkTitle: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '600',
  },
  linkDesc: {
      color: '#666',
      fontSize: 12,
      marginTop: 2,
  },
});
