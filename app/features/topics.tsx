import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
    Modal,
    TextInput,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';

interface Topic {
    id: number;
    name: string;
}

export default function TopicsScreen() {
    const router = useRouter();
    const { lessonId, lessonName } = useLocalSearchParams();
    const { token } = useAuth();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const fetchTopics = useCallback(async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/${lessonId}/topics`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const result = await response.json();
                const rawData = Array.isArray(result) ? result : (result.data || []);
                setTopics(rawData);
                setIsLoading(false);
                return;
            }
        } catch (error) {
            console.error('Fetch topics error:', error);
        }
        setTopics([
            { id: 1, name: `${lessonName} - Giriş` },
            { id: 2, name: `${lessonName} - Temel Kavramlar` },
            { id: 3, name: `${lessonName} - İleri Seviye` },
            { id: 4, name: 'Genel Tekrar' }
        ]);
        setIsLoading(false);
    }, [token, lessonId, lessonName]);


    useEffect(() => {
        fetchTopics();
    }, [fetchTopics]);

    const renderTopic = ({ item }: { item: any }) => {
        if (item.isVirtual) {
            return (
                <TouchableOpacity 
                    style={[styles.topicCard, { backgroundColor: 'rgba(108, 99, 255, 0.1)', borderColor: '#6C63FF' }]}
                    onPress={() => router.push({
                        pathname: '/features/lesson-user-notes',
                        params: { lessonName: lessonName }
                    })}
                >
                    <View style={[styles.topicIconWrap, { backgroundColor: 'rgba(108, 99, 255, 0.2)' }]}>
                        <Ionicons name="folder" size={20} color="#6C63FF" />
                    </View>
                    <Text style={[styles.topicName, { color: '#6C63FF' }]} numberOfLines={2}>
                        Kendi Notlarım
                    </Text>
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity 
                style={styles.topicCard}
                onPress={() => router.push({
                    pathname: '/features/note',
                    params: { topicId: item.id, topicName: item.name }
                })}
            >
                <View style={styles.topicIconWrap}>
                    <Ionicons name="document-text" size={18} color="#4ECDC4" />
                </View>
                <Text style={styles.topicName} numberOfLines={2}>
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.p8}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>{lessonName || 'Konular'}</Text>
            </View>
            {isLoading ? (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#4ECDC4" />
                </View>
            ) : (
                <FlatList
                    data={[{ id: 'virtual-folder', name: 'Kendi Notlarım', isVirtual: true }, ...topics]}
                    renderItem={renderTopic}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={<Text style={styles.emptyTextMargin}>Konu bulunamadı.</Text>}
                />
            )}

        </SafeAreaView>
    );
}
