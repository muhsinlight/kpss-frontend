import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

interface ProfileLevelCardProps {
  level: number;
  xp: number;
  rewardPoints: number;
  levelProgress: number;
}

export default function ProfileLevelCard({
  level,
  xp,
  rewardPoints,
  levelProgress,
}: ProfileLevelCardProps) {
  return (
    <View style={styles.levelCard}>
      <View style={styles.levelRow}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelBadgeNum}>{level}</Text>
        </View>
        <View style={styles.levelInfo}>
          <Text style={styles.levelLabel}>Seviye {level}</Text>
          <Text style={styles.levelSub}>{xp} / {level * 100} XP</Text>
        </View>
        <View style={styles.levelPoints}>
          <Ionicons name="diamond" size={14} color={RedesignColors.teal} />
          <Text style={styles.levelPointsText}>{rewardPoints}</Text>
        </View>
      </View>
      <View style={styles.xpBarBg}>
        <View style={[styles.xpBarFill, { width: `${levelProgress}%` as any }]} />
      </View>
    </View>
  );
}
