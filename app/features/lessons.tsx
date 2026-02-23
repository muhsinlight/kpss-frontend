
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

interface Lesson {
    id: number;
    key: string;
    displayName: string;
    questionCount: number;
}

export default function LessonsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchLessons();
    }, []);

    const fetchLessons = async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (response.ok) {
                setLessons(result);
            }
        } catch (error) {
            console.error('Fetch lessons error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderLesson = ({ item }: { item: Lesson }) => (
        <TouchableOpacity 
            style={[styles.statBox, { borderLeftColor: '#6C63FF', borderLeftWidth: 4, marginBottom: 12 }]}
            onPress={() => router.push({
                pathname: '/features/topics',
                params: { lessonId: item.id, lessonName: item.displayName }
            })}
        >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                    <Text style={styles.statValue}>{item.displayName}</Text>
                    <Text style={styles.statLabel}>{item.questionCount} Soru</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#6C63FF" />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Ders Notları</Text>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={lessons}
                    renderItem={renderLesson}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20 }}>Ders bulunamadı.</Text>}
                />
            )}
        </SafeAreaView>
    );
}
