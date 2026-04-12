import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { ExamTarget, EXAM_LABELS } from '../../constants/examTargets';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

interface ExamPickerModalProps {
  visible: boolean;
  selectedExam: ExamTarget | null;
  onSelect: (exam: ExamTarget) => Promise<void>;
  onClose: () => void;
}

export default function ExamPickerModal({
  visible,
  selectedExam,
  onSelect,
  onClose,
}: ExamPickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Hedef Sınav Seç</Text>
          <ScrollView style={{ maxHeight: 320 }}>
            {(Object.keys(EXAM_LABELS) as ExamTarget[]).map((key) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.examOption,
                  selectedExam === key && styles.examOptionSelected,
                ]}
                onPress={async () => {
                  await onSelect(key);
                  onClose();
                }}
              >
                <Text
                  style={[
                    styles.examOptionText,
                    selectedExam === key && styles.examOptionTextSelected,
                  ]}
                >
                  {EXAM_LABELS[key]}
                </Text>
                {selectedExam === key && (
                  <Ionicons name="checkmark-circle" size={18} color={RedesignColors.teal} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={styles.modalCloseText}>Kapat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
