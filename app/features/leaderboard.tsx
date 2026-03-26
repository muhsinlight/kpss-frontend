
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
            if (response.ok) {
                const result = await response.json();
                if (result.status === 'success') {
                    setUsers(result.data);
                    setIsLoading(false);
                    return;
                }
            }
        } catch (error) {
            console.error('Fetch leaderboard error:', error);
        }

        // Fallback data
        setUsers([
            { id: '1', username: 'AyşeDemir', level: 12, xp: 12450 },
            { id: '2', username: 'MehmetKaya', level: 11, xp: 11200 },
            { id: '3', username: 'FatmaÖz', level: 10, xp: 10500 },
            { id: '4', username: 'AhmetYılmaz', level: 9, xp: 9800 },
            { id: '5', username: 'ZeynepAk', level: 8, xp: 8700 },
            { id: '6', username: 'AliYıldız', level: 7, xp: 7600 },
        ]);
        setIsLoading(false);
    };


    const renderUser = ({ item, index }: { item: LeaderboardUser, index: number }) => {
        const isMe = item.id === currentUser?.id;
        const rank = index + 1;
        
        const getRankColor = () => {
            if (rank === 1) return '#FFD700';
            if (rank === 2) return '#C0C0C0';
            if (rank === 3) return '#CD7F32';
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
