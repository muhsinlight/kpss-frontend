import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { profileStyles as styles } from '../../styles/profile.styles';

interface ProfileHeroCardProps {
  avatarEmoji: string;
  username: string;
  bio: string;
  joinedStr: string;
  editMode: boolean;
  editBio: string;
  onEditBioChange: (text: string) => void;
  onAvatarPress: () => void;
}

export default function ProfileHeroCard({
  avatarEmoji,
  username,
  bio,
  joinedStr,
  editMode,
  editBio,
  onEditBioChange,
  onAvatarPress,
}: ProfileHeroCardProps) {
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroBg} />
      <TouchableOpacity
        style={styles.avatarWrap}
        onPress={onAvatarPress}
        activeOpacity={0.85}
      >
        <Text style={styles.avatarEmoji}>{avatarEmoji}</Text>
        <View style={styles.avatarEditBadge}>
          <Ionicons name="camera" size={12} color="#fff" />
        </View>
      </TouchableOpacity>

      <Text style={styles.heroName}>{username}</Text>

      {editMode ? (
        <TextInput
          style={styles.bioInput}
          value={editBio}
          onChangeText={onEditBioChange}
          placeholder="Biyografinizi yazın..."
          placeholderTextColor={RedesignColors.textMuted}
          multiline
          maxLength={120}
        />
      ) : (
        <Text style={styles.heroBio}>
          {bio || 'Henüz bir biyografi eklenmemiş.'}
        </Text>
      )}

      <View style={styles.joinRow}>
        <Ionicons name="calendar-outline" size={13} color={RedesignColors.textMuted} />
        <Text style={styles.joinText}>Katılım: {joinedStr}</Text>
      </View>
    </View>
  );
}
