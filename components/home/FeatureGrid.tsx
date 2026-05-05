import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { usePomodoro } from '../../context/PomodoroContext';
import { homeStyles as styles } from '../../styles/home.styles';

const FeatureBox = ({ title, icon, color, onPress }: any) => (
  <TouchableOpacity style={styles.boxContainer} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.glassContent}>
       <View style={[styles.cardIconWrap, { backgroundColor: `${color}22` }]}>
         <Ionicons name={icon} size={22} color={color} />
       </View>
       <Text style={styles.boxTitle}>{title}</Text>
    </View>
  </TouchableOpacity>
);

export default function FeatureGrid() {
  const router = useRouter();
  const { isActive: pomodoroActive } = usePomodoro();

  return (
    <View style={styles.grid}>
      <FeatureBox 
        title="Hızlandırılmış Deneme" 
        icon="document-text" 
        color={RedesignColors.accent} 
        onPress={() => router.push('/features/trial')} 
      />
      <FeatureBox 
        title={pomodoroActive ? "Odak Süresi" : "Zaman Odaklı Pomodoro"} 
        icon="timer" 
        color={RedesignColors.teal} 
        onPress={() => router.push('/features/pomodoro')} 
      />
      <FeatureBox 
        title="Önemli Ders Konuları" 
        icon="book" 
        color="#FFC157" 
        onPress={() => router.push('/features/lessons')} 
      />
      <FeatureBox 
        title="Haftalık Görev Planım" 
        icon="calendar" 
        color={RedesignColors.lavender} 
        onPress={() => router.push('/features/tasks')} 
      />
      <FeatureBox 
        title="Notlarım" 
        icon="journal" 
        color="#4ECDC4" 
        onPress={() => router.push('/features/my-notes')} 
      />
      <FeatureBox 
        title="AI Akıllı Pratik" 
        icon="scan" 
        color="#FF8C42" 
        onPress={() => router.push('/features/smart-practice')} 
      />
      <FeatureBox 
        title="AI Adaptif Sınav" 
        icon="rocket" 
        color="#4ECDC4" 
        onPress={() => router.push('/features/adaptive-quiz' as any)} 
      />
    </View>
  );
}
