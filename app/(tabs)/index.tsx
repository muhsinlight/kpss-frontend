import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useGamification } from '../../hooks/useGamification';
import { homeStyles as styles } from '../../styles/home.styles';

import AiAssistantModal from '../../components/home/AiAssistantModal';
import FeatureGrid from '../../components/home/FeatureGrid';
import ProfileModal from '../../components/home/ProfileModal';

const KPSS_DATE = new Date('2026-06-27T09:00:00');

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { userStats } = useGamification();

  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [chatModalVisible, setChatModalVisible] = useState(false);

  const calcCountdown = useCallback(() => {
    const now = new Date();
    const diff = KPSS_DATE.getTime() - now.getTime();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }, []);

  const [countdown, setCountdown] = useState(calcCountdown());

  useEffect(() => {
    const timer = setInterval(() => setCountdown(calcCountdown()), 1000);
    return () => clearInterval(timer);
  }, [calcCountdown]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba,</Text>
            <Text style={styles.username}>{user?.username || 'Gezgin'} 👋</Text>
          </View>
          <View style={styles.headerIcons}>
             <TouchableOpacity style={styles.circleIcon} onPress={() => router.push('/(tabs)/social')}>
               <Ionicons name="people" size={20} color={RedesignColors.textSecondary} />
             </TouchableOpacity>
             <TouchableOpacity style={styles.circleIcon} onPress={() => setProfileModalVisible(true)}>
               <Ionicons name="person" size={20} color={RedesignColors.textSecondary} />
             </TouchableOpacity>
          </View>
        </View>

        <View style={styles.levelCard}>
          <View style={styles.levelHeader}>
            <View>
              <Text style={styles.levelLabel}>Mevcut Seviye</Text>
              <Text style={styles.levelText}>⭐ Seviye {userStats.level}</Text>
            </View>
            <Text style={styles.xpText}>{userStats.xp} / {userStats.level * 100} XP</Text>
          </View>
          <View style={styles.progressContainer}>
            <View style={[styles.progressFill, { width: `${Math.min(100, (userStats.xp / (userStats.level * 100)) * 100)}%` }]} />
          </View>
        </View>

        <View style={styles.countdownCard}>
          <View style={styles.countdownHeader}>
            <View style={styles.countdownIconWrap}>
              <Ionicons name="time" size={18} color={RedesignColors.teal} />
            </View>
            <View>
              <Text style={styles.countdownLabel}>KPSS 2026&apos;ya Kalan Süre</Text>
              <Text style={styles.countdownDate}>27 Haziran 2026</Text>
            </View>
          </View>
          <View style={styles.countdownBoxRow}>
            <View style={styles.countdownBox}>
              <Text style={styles.countdownNum}>{String(countdown.days).padStart(3,'0')}</Text>
              <Text style={styles.countdownUnit}>Gün</Text>
            </View>
            <View style={styles.countdownSep}><Text style={styles.countdownSepText}>:</Text></View>
            <View style={styles.countdownBox}>
              <Text style={styles.countdownNum}>{String(countdown.hours).padStart(2,'0')}</Text>
              <Text style={styles.countdownUnit}>Saat</Text>
            </View>
            <View style={styles.countdownSep}><Text style={styles.countdownSepText}>:</Text></View>
            <View style={styles.countdownBox}>
              <Text style={styles.countdownNum}>{String(countdown.minutes).padStart(2,'0')}</Text>
              <Text style={styles.countdownUnit}>Dak</Text>
            </View>
            <View style={styles.countdownSep}><Text style={styles.countdownSepText}>:</Text></View>
            <View style={styles.countdownBox}>
              <Text style={[styles.countdownNum, { color: RedesignColors.accent }]}>{String(countdown.seconds).padStart(2,'0')}</Text>
              <Text style={styles.countdownUnit}>San</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Senin Keşif Yolun</Text>
        <FeatureGrid />

        <TouchableOpacity style={styles.aiSection} onPress={() => setChatModalVisible(true)} activeOpacity={0.8}>
          <View style={styles.aiCard}>
            <View style={styles.aiIllustration}>
               <Ionicons name="sparkles" size={20} color="#fff" />
            </View>
            <View style={styles.aiContent}>
               <Text style={styles.aiTitle}>Yapay Zeka Asistanı</Text>
               <Text style={styles.aiSubtitle}>Hemen danış ve sor →</Text>
            </View>
            <Text style={styles.aiArrow}>›</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.motivationSection}>
          <View style={styles.motivationCard}>
            <View style={styles.motivationGradient} />
            <Text style={styles.motivationQuote}>
              &quot;Zorluklar, başarının değerini artıran süslerdir.&quot;
            </Text>
            <Text style={styles.motivationAuthor}>— Mevlana</Text>
          </View>

          <View style={styles.tipRow}>
            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Ionicons name="bulb" size={16} color={RedesignColors.teal} />
                <Text style={styles.tipTitle}>Günün İpucu</Text>
              </View>
              <Text style={styles.tipText}>
                Pomodoro tekniği ile 25 dk odaklanıp 5 dk mola vermeyi dene.
              </Text>
            </View>
            
            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Ionicons name="stats-chart" size={16} color={RedesignColors.teal} />
                <Text style={styles.tipTitle}>Hızlı Özet</Text>
              </View>
              <Text style={styles.tipText}>
                Bugün {userStats.xp} XP topladın. Hedefine çok yakınsın!
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <AiAssistantModal visible={chatModalVisible} onClose={() => setChatModalVisible(false)} />
      <ProfileModal visible={profileModalVisible} onClose={() => setProfileModalVisible(false)} />
    </SafeAreaView>
  );
}
