import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import {
  AVATAR_OPTIONS,
  EXAM_LABELS,
  ExamTarget,
  useProfile,
} from '../../context/ProfileContext';
import { useGamification } from '../../hooks/useGamification';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { userStats, goals } = useGamification();

  const [editMode, setEditMode] = useState(false);
  const [avatarModal, setAvatarModal] = useState(false);
  const [examModal, setExamModal] = useState(false);

  // Edit state
  const [editBio, setEditBio] = useState(profile.bio);
  const [editTargetScore, setEditTargetScore] = useState(profile.targetScore);
  const [editCity, setEditCity] = useState(profile.city);
  const [editOccupation, setEditOccupation] = useState(profile.occupation);
  const [editHours, setEditHours] = useState(profile.studyHoursPerDay);

  const joinedDate = new Date(profile.joinedAt);
  const joinedStr = joinedDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const completedGoals = goals.filter((g) => g.isCompleted).length;

  const handleSave = async () => {
    await updateProfile({
      bio: editBio,
      targetScore: editTargetScore,
      city: editCity,
      occupation: editOccupation,
      studyHoursPerDay: editHours,
    });
    setEditMode(false);
  };

  const handleCancelEdit = () => {
    setEditBio(profile.bio);
    setEditTargetScore(profile.targetScore);
    setEditCity(profile.city);
    setEditOccupation(profile.occupation);
    setEditHours(profile.studyHoursPerDay);
    setEditMode(false);
  };

  const openEdit = () => {
    setEditBio(profile.bio);
    setEditTargetScore(profile.targetScore);
    setEditCity(profile.city);
    setEditOccupation(profile.occupation);
    setEditHours(profile.studyHoursPerDay);
    setEditMode(true);
  };

  const levelProgress = Math.min(100, (userStats.xp / (userStats.level * 100)) * 100);

  const MEDALS = [
    { key: 'first_login', emoji: '🏅', label: 'İlk Giriş' },
    { key: 'streak_3', emoji: '🔥', label: '3 Gün Seri' },
    { key: 'quiz_master', emoji: '🧠', label: 'Soru Ustası' },
    { key: 'social_star', emoji: '⭐', label: 'Sosyal Yıldız' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── Header ── */}
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Profilim</Text>
        {!editMode ? (
          <TouchableOpacity style={styles.editBtn} onPress={openEdit}>
            <Ionicons name="create-outline" size={18} color={RedesignColors.accent} />
            <Text style={styles.editBtnText}>Düzenle</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.editActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelEdit}>
              <Text style={styles.cancelBtnText}>İptal</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Kaydet</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* ── Avatar & Name Card ── */}
        <View style={styles.heroCard}>
          <View style={styles.heroBg} />
          <TouchableOpacity
            style={styles.avatarWrap}
            onPress={() => setAvatarModal(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.avatarEmoji}>{profile.avatarEmoji}</Text>
            <View style={styles.avatarEditBadge}>
              <Ionicons name="camera" size={12} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text style={styles.heroName}>{user?.username || 'Kullanıcı'}</Text>

          {editMode ? (
            <TextInput
              style={styles.bioInput}
              value={editBio}
              onChangeText={setEditBio}
              placeholder="Biyografinizi yazın..."
              placeholderTextColor={RedesignColors.textMuted}
              multiline
              maxLength={120}
            />
          ) : (
            <Text style={styles.heroBio}>
              {profile.bio || 'Henüz bir biyografi eklenmemiş.'}
            </Text>
          )}

          {/* Join date */}
          <View style={styles.joinRow}>
            <Ionicons name="calendar-outline" size={13} color={RedesignColors.textMuted} />
            <Text style={styles.joinText}>Katılım: {joinedStr}</Text>
          </View>
        </View>

        {/* ── Level Card ── */}
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeNum}>{userStats.level}</Text>
            </View>
            <View style={styles.levelInfo}>
              <Text style={styles.levelLabel}>Seviye {userStats.level}</Text>
              <Text style={styles.levelSub}>{userStats.xp} / {userStats.level * 100} XP</Text>
            </View>
            <View style={styles.levelPoints}>
              <Ionicons name="diamond" size={14} color={RedesignColors.teal} />
              <Text style={styles.levelPointsText}>{userStats.rewardPoints}</Text>
            </View>
          </View>
          <View style={styles.xpBarBg}>
            <View style={[styles.xpBarFill, { width: `${levelProgress}%` as any }]} />
          </View>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          {[
            { icon: 'flame', color: RedesignColors.accent, value: profile.studyStreak, label: 'Gün Serisi' },
            { icon: 'checkmark-circle', color: RedesignColors.teal, value: completedGoals, label: 'Hedef Tamamlandı' },
            { icon: 'time', color: RedesignColors.lavender, value: profile.totalStudyMinutes, label: 'Dakika Çalışma' },
          ].map((s, i) => (
            <View key={i} style={styles.statBox}>
              <Ionicons name={s.icon as any} size={20} color={s.color} />
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Exam Target ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Hedef Sınav</Text>
          <TouchableOpacity
            style={styles.examSelector}
            onPress={() => setExamModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="school" size={18} color={RedesignColors.accent} />
            <Text style={styles.examSelectorText}>
              {profile.examTarget ? EXAM_LABELS[profile.examTarget] : 'Sınav seçin...'}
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
                  onChangeText={setEditTargetScore}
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
                  onChangeText={setEditHours}
                  placeholder="Günlük çalışma saati"
                  placeholderTextColor={RedesignColors.textMuted}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}

          {!editMode && profile.targetScore ? (
            <View style={styles.infoChipRow}>
              <View style={styles.infoChip}>
                <Ionicons name="trophy-outline" size={13} color={RedesignColors.teal} />
                <Text style={styles.infoChipText}>Hedef: {profile.targetScore} puan</Text>
              </View>
              {profile.studyHoursPerDay ? (
                <View style={styles.infoChip}>
                  <Ionicons name="time-outline" size={13} color={RedesignColors.lavender} />
                  <Text style={[styles.infoChipText, { color: RedesignColors.lavender }]}>
                    {profile.studyHoursPerDay} saat/gün
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* ── Personal Info ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Kişisel Bilgiler</Text>
          {editMode ? (
            <View style={styles.infoFields}>
              <View style={styles.infoField}>
                <Ionicons name="location-outline" size={15} color={RedesignColors.textMuted} />
                <TextInput
                  style={styles.infoInput}
                  value={editCity}
                  onChangeText={setEditCity}
                  placeholder="Şehir"
                  placeholderTextColor={RedesignColors.textMuted}
                />
              </View>
              <View style={styles.infoField}>
                <Ionicons name="briefcase-outline" size={15} color={RedesignColors.textMuted} />
                <TextInput
                  style={styles.infoInput}
                  value={editOccupation}
                  onChangeText={setEditOccupation}
                  placeholder="Meslek / Öğrencilik durumu"
                  placeholderTextColor={RedesignColors.textMuted}
                />
              </View>
            </View>
          ) : (
            <View style={styles.infoChipRow}>
              {profile.city ? (
                <View style={styles.infoChip}>
                  <Ionicons name="location-outline" size={13} color={RedesignColors.accent} />
                  <Text style={[styles.infoChipText, { color: RedesignColors.accent }]}>{profile.city}</Text>
                </View>
              ) : null}
              {profile.occupation ? (
                <View style={styles.infoChip}>
                  <Ionicons name="briefcase-outline" size={13} color={RedesignColors.textSecondary} />
                  <Text style={styles.infoChipText}>{profile.occupation}</Text>
                </View>
              ) : null}
              {!profile.city && !profile.occupation && (
                <Text style={styles.emptyHint}>Kişisel bilgilerinizi eklemek için düzenle'ye basın.</Text>
              )}
            </View>
          )}
        </View>

        {/* ── Medals ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏅 Rozetler</Text>
          <View style={styles.medalsRow}>
            {MEDALS.map((m) => {
              const earned = profile.medals.includes(m.key) || m.key === 'first_login';
              return (
                <View key={m.key} style={[styles.medalBox, !earned && styles.medalBoxLocked]}>
                  <Text style={[styles.medalEmoji, !earned && styles.medalLocked]}>{m.emoji}</Text>
                  <Text style={[styles.medalLabel, !earned && styles.medalLabelLocked]}>{m.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* ── Sign Out ── */}
        <TouchableOpacity style={styles.signOutBtn} onPress={signOut} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
          <Text style={styles.signOutText}>Çıkış Yap</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* ── Avatar Picker Modal ── */}
      <Modal visible={avatarModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Avatar Seç</Text>
            <View style={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={[
                    styles.avatarOption,
                    profile.avatarEmoji === emoji && styles.avatarOptionSelected,
                  ]}
                  onPress={async () => {
                    await updateProfile({ avatarEmoji: emoji });
                    setAvatarModal(false);
                  }}
                >
                  <Text style={styles.avatarOptionEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.modalClose} onPress={() => setAvatarModal(false)}>
              <Text style={styles.modalCloseText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Exam Picker Modal ── */}
      <Modal visible={examModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Hedef Sınav Seç</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {(Object.keys(EXAM_LABELS) as ExamTarget[]).map((key) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.examOption,
                    profile.examTarget === key && styles.examOptionSelected,
                  ]}
                  onPress={async () => {
                    await updateProfile({ examTarget: key });
                    setExamModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.examOptionText,
                      profile.examTarget === key && styles.examOptionTextSelected,
                    ]}
                  >
                    {EXAM_LABELS[key]}
                  </Text>
                  {profile.examTarget === key && (
                    <Ionicons name="checkmark-circle" size={18} color={RedesignColors.teal} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalClose} onPress={() => setExamModal(false)}>
              <Text style={styles.modalCloseText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: RedesignColors.bgBase },
  scrollContent: { paddingBottom: 100 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  topBarTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: RedesignColors.textPrimary,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: RedesignColors.accentSoft,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,140,66,0.25)',
  },
  editBtnText: { fontSize: 13, color: RedesignColors.accent, fontWeight: '700' },
  editActions: { flexDirection: 'row', gap: 8 },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: RedesignColors.bgSurface,
  },
  cancelBtnText: { fontSize: 13, color: RedesignColors.textSecondary, fontWeight: '700' },
  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: RedesignColors.teal,
  },
  saveBtnText: { fontSize: 13, color: '#000', fontWeight: '800' },

  // Hero card
  heroCard: {
    margin: 16,
    borderRadius: 28,
    backgroundColor: RedesignColors.bgSurface,
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
    position: 'relative',
  },
  heroBg: {
    position: 'absolute',
    top: -60,
    left: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: RedesignColors.accent,
    opacity: 0.07,
  },
  avatarWrap: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: RedesignColors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 3,
    borderColor: RedesignColors.accent,
    position: 'relative',
  },
  avatarEmoji: { fontSize: 44 },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: RedesignColors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroName: {
    fontSize: 22,
    fontWeight: '900',
    color: RedesignColors.textPrimary,
    marginBottom: 6,
  },
  heroBio: {
    fontSize: 14,
    color: RedesignColors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  bioInput: {
    width: '100%',
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 14,
    padding: 12,
    color: RedesignColors.textPrimary,
    fontSize: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    textAlignVertical: 'top',
    minHeight: 70,
  },
  joinRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  joinText: { fontSize: 12, color: RedesignColors.textMuted, fontWeight: '500' },

  // Level card
  levelCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,140,66,0.15)',
  },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  levelBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: RedesignColors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelBadgeNum: { fontSize: 18, fontWeight: '900', color: '#fff' },
  levelInfo: { flex: 1 },
  levelLabel: { fontSize: 15, fontWeight: '800', color: RedesignColors.textPrimary },
  levelSub: { fontSize: 12, color: RedesignColors.accent, fontWeight: '600', marginTop: 2 },
  levelPoints: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  levelPointsText: { fontSize: 14, fontWeight: '800', color: RedesignColors.teal },
  xpBarBg: { height: 8, backgroundColor: RedesignColors.bgElevated, borderRadius: 99, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: RedesignColors.accent, borderRadius: 99 },

  // Stats row
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 10,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statValue: { fontSize: 20, fontWeight: '900' },
  statLabel: { fontSize: 10, color: RedesignColors.textMuted, fontWeight: '600', textAlign: 'center' },

  // Section
  section: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: RedesignColors.textPrimary,
    marginBottom: 14,
  },

  // Exam selector
  examSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,140,66,0.2)',
    marginBottom: 10,
  },
  examSelectorText: { flex: 1, fontSize: 14, color: RedesignColors.textPrimary, fontWeight: '600' },

  // Info fields (edit mode)
  infoFields: { gap: 10, marginTop: 4 },
  infoField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  infoInput: { flex: 1, color: RedesignColors.textPrimary, fontSize: 14, fontWeight: '500' },

  // Info chips (view mode)
  infoChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  infoChipText: { fontSize: 13, color: RedesignColors.textSecondary, fontWeight: '600' },
  emptyHint: { fontSize: 13, color: RedesignColors.textMuted, fontStyle: 'italic' },

  // Medals
  medalsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  medalBox: {
    width: '22%',
    alignItems: 'center',
    backgroundColor: RedesignColors.bgElevated,
    borderRadius: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  medalBoxLocked: { opacity: 0.35 },
  medalEmoji: { fontSize: 28, marginBottom: 5 },
  medalLocked: { filter: 'grayscale(100%)' },
  medalLabel: { fontSize: 10, color: RedesignColors.textSecondary, fontWeight: '600', textAlign: 'center' },
  medalLabelLocked: { color: RedesignColors.textMuted },

  // Sign out
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    margin: 16,
    padding: 18,
    backgroundColor: 'rgba(255, 107, 107, 0.08)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.2)',
    justifyContent: 'center',
  },
  signOutText: { fontSize: 16, fontWeight: '800', color: '#FF6B6B' },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: RedesignColors.bgSurface,
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: RedesignColors.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 20 },
  avatarOption: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: RedesignColors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarOptionSelected: { borderColor: RedesignColors.accent, backgroundColor: RedesignColors.accentSoft },
  avatarOptionEmoji: { fontSize: 28 },
  examOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: RedesignColors.bgElevated,
  },
  examOptionSelected: { backgroundColor: RedesignColors.tealSoft },
  examOptionText: { fontSize: 14, color: RedesignColors.textSecondary, fontWeight: '600' },
  examOptionTextSelected: { color: RedesignColors.teal },
  modalClose: {
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    marginTop: 6,
  },
  modalCloseText: { fontSize: 15, color: RedesignColors.textMuted, fontWeight: '700' },
});
