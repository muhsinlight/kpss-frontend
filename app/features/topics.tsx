
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

    useEffect(() => {
        fetchTopics();
    }, []);

    const fetchTopics = async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/${lessonId}/topics`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (response.ok) {
                setTopics(result);
            }
        } catch (error) {
            console.error('Fetch topics error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderTopic = ({ item }: { item: Topic }) => (
        <TouchableOpacity 
            style={[styles.statBox, { borderLeftColor: '#4ECDC4', borderLeftWidth: 4, marginBottom: 10 }]}
            onPress={() => router.push({
                pathname: '/features/note',
                params: { topicId: item.id, topicName: item.name }
            })}
        >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.statValue, { fontSize: 16 }]}>{item.name}</Text>
                <Ionicons name="book-outline" size={20} color="#4ECDC4" />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>{lessonName || 'Konular'}</Text>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#4ECDC4" />
                </View>
            ) : (
                <FlatList
                    data={topics}
                    renderItem={renderTopic}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20 }}>Konu bulunamadı.</Text>}
                />
            )}
        </SafeAreaView>
    );
}
