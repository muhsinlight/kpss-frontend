import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../context/ProfileContext';
import { useGamification } from '../../hooks/useGamification';
import { RedesignColors } from '../../constants/theme';
import { ExamTarget } from '../../constants/examTargets';

import AvatarPickerModal from '../../components/profile/AvatarPickerModal';
import ExamPickerModal from '../../components/profile/ExamPickerModal';
import ProfileHeroCard from '../../components/profile/ProfileHeroCard';
import ProfileLevelCard from '../../components/profile/ProfileLevelCard';
import ProfileStatsRow from '../../components/profile/ProfileStatsRow';
import ProfileExamSection from '../../components/profile/ProfileExamSection';
import ProfileInfoSection from '../../components/profile/ProfileInfoSection';
import ProfileMedals from '../../components/profile/ProfileMedals';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut, refreshUser } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { userStats, goals } = useGamification();

  React.useEffect(() => {
    refreshUser();
  }, []);

  const [editMode, setEditMode] = useState(false);
  const [avatarModal, setAvatarModal] = useState(false);
  const [examModal, setExamModal] = useState(false);

  const [editBio, setEditBio] = useState(profile.bio);
  const [editTargetScore, setEditTargetScore] = useState(profile.targetScore);
  const [editCity, setEditCity] = useState(profile.city);
  const [editOccupation, setEditOccupation] = useState(profile.occupation);
  const [editHours, setEditHours] = useState(profile.studyHoursPerDay);

  const joinedDate = new Date(profile.joinedAt);
  const joinedStr = joinedDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const completedGoals = goals.filter((g) => g.isCompleted).length;
  const levelProgress = Math.min(100, (userStats.xp / (userStats.level * 100)) * 100);

  const openEdit = () => {
    setEditBio(profile.bio);
    setEditTargetScore(profile.targetScore);
    setEditCity(profile.city);
    setEditOccupation(profile.occupation);
    setEditHours(profile.studyHoursPerDay);
    setEditMode(true);
  };

  const handleCancelEdit = () => {
    setEditBio(profile.bio);
    setEditTargetScore(profile.targetScore);
    setEditCity(profile.city);
    setEditOccupation(profile.occupation);
    setEditHours(profile.studyHoursPerDay);
    setEditMode(false);
  };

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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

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
        <ProfileHeroCard
          avatarEmoji={profile.avatarEmoji}
          username={user?.username || 'Kullanıcı'}
          bio={profile.bio}
          joinedStr={joinedStr}
          editMode={editMode}
          editBio={editBio}
          onEditBioChange={setEditBio}
          onAvatarPress={() => setAvatarModal(true)}
          role={user?.role}
          childCode={user?.childCode}
          isPremium={user?.isPremium}
        />

        <ProfileLevelCard
          level={userStats.level}
          xp={userStats.xp}
          rewardPoints={userStats.rewardPoints}
          levelProgress={levelProgress}
        />

        <ProfileStatsRow
          studyStreak={profile.studyStreak}
          completedGoals={completedGoals}
          totalStudyMinutes={profile.totalStudyMinutes}
        />

        <ProfileExamSection
          examTarget={profile.examTarget}
          targetScore={profile.targetScore}
          studyHoursPerDay={profile.studyHoursPerDay}
          editMode={editMode}
          editTargetScore={editTargetScore}
          editHours={editHours}
          onEditTargetScore={setEditTargetScore}
          onEditHours={setEditHours}
          onOpenExamPicker={() => setExamModal(true)}
        />

        <ProfileInfoSection
          city={profile.city}
          occupation={profile.occupation}
          editMode={editMode}
          editCity={editCity}
          editOccupation={editOccupation}
          onEditCity={setEditCity}
          onEditOccupation={setEditOccupation}
        />

        <ProfileMedals earnedMedals={profile.medals} />
        
        <View style={{ margin: 16, padding: 20, backgroundColor: RedesignColors.bgSurface, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <View>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>Abonelik Paketi</Text>
              <Text style={{ color: RedesignColors.textSecondary, fontSize: 13 }}>Hesap Durumu</Text>
            </View>
            <View style={{ 
              backgroundColor: user?.isPremium ? 'rgba(78, 205, 196, 0.1)' : 'rgba(255,140,66,0.1)', 
              paddingHorizontal: 12, 
              paddingVertical: 6, 
              borderRadius: 12 
            }}>
              <Text style={{ 
                color: user?.isPremium ? '#4ECDC4' : RedesignColors.accent, 
                fontWeight: '800', 
                fontSize: 12 
              }}>
                {user?.isPremium ? 'PREMIUM' : 'STANDART'}
              </Text>
            </View>
          </View>
          
          <Text style={{ color: RedesignColors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 15 }}>
            {user?.isPremium 
              ? 'Yapay zeka destekli yüksek kaliteli sesler ve sınırsız analiz özellikleri aktif.' 
              : 'Standart pakettesin. Yüksek kaliteli AI sesleri ve sınırsız soru çözümü için yükselt.'}
          </Text>
          
          {!user?.isPremium && (
            <TouchableOpacity 
              style={{ 
                backgroundColor: RedesignColors.accent, 
                padding: 16, 
                borderRadius: 16, 
                alignItems: 'center' 
              }}
              activeOpacity={0.8}
              onPress={() => router.push('/premium' as any)}
            >
              <Text style={{ color: '#000', fontWeight: '900', fontSize: 15 }}>Premium&apos;a Yükselt</Text>
            </TouchableOpacity>
          )}
        </View>

        {user?.role === 'PARENT' && (
          <TouchableOpacity 
            style={[styles.signOutBtn, { backgroundColor: 'rgba(78, 205, 196, 0.08)', borderColor: 'rgba(78, 205, 196, 0.2)', marginBottom: 0 }]} 
            onPress={() => router.push('/features/parent-shield')}
          >
            <Ionicons name="shield-checkmark-outline" size={20} color="#4ECDC4" />
            <Text style={[styles.signOutText, { color: '#4ECDC4' }]}>Veli Paneli</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.signOutBtn} onPress={signOut} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
          <Text style={styles.signOutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </ScrollView>

      <AvatarPickerModal
        visible={avatarModal}
        selectedEmoji={profile.avatarEmoji}
        onSelect={(emoji) => updateProfile({ avatarEmoji: emoji })}
        onClose={() => setAvatarModal(false)}
      />

      <ExamPickerModal
        visible={examModal}
        selectedExam={profile.examTarget}
        onSelect={(exam: ExamTarget) => updateProfile({ examTarget: exam })}
        onClose={() => setExamModal(false)}
      />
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
  topBarTitle: { fontSize: 22, fontWeight: '900', color: RedesignColors.textPrimary },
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
});
