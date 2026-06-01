import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

interface ProfileInfoSectionProps {
  city: string;
  occupation: string;
  editMode: boolean;
  editCity: string;
  editOccupation: string;
  onEditCity: (text: string) => void;
  onEditOccupation: (text: string) => void;
}

export default function ProfileInfoSection({
  city,
  occupation,
  editMode,
  editCity,
  editOccupation,
  onEditCity,
  onEditOccupation,
}: ProfileInfoSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>📋 Kişisel Bilgiler</Text>
      {editMode ? (
        <View style={styles.infoFields}>
          <View style={styles.infoField}>
            <Ionicons name="location-outline" size={15} color={RedesignColors.textMuted} />
            <TextInput
              style={styles.infoInput}
              value={editCity}
              onChangeText={onEditCity}
              placeholder="Şehir"
              placeholderTextColor={RedesignColors.textMuted}
            />
          </View>
          <View style={styles.infoField}>
            <Ionicons name="briefcase-outline" size={15} color={RedesignColors.textMuted} />
            <TextInput
              style={styles.infoInput}
              value={editOccupation}
              onChangeText={onEditOccupation}
              placeholder="Meslek / Öğrencilik durumu"
              placeholderTextColor={RedesignColors.textMuted}
            />
          </View>
        </View>
      ) : (
        <View style={styles.infoChipRow}>
          {city ? (
            <View style={styles.infoChip}>
              <Ionicons name="location-outline" size={13} color={RedesignColors.accent} />
              <Text style={[styles.infoChipText, { color: RedesignColors.accent }]}>{city}</Text>
            </View>
          ) : null}
          {occupation ? (
            <View style={styles.infoChip}>
              <Ionicons name="briefcase-outline" size={13} color={RedesignColors.textSecondary} />
              <Text style={styles.infoChipText}>{occupation}</Text>
            </View>
          ) : null}
          {!city && !occupation && (
            <Text style={styles.emptyHint}>Kişisel bilgilerinizi eklemek için {"düzenle'ye"} basın.</Text>
          )}
        </View>
      )}
    </View>
  );
}
