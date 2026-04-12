import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { AVATAR_OPTIONS } from '../../constants/examTargets';
import { profileStyles as styles } from '../../styles/profile.styles';

interface AvatarPickerModalProps {
  visible: boolean;
  selectedEmoji: string;
  onSelect: (emoji: string) => Promise<void>;
  onClose: () => void;
}

export default function AvatarPickerModal({
  visible,
  selectedEmoji,
  onSelect,
  onClose,
}: AvatarPickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Avatar Seç</Text>
          <View style={styles.avatarGrid}>
            {AVATAR_OPTIONS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.avatarOption,
                  selectedEmoji === emoji && styles.avatarOptionSelected,
                ]}
                onPress={async () => {
                  await onSelect(emoji);
                  onClose();
                }}
              >
                <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={styles.modalCloseText}>Kapat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
