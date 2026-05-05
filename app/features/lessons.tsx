import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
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
    const [refreshing, setRefreshing] = useState(false);

    const fetchLessons = useCallback(async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const result = await response.json();
                const rawData = Array.isArray(result) ? result : (result.data || []);
                
                const filtered = rawData.filter((l: Lesson) => {
                    const name = l.displayName?.toLowerCase() || '';
                    return !name.includes('genel yetenek') && !name.includes('genel kültür');
                });
                
                if (filtered.length > 0) {
                    setLessons(filtered);
                    return;
                }
            }
        } catch (error) {
            console.error('Fetch lessons error:', error);
        }
        
        // Fallback data
        setLessons([
            { id: 3, key: 'egitim-bilimleri', displayName: 'Eğitim Bilimleri', questionCount: 450 },
            { id: 4, key: 'oabt', displayName: 'ÖABT', questionCount: 300 }
        ]);
    }, [token]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchLessons();
        setRefreshing(false);
    }, [fetchLessons]);

    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            await fetchLessons();
            setIsLoading(false);
        };
        init();
    }, [fetchLessons]);

    const renderLesson = ({ item }: { item: Lesson }) => (
        <TouchableOpacity 
            style={styles.lessonCard}
            onPress={() => router.push({
                pathname: '/features/topics',
                params: { lessonId: item.id, lessonName: item.displayName }
            })}
        >
            <View style={styles.lessonIconWrap}>
                <Ionicons name="book" size={24} color="#6C63FF" />
            </View>
            <Text style={styles.lessonName}>{item.displayName}</Text>
            <Text style={styles.lessonStats}>{item.questionCount} Konu</Text>
        </TouchableOpacity>
    );

    const renderHeader = () => (
        <View style={{ marginBottom: 15 }}>
            <Text style={{ color: '#8E94B0', fontSize: 13, fontWeight: '700', textTransform: 'uppercase', marginTop: 10, marginBottom: 15 }}>Dersler & Konular</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.p8}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Önemli Ders Konuları</Text>
            </View>
            
            {isLoading ? (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={lessons}
                    renderItem={renderLesson}
                    ListHeaderComponent={renderHeader}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.content}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    ListEmptyComponent={<Text style={styles.emptyTextMargin}>Ders bulunamadı.</Text>}
                />
            )}
        </SafeAreaView>
    );
}
