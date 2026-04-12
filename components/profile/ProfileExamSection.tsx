import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ExamTarget, EXAM_LABELS } from '../../constants/examTargets';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

interface ProfileExamSectionProps {
  examTarget: ExamTarget | null;
  targetScore: string;
  studyHoursPerDay: string;
  editMode: boolean;
  editTargetScore: string;
  editHours: string;
  onEditTargetScore: (text: string) => void;
  onEditHours: (text: string) => void;
  onOpenExamPicker: () => void;
}

export default function ProfileExamSection({
  examTarget,
  targetScore,
  studyHoursPerDay,
  editMode,
  editTargetScore,
  editHours,
  onEditTargetScore,
  onEditHours,
  onOpenExamPicker,
}: ProfileExamSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>🎯 Hedef Sınav</Text>
      <TouchableOpacity
        style={styles.examSelector}
        onPress={onOpenExamPicker}
        activeOpacity={0.8}
      >
        <Ionicons name="school" size={18} color={RedesignColors.accent} />
        <Text style={styles.examSelectorText}>
          {examTarget ? EXAM_LABELS[examTarget] : 'Sınav seçin...'}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={RedesignColors.textMuted} />
      </TouchableOpacity>

      {editMode && (
        <View style={styles.infoFields}>
          <View style={styles.infoField}>
            <Ionicons name="trophy-outline" size={15} color={RedesignColors.textMuted} />
            <TextInput
              style={styles.infoInput}
              value={editTargetScore}
              onChangeText={onEditTargetScore}
              placeholder="Hedef puan (örn: 85)"
              placeholderTextColor={RedesignColors.textMuted}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.infoField}>
            <Ionicons name="time-outline" size={15} color={RedesignColors.textMuted} />
            <TextInput
              style={styles.infoInput}
              value={editHours}
              onChangeText={onEditHours}
              placeholder="Günlük çalışma saati"
              placeholderTextColor={RedesignColors.textMuted}
              keyboardType="numeric"
            />
          </View>
        </View>
      )}

      {!editMode && targetScore ? (
        <View style={styles.infoChipRow}>
          <View style={styles.infoChip}>
            <Ionicons name="trophy-outline" size={13} color={RedesignColors.teal} />
            <Text style={styles.infoChipText}>Hedef: {targetScore} puan</Text>
          </View>
          {studyHoursPerDay ? (
            <View style={styles.infoChip}>
              <Ionicons name="time-outline" size={13} color={RedesignColors.lavender} />
              <Text style={[styles.infoChipText, { color: RedesignColors.lavender }]}>
                {studyHoursPerDay} saat/gün
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
