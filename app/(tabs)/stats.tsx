import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  RefreshControl,
  ScrollView,
  Text,
  View,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RedesignColors } from '../../constants/theme';
import { useStats } from '../../hooks/useStats';
import { statsStyles } from '../../styles/stats.styles';

const styles = statsStyles as any;

export default function StatsScreen() {
  const { stats, isLoading, error, refresh } = useStats();

  const totalQuestions = stats?.stats.reduce((acc, curr) => 
    acc + parseInt(curr.totalCorrect) + parseInt(curr.totalIncorrect) + parseInt(curr.totalEmpty), 0) || 0;
  
  const totalCorrect = stats?.stats.reduce((acc, curr) => acc + parseInt(curr.totalCorrect), 0) || 0;
  
  const successRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const renderLessonCard = (item: any) => {
    const correct = parseInt(item.totalCorrect);
    const incorrect = parseInt(item.totalIncorrect);
    const empty = parseInt(item.totalEmpty);
    const total = correct + incorrect + empty;
    const rate = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <View key={item.lesson} style={styles.lessonCard}>
        <View style={styles.lessonHeader}>
          <Text style={styles.lessonName}>{item.lesson}</Text>
          <Text style={styles.lessonRate}>%{rate}</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { 
            width: `${rate}%`,
            backgroundColor: rate > 70 ? RedesignColors.teal : rate > 40 ? RedesignColors.lavender : RedesignColors.accent 
          }]} />
        </View>
        <View style={styles.lessonDetails}>
          <View style={styles.detailItem}>
            <View style={[styles.dot, { backgroundColor: RedesignColors.teal }]} />
            <Text style={styles.detailText}>{correct} Doğru</Text>
          </View>
          <View style={styles.detailItem}>
            <View style={[styles.dot, { backgroundColor: RedesignColors.accent }]} />
            <Text style={styles.detailText}>{incorrect} Yanlış</Text>
          </View>
        </View>
      </View>
    );
  };

  const getAiRecommendation = () => {
    if (!stats?.topicAnalysis || stats.topicAnalysis.length === 0) {
      return "Henüz yeterli veri toplanmadı. Birkaç deneme çözdüğünde sana özel analizler burada belirecek!";
    }

    const weakest = stats.topicAnalysis[0];
    if (weakest.successRate < 30) {
      return `${weakest.lessonName} dersindeki "${weakest.topicName}" konusu senin için kritik seviyede (%${Math.round(weakest.successRate)}). Bu konuyu bugün tekrar etmeni şiddetle öneriyorum!`;
    } else if (weakest.successRate < 60) {
      return `${weakest.topicName} konusunda biraz daha pratik yapman gerekiyor. %${Math.round(weakest.successRate)} başarı oranını %80'in üzerine çıkarabiliriz.`;
    } else {
      return "Genel olarak iyi gidiyorsun! En zayıf konun bile %60'ın üzerinde. Mevcut tempoyu korumalısın.";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={RedesignColors.accent} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Başarı Analizi</Text>
          <Text style={styles.subtitle}>Gelişimini verilerle takip et</Text>
        </View>

        {/* Level Card */}
        {stats?.userLevel && (
          <View style={styles.levelCard}>
            <View style={styles.levelHeader}>
              <View style={styles.levelBadge}>
                <Text style={styles.levelText}>{stats.userLevel.level}</Text>
              </View>
              <View style={styles.levelInfo}>
                <Text style={styles.levelTitle}>Seviye {stats.userLevel.level}</Text>
                <Text style={styles.xpText}>{stats.userLevel.xp} / {stats.userLevel.nextLevelXp} XP</Text>
              </View>
              <Ionicons name="trophy" size={24} color="#FFD700" />
            </View>
            <View style={styles.xpBarBg}>
              <View style={[styles.xpBarFill, { width: `${(stats.userLevel.xp / stats.userLevel.nextLevelXp) * 100}%` }]} />
            </View>
          </View>
        )}

        {/* Overview Stats */}
        <View style={styles.overviewContainer}>
          <View style={styles.overviewBox}>
            <Text style={styles.overviewValue}>{String(totalQuestions)}</Text>
            <Text style={styles.overviewLabel}>Soru</Text>
          </View>
          <View style={styles.overviewBoxMiddle}>
            <View style={styles.circularRate}>
              <Text style={styles.circularValue}>%{successRate}</Text>
              <Text style={styles.circularLabel}>Başarı</Text>
            </View>
          </View>
          <View style={styles.overviewBox}>
            <Text style={styles.overviewValue}>{String(totalCorrect)}</Text>
            <Text style={styles.overviewLabel}>Doğru</Text>
          </View>
        </View>

        {/* AI Analysis Recommendation */}
        <View style={styles.recommendationCard}>
          <View style={styles.recommendationHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="sparkles" size={20} color={RedesignColors.teal} />
            </View>
            <Text style={styles.recommendationTitle}>Akıllı Analiz</Text>
          </View>
          <Text style={styles.recommendationText}>{getAiRecommendation()}</Text>
        </View>

        {/* Focus Areas Section */}
        <View style={styles.sectionHeader}>
          <Ionicons name="flash" size={20} color={RedesignColors.accent} />
          <Text style={styles.sectionTitle}>Odaklanman Gereken Konular</Text>
        </View>
        
        {stats?.topicAnalysis && stats.topicAnalysis.length > 0 ? (
          <View style={styles.topicAnalysisContainer}>
            {stats.topicAnalysis.map((topic, index) => (
              <TouchableOpacity key={index} style={styles.topicItem} activeOpacity={0.7}>
                <View style={styles.topicInfo}>
                  <Text style={styles.topicName}>{topic.topicName}</Text>
                  <Text style={styles.topicLesson}>{topic.lessonName}</Text>
                </View>
                <View style={styles.topicRateContainer}>
                  <Text style={[styles.topicRate, { 
                    color: topic.successRate < 40 ? RedesignColors.accent : 
                           topic.successRate < 70 ? RedesignColors.lavender : 
                           RedesignColors.teal 
                  }]}>
                    %{Math.round(topic.successRate)}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={RedesignColors.textMuted} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons name="analytics" size={40} color={RedesignColors.bgElevated} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyText}>Henüz konu bazlı analiz için yeterli verimiz yok. Soru çözmeye devam et!</Text>
          </View>
        )}

        {error && (
          <View style={[styles.emptyCard, { borderColor: RedesignColors.accent }]}>
            <Ionicons name="alert-circle" size={40} color={RedesignColors.accent} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity onPress={refresh} style={{ marginTop: 12, padding: 8, backgroundColor: RedesignColors.bgElevated, borderRadius: 8 }}>
              <Text style={{ color: RedesignColors.textPrimary }}>Tekrar Dene</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionLabel}>Ders Performansı</Text>
        <View style={styles.lessonsContainer}>
          {stats?.stats.map(renderLessonCard)}
        </View>

        {/* Small footer tip */}
        <View style={{ marginTop: 20, alignItems: 'center' }}>
          <Text style={{ color: RedesignColors.textMuted, fontSize: 12, fontStyle: 'italic' }}>
            Veriler son 30 günlük aktivitelerini kapsamaktadır.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
