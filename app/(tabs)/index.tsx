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
import FeatureGrid from '../../components/home/FeatureGrid';
import ProfileModal from '../../components/home/ProfileModal';
import { useQuery } from '@tanstack/react-query';

const API = process.env.EXPO_PUBLIC_API_URL;

const KPSS_DATE = new Date('2026-06-27T09:00:00');

export default function HomeScreen() {
  const router = useRouter();
  const { user, token } = useAuth();
  const { userStats } = useGamification();

  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const { data: quickQuestion, isLoading: isQuestionLoading } = useQuery({
    queryKey: ['quick-question-home'],
    queryFn: async () => {
      const response = await fetch(`${API}/trial-exams/quick`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        const q = data.questions[0];
        return {
          ...q,
          options: Array.isArray(q.options) 
            ? q.options.map((o: any, idx: number) => ({
                id: o.id || String(idx),
                label: o.label || String.fromCharCode(65 + idx),
                content: typeof o === 'string' ? o : (o.content || o.text || String(o))
              }))
            : Object.entries(q.options || {}).map(([key, val]) => ({
                id: key,
                label: key,
                content: typeof val === 'string' ? val : (val as any).content || String(val)
              }))
        };
      }
      return null;
    },
  });

  const { data: news, isLoading: isNewsLoading } = useQuery({
    queryKey: ['kpss-news'],
    queryFn: async () => {
      const response = await fetch(`${API}/news`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Haberler alınamadı');
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
    placeholderData: (prev) => prev,
  });

  const handleOptionSelect = (idx: number) => {
    if (isRevealed) return;
    setSelectedOption(idx);
    setIsRevealed(true);
  };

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
        
        {!user?.isPremium && (
          <TouchableOpacity 
            style={{ 
              marginHorizontal: 20, 
              marginTop: 15, 
              padding: 20, 
              borderRadius: 24, 
              overflow: 'hidden',
              backgroundColor: '#1A1A2E',
              borderWidth: 1,
              borderColor: 'rgba(255, 215, 0, 0.3)',
            }}
            activeOpacity={0.9}
          >
            <View style={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255, 215, 0, 0.1)' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ backgroundColor: 'rgba(255, 215, 0, 0.2)', padding: 8, borderRadius: 12, marginRight: 12 }}>
                <Ionicons name="diamond" size={20} color="#FFD700" />
              </View>
              <Text style={{ color: '#FFD700', fontSize: 18, fontWeight: '900' }}>Premium&apos;a Geç</Text>
            </View>
            <Text style={{ color: '#E0E0E0', fontSize: 14, lineHeight: 20, marginBottom: 15 }}>
              Fish Speech AI ile <Text style={{ fontWeight: 'bold', color: '#fff' }}>gerçekçi insan sesiyle</Text> ders notlarını dinle, sınırsız analiz özelliğini keşfet!
            </Text>
            <View style={{ backgroundColor: '#FFD700', paddingVertical: 12, borderRadius: 14, alignItems: 'center' }}>
              <Text style={{ color: '#000', fontWeight: '900', fontSize: 14 }}>Ayrıcalıkları Keşfet</Text>
            </View>
          </TouchableOpacity>
        )}
        
        {quickQuestion && (
          <View style={[styles.countdownCard, { marginTop: 15, padding: 20 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <View style={[styles.countdownIconWrap, { backgroundColor: 'rgba(108, 99, 255, 0.2)', marginRight: 12 }]}>
                <Ionicons name="flash" size={20} color="#6C63FF" />
              </View>
              <Text style={[styles.countdownLabel, { color: '#6C63FF', fontSize: 16, fontWeight: '700' }]}>Hızlı Soru Pratiği</Text>
            </View>

            <Text style={{ color: '#fff', fontSize: 15, marginBottom: 15, lineHeight: 22 }}>
              {quickQuestion.content || quickQuestion.question}
            </Text>

            <View style={{ gap: 10 }}>
              {quickQuestion.options.map((opt: any, idx: number) => {
                const isCorrect = quickQuestion.correctAnswer === opt.label || quickQuestion.correctAnswer === opt.content;
                const isSelected = selectedOption === idx;
                
                let bgColor = 'rgba(255, 255, 255, 0.05)';
                let borderColor = 'rgba(255, 255, 255, 0.1)';
                
                if (isRevealed) {
                  if (isCorrect) {
                    bgColor = 'rgba(78, 205, 196, 0.2)';
                    borderColor = '#4ECDC4';
                  } else if (isSelected) {
                    bgColor = 'rgba(255, 107, 107, 0.2)';
                    borderColor = '#FF6B6B';
                  }
                } else if (isSelected) {
                  borderColor = '#6C63FF';
                  bgColor = 'rgba(108, 99, 255, 0.1)';
                }

                return (
                  <TouchableOpacity 
                    key={opt.id}
                    onPress={() => handleOptionSelect(idx)}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      backgroundColor: bgColor,
                      borderWidth: 1,
                      borderColor: borderColor,
                    }}
                    disabled={isRevealed}
                  >
                    <Text style={{ color: isRevealed && isCorrect ? '#4ECDC4' : '#fff' }}>
                      {opt.label}) {opt.content}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isRevealed && (
              <TouchableOpacity 
                style={{ marginTop: 15, alignSelf: 'flex-end' }}
                onPress={() => router.push('/features/adaptive-quiz')}
              >
                <Text style={{ color: '#6C63FF', fontWeight: '600' }}>Daha Fazla Çöz →</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <Text style={styles.sectionTitle}>Senin Keşif Yolun</Text>
        <FeatureGrid />

<View style={{ height: 20 }} />

        <View style={{ marginTop: 25, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingHorizontal: 4 }}>
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Günün Gelişmeleri</Text>
            <TouchableOpacity onPress={() => router.push('/features/lessons')}>
               <Text style={{ color: RedesignColors.accent, fontWeight: '700', fontSize: 13 }}>Tümünü Gör</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ paddingHorizontal: 4, gap: 12 }}
          >
            {isNewsLoading && !news ? (
              [1, 2].map((i) => (
                <View key={i} style={[styles.motivationCard, { width: 280, height: 160, opacity: 0.5 }]} />
              ))
            ) : (
              Array.isArray(news) && news.map((item: any) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={[styles.motivationCard, { width: 300, minHeight: 180, padding: 20 }]}
                  activeOpacity={0.9}
                  onPress={() => item.link ? router.push(item.link) : null}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <View style={{ backgroundColor: 'rgba(255, 140, 66, 0.15)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                      <Text style={{ color: RedesignColors.accent, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>{item.category}</Text>
                    </View>
                    <Text style={{ color: RedesignColors.textMuted, fontSize: 11, fontWeight: '600' }}>{item.date}</Text>
                  </View>
                  <Text style={[styles.motivationQuote, { fontSize: 16, fontStyle: 'normal', marginBottom: 8 }]} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={[styles.tipText, { fontSize: 13, lineHeight: 20 }]} numberOfLines={3}>
                    {item.content}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </ScrollView>

      <ProfileModal visible={profileModalVisible} onClose={() => setProfileModalVisible(false)} />
    </SafeAreaView>
  );
}
