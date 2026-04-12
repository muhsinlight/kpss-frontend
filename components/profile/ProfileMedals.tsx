import React from 'react';
import { Text, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

const MEDALS = [
  { key: 'first_login', emoji: '🏅', label: 'İlk Giriş' },
  { key: 'streak_3', emoji: '🔥', label: '3 Gün Seri' },
  { key: 'quiz_master', emoji: '🧠', label: 'Soru Ustası' },
  { key: 'social_star', emoji: '⭐', label: 'Sosyal Yıldız' },
];

interface ProfileMedalsProps {
  earnedMedals: string[];
}

export default function ProfileMedals({ earnedMedals }: ProfileMedalsProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>🏅 Rozetler</Text>
      <View style={styles.medalsRow}>
        {MEDALS.map((m) => {
          const earned = earnedMedals.includes(m.key) || m.key === 'first_login';
          return (
            <View key={m.key} style={[styles.medalBox, !earned && styles.medalBoxLocked]}>
              <Text style={[styles.medalEmoji, !earned && styles.medalLocked]}>{m.emoji}</Text>
              <Text style={[styles.medalLabel, !earned && styles.medalLabelLocked]}>{m.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
