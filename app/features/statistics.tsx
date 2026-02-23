
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useGamification } from '../../hooks/useGamification';
import { featureStyles as styles } from '../../styles/feature.styles';

export default function StatisticsScreen() {
    const router = useRouter();
    const { completedGoalsCount, completionRate } = useGamification();
    
    const stats = [
        { label: 'Çözülen Deneme', value: '15', color: '#FF6B6B' },
        { label: 'Pomodoro Süresi', value: '320 dk', color: '#4ECDC4' },
        { label: 'Tamamlanan Görev', value: completedGoalsCount.toString(), color: '#FFE66D' },
        { label: 'Haftalık Ortalama', value: `%${completionRate}`, color: '#1A535C' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>İstatistikler</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.summaryContainer}>
                    <Text style={styles.subtitle}>Genel Durum</Text>
                    <View style={styles.grid}>
                        {stats.map((stat, index) => (
                            <View key={index} style={[styles.statBox, { borderLeftColor: stat.color, borderLeftWidth: 4 }]}>
                                <Text style={styles.statValue}>{stat.value}</Text>
                                <Text style={styles.statLabel}>{stat.label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.chartContainer}>
                    <Text style={styles.subtitle}>Haftalık İlerleme</Text>
                    <View style={styles.chartPlaceholder}>
                        <Text style={styles.placeholderText}>Grafik verisi yükleniyor...</Text>
                        <Ionicons name="bar-chart-outline" size={64} color="#444" />
                    </View>
                </View>

                <TouchableOpacity 
                    style={[styles.ttsButton, { marginTop: 20, backgroundColor: '#FFD700' }]} 
                    onPress={() => router.push('/features/leaderboard')}
                >
                    <Ionicons name="trophy" size={24} color="#000" />
                    <Text style={[styles.ttsButtonText, { color: '#000' }]}>Liderlik Tablosunu Gör</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

