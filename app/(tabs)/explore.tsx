import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    PanResponder,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CourseGrid from '../../components/explore/CourseGrid';
import { exploreStyles as styles } from '../../styles/explore.styles';

export default function ExploreScreen() {
  const router = useRouter();

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 40 && Math.abs(gestureState.dy) < 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100) {
          router.push('/(tabs)/social');
        }
      },
    })
  ).current;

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
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#555D7A" />
          <Text style={styles.searchText}>Konu veya ders ara…</Text>
        </View>

        <CourseGrid styles={styles} />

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
