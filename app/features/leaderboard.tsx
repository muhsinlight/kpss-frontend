
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';

interface LeaderboardUser {
    id: string;
    username: string;
    level: number;
    xp: number;
}

export default function LeaderboardScreen() {
    const router = useRouter();
    const { token, user: currentUser } = useAuth();
    const [users, setUsers] = useState<LeaderboardUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/gamification/leaderboard`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (response.ok && result.status === 'success') {
                setUsers(result.data);
            }
        } catch (error) {
            console.error('Fetch leaderboard error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderUser = ({ item, index }: { item: LeaderboardUser, index: number }) => {
        const isMe = item.id === currentUser?.id;
        const rank = index + 1;
        
        // Medal colors for top 3
        const getRankColor = () => {
            if (rank === 1) return '#FFD700'; // Gold
            if (rank === 2) return '#C0C0C0'; // Silver
            if (rank === 3) return '#CD7F32'; // Bronze
            return '#333';
        };

        return (
            <View style={[
                styles.leaderboardItem, 
                isMe && { borderColor: '#6C63FF', borderWidth: 1 }
            ]}>
                <View style={[styles.rankBadge, { backgroundColor: getRankColor() }]}>
                    <Text style={styles.rankText}>{rank}</Text>
                </View>
                
                <View style={styles.leaderboardInfo}>
                    <Text style={styles.leaderboardName}>
                        {item.username} {isMe && '(Sen)'}
                    </Text>
                    <Text style={styles.leaderboardStats}>Seviye {item.level}</Text>
                </View>

                <View style={styles.xpBadge}>
                    <Text style={styles.xpBadgeText}>{item.xp} XP</Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Liderlik Tablosu</Text>
            </View>

            <View style={{ marginBottom: 20 }}>
                <Text style={{ color: '#888', textAlign: 'center' }}>
                    Tüm kullanıcılar arasındaki sıralaman. En iyiler burada!
                </Text>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={users}
                    renderItem={renderUser}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.content}
                />
            )}
        </SafeAreaView>
    );
}
