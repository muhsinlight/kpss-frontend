
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
            if (response.ok) {
                const result = await response.json();
                setTopics(result);
                setIsLoading(false);
                return;
            }
        } catch (error) {
            console.error('Fetch topics error:', error);
        }


        // Fallback data
        setTopics([
            { id: 1, name: `${lessonName} - Giriş` },
            { id: 2, name: `${lessonName} - Temel Kavramlar` },
            { id: 3, name: `${lessonName} - İleri Seviye` },
            { id: 4, name: 'Genel Tekrar' }
        ]);
        setIsLoading(false);
    };


    const renderTopic = ({ item }: { item: Topic }) => (
        <TouchableOpacity 
            style={{
                backgroundColor: '#1E1E24',
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                width: '48%',
                minHeight: 100,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#2A2A35',
            }}
            onPress={() => router.push({
                pathname: '/features/note',
                params: { topicId: item.id, topicName: item.name }
            })}
        >
            <View style={{ 
                width: 36, 
                height: 36, 
                borderRadius: 18, 
                backgroundColor: 'rgba(78, 205, 196, 0.1)', 
                justifyContent: 'center', 
                alignItems: 'center',
                marginBottom: 8
            }}>
                <Ionicons name="document-text" size={18} color="#4ECDC4" />
            </View>
            <Text style={{ 
                color: '#FFF', 
                fontSize: 13, 
                fontWeight: '700', 
                textAlign: 'center' 
            }} numberOfLines={2}>
                {item.name}
            </Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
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
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: 'space-between' }}
                    contentContainerStyle={[styles.content, { paddingBottom: 40 }]}
                    ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20 }}>Konu bulunamadı.</Text>}
                />
            )}
        </SafeAreaView>
    );
}
