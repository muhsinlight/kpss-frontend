import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Text,
    TouchableOpacity,
    View,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';

interface Lesson {
    id: number;
    key: string;
    displayName: string;
    questionCount: number;
    topicCount?: number;
}

export default function LessonsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [pinnedIds, setPinnedIds] = useState<number[]>([]);

    const STORAGE_KEY = '@user_pinned_lessons';

    const loadPinned = useCallback(async () => {
        try {
            const saved = await AsyncStorage.getItem(STORAGE_KEY);
            if (saved) {
                setPinnedIds(JSON.parse(saved));
            }
        } catch (e) {
            // Ignore
        }
    }, []);

    const savePinned = async (newPinned: number[]) => {
        try {
            setPinnedIds(newPinned);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newPinned));
        } catch (e) {
            // Ignore
        }
    };

    const sortLessons = useCallback((lessonList: Lesson[]) => {
        return lessonList; // Grid will only show unpinned lessons
    }, []);

    const fetchLessons = useCallback(async () => {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL;
        try {
            const response = await fetch(`${apiUrl}/lessons`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            
            if (response.ok) {
                const result = await response.json();
                
                const rawData = Array.isArray(result) ? result : (result.data || []);
                
                const filtered = rawData.filter((l: Lesson) => {
                    const name = l.displayName?.toLowerCase() || '';
                    return !name.includes('genel yetenek') && !name.includes('genel kültür');
                });
                
                
                setLessons(sortLessons(filtered));
            } else {
                setLessons([]);
            }
        } catch (error) {
            setLessons([]);
        }
    }, [token]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadPinned();
        await fetchLessons();
        setRefreshing(false);
    }, [fetchLessons, loadPinned]);

    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            await loadPinned();
            await fetchLessons();
            setIsLoading(false);
        };
        init();
    }, [fetchLessons, loadPinned]);

    const togglePin = async (lessonId: number) => {
        const isPinned = pinnedIds.includes(lessonId);
        const newPinned = isPinned 
            ? pinnedIds.filter(id => id !== lessonId)
            : [...pinnedIds, lessonId];
        await savePinned(newPinned);
    };

    const renderLesson = ({ item }: { item: Lesson }) => {
        const isPinned = pinnedIds.includes(item.id);
        return (
            <TouchableOpacity 
                style={styles.lessonCard}
                onPress={() => router.push({
                    pathname: '/features/topics',
                    params: { lessonId: item.id, lessonName: item.displayName }
                })}
            >
                <TouchableOpacity 
                    style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}
                    onPress={() => togglePin(item.id)}
                >
                    <Ionicons name={isPinned ? "pin" : "pin-outline"} size={16} color={isPinned ? "#6C63FF" : "#555"} />
                </TouchableOpacity>
                <View style={styles.lessonIconWrap}>
                    <Ionicons name="book" size={24} color="#6C63FF" />
                </View>
                <Text style={styles.lessonName}>{item.displayName}</Text>
                <Text style={styles.lessonStats}>{item.topicCount ?? item.questionCount} Konu</Text>
            </TouchableOpacity>
        );
    };

    const renderHeader = () => {
        const pinnedLessons = lessons.filter(l => pinnedIds.includes(l.id));
        
        return (
            <View style={{ marginBottom: 20 }}>
                {pinnedLessons.length > 0 && (
                    <View style={{ marginBottom: 25 }}>
                        <Text style={{ color: '#6C63FF', fontSize: 13, fontWeight: '800', textTransform: 'uppercase', marginBottom: 15, letterSpacing: 1 }}>Sabitlenen Dersler</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                            {pinnedLessons.map(lesson => (
                                <TouchableOpacity 
                                    key={lesson.id}
                                    style={{ 
                                        width: 140, 
                                        backgroundColor: 'rgba(108, 99, 255, 0.1)', 
                                        borderRadius: 20, 
                                        padding: 20, 
                                        borderWidth: 1, 
                                        borderColor: 'rgba(108, 99, 255, 0.3)',
                                        alignItems: 'center'
                                    }}
                                    onPress={() => router.push({
                                        pathname: '/features/topics',
                                        params: { lessonId: lesson.id, lessonName: lesson.displayName }
                                    })}
                                >
                                    <TouchableOpacity 
                                        style={{ position: 'absolute', top: 8, right: 8 }}
                                        onPress={() => togglePin(lesson.id)}
                                    >
                                        <Ionicons name="pin" size={14} color="#6C63FF" />
                                    </TouchableOpacity>
                                    <View style={[styles.lessonIconWrap, { backgroundColor: 'rgba(255,255,255,0.05)', marginBottom: 10 }]}>
                                        <Ionicons name="star" size={20} color="#6C63FF" />
                                    </View>
                                    <Text style={[styles.lessonName, { fontSize: 14 }]} numberOfLines={1}>{lesson.displayName}</Text>
                                    <Text style={styles.lessonStats}>{lesson.topicCount ?? lesson.questionCount} Konu</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}
                <Text style={{ color: '#888', fontSize: 13, fontWeight: '800', textTransform: 'uppercase', marginBottom: 15, letterSpacing: 1 }}>Tüm Dersler</Text>
            </View>
        );
    };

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
                    data={lessons.filter(l => !pinnedIds.includes(l.id))}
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
