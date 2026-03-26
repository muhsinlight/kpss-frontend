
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
            style={{
                backgroundColor: '#1E1E24',
                borderRadius: 20,
                padding: 20,
                marginBottom: 15,
                width: '48%',
                aspectRatio: 1,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#2A2A35',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 5,
            }}
            onPress={() => router.push({
                pathname: '/features/topics',
                params: { lessonId: item.id, lessonName: item.displayName }
            })}
        >
            <View style={{ 
                width: 50, 
                height: 50, 
                borderRadius: 25, 
                backgroundColor: 'rgba(108, 99, 255, 0.15)', 
                justifyContent: 'center', 
                alignItems: 'center',
                marginBottom: 12
            }}>
                <Ionicons name="book" size={24} color="#6C63FF" />
            </View>
            <Text style={{ 
                color: '#FFF', 
                fontSize: 16, 
                fontWeight: '800', 
                textAlign: 'center',
                marginBottom: 4 
            }}>{item.displayName}</Text>
            <Text style={{ 
                color: '#888', 
                fontSize: 12, 
                fontWeight: '600' 
            }}>{item.questionCount} Soru</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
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
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: 'space-between' }}
                    contentContainerStyle={[styles.content, { paddingBottom: 40 }]}
                    ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20 }}>Ders bulunamadı.</Text>}
                />
            )}
        </SafeAreaView>
    );
}
