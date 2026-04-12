import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

interface StatItem {
  icon: string;
  color: string;
  value: number;
  label: string;
}

interface ProfileStatsRowProps {
  studyStreak: number;
  completedGoals: number;
  totalStudyMinutes: number;
}

export default function ProfileStatsRow({
  studyStreak,
  completedGoals,
  totalStudyMinutes,
}: ProfileStatsRowProps) {
  const stats: StatItem[] = [
    { icon: 'flame', color: RedesignColors.accent, value: studyStreak, label: 'Gün Serisi' },
    { icon: 'checkmark-circle', color: RedesignColors.teal, value: completedGoals, label: 'Hedef Tamamlandı' },
    { icon: 'time', color: RedesignColors.lavender, value: totalStudyMinutes, label: 'Dakika Çalışma' },
  ];

  return (
    <View style={styles.statsRow}>
      {stats.map((s, i) => (
        <View key={i} style={styles.statBox}>
          <Ionicons name={s.icon as any} size={20} color={s.color} />
          <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
          <Text style={styles.statLabel}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
}
