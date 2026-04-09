import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { EXAM_LABELS, useProfile } from '../../context/ProfileContext';
import { useGamification } from '../../hooks/useGamification';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ProfileModal({ visible, onClose }: ProfileModalProps) {
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { userStats } = useGamification();
  const router = useRouter();

  const levelProgress = Math.min(100, (userStats.xp / (userStats.level * 100)) * 100);

  const handleGoToProfile = () => {
    onClose();
    router.push('/(tabs)/profile' as any);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={styles.card}>
          {/* Close */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close-circle" size={28} color={RedesignColors.textMuted} />
          </TouchableOpacity>

          {/* Avatar + Name */}
          <View style={styles.header}>
            <View style={styles.avatarWrap}>
              <Text style={styles.avatarEmoji}>{profile.avatarEmoji}</Text>
            </View>
            <Text style={styles.name}>{user?.username || 'Kullanıcı'}</Text>
            {profile.examTarget && (
              <View style={styles.examPill}>
                <Ionicons name="school" size={12} color={RedesignColors.teal} />
                <Text style={styles.examPillText}>{EXAM_LABELS[profile.examTarget]}</Text>
              </View>
            )}
          </View>

          {/* Level bar */}
          <View style={styles.levelRow}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeNum}>{userStats.level}</Text>
            </View>
            <View style={styles.levelInfo}>
              <Text style={styles.levelLabel}>Seviye {userStats.level}</Text>
              <View style={styles.xpBarBg}>
                <View style={[styles.xpBarFill, { width: `${levelProgress}%` as any }]} />
              </View>
            </View>
            <View style={styles.xpBadge}>
              <Text style={styles.xpText}>{userStats.xp} XP</Text>
            </View>
          </View>

          {/* Quick stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: RedesignColors.accent }]}>{profile.studyStreak}</Text>
              <Text style={styles.statLbl}>Gün Serisi</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: RedesignColors.teal }]}>{userStats.rewardPoints}</Text>
              <Text style={styles.statLbl}>Puan</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: RedesignColors.lavender }]}>{profile.totalStudyMinutes}</Text>
              <Text style={styles.statLbl}>Dakika</Text>
            </View>
          </View>

          {/* Actions */}
          <TouchableOpacity style={styles.profileBtn} onPress={handleGoToProfile}>
            <Ionicons name="person-circle-outline" size={18} color={RedesignColors.accent} />
            <Text style={styles.profileBtnText}>Profili Görüntüle</Text>
            <Ionicons name="chevron-forward" size={16} color={RedesignColors.accent} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => { onClose(); signOut(); }}
          >
            <Ionicons name="log-out-outline" size={18} color="#FF6B6B" />
            <Text style={styles.logoutText}>Çıkış Yap</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  backdrop: { position: 'absolute', inset: 0 } as any,
  card: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  closeBtn: { alignSelf: 'flex-end', marginBottom: 4 },

  header: { alignItems: 'center', marginBottom: 20 },
  avatarWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: RedesignColors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: RedesignColors.accent,
    marginBottom: 12,
  },
  avatarEmoji: { fontSize: 38 },
  name: { fontSize: 20, fontWeight: '900', color: RedesignColors.textPrimary, marginBottom: 6 },
  examPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: RedesignColors.tealSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  examPillText: { fontSize: 12, color: RedesignColors.teal, fontWeight: '700' },

  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,140,66,0.12)',
  },
  levelBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: RedesignColors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelBadgeNum: { fontSize: 14, fontWeight: '900', color: '#fff' },
  levelInfo: { flex: 1 },
  levelLabel: { fontSize: 12, fontWeight: '700', color: RedesignColors.textSecondary, marginBottom: 5 },
  xpBarBg: { height: 6, backgroundColor: RedesignColors.bgSurface, borderRadius: 99, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: RedesignColors.accent, borderRadius: 99 },
  xpBadge: { backgroundColor: RedesignColors.accentSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  xpText: { fontSize: 11, fontWeight: '800', color: RedesignColors.accent },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '900' },
  statLbl: { fontSize: 10, color: RedesignColors.textMuted, fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.08)' },

  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RedesignColors.accentSoft,
    borderRadius: 18,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,140,66,0.2)',
  },
  profileBtnText: { flex: 1, fontSize: 15, fontWeight: '700', color: RedesignColors.accent },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,107,107,0.08)',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,107,107,0.15)',
    justifyContent: 'center',
  },
  logoutText: { fontSize: 15, fontWeight: '800', color: '#FF6B6B' },
});
