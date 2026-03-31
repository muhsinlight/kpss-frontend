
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
            if (response.ok) {
                const result = await response.json();
                // Filter out Genel Yetenek and Genel Kültür
                const filtered = result.filter((l: Lesson) => 
                    !l.displayName.toLowerCase().includes('genel yetenek') && 
                    !l.displayName.toLowerCase().includes('genel kültür')
                );
                setLessons(filtered);
                setIsLoading(false);
                return;
            }
        } catch (error) {
            console.error('Fetch lessons error:', error);
        }

        // Fallback data
        setLessons([
            { id: 3, key: 'egitim-bilimleri', displayName: 'Eğitim Bilimleri', questionCount: 450 },
            { id: 4, key: 'oabt', displayName: 'ÖABT', questionCount: 300 }
        ]);
        setIsLoading(false);
    };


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
            <Text style={styles.lessonStats}>{item.questionCount} Soru</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.p8}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Ders Notları</Text>
            </View>

            {isLoading ? (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={lessons}
                    renderItem={renderLesson}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={<Text style={styles.emptyTextMargin}>Ders bulunamadı.</Text>}
                />
            )}
        </SafeAreaView>
    );
}
