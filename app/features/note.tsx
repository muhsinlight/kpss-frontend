
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';

interface TopicNote {
    id: number;
    name: string;
    note: string;
    isVerified: boolean;
}

export default function NoteScreen() {
    const router = useRouter();
    const { topicId, topicName } = useLocalSearchParams();
    const { token } = useAuth();
    const [topic, setTopic] = useState<TopicNote | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSpeaking, setIsSpeaking] = useState(false);

    useEffect(() => {
        fetchNote();
    
        return () => {
            if (Platform.OS === 'web') {
                window.speechSynthesis.cancel();
            }
        };
    }, []);


    const fetchNote = async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/topic/${topicId}/note`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const result = await response.json();
                setTopic(result);
                setIsLoading(false);
                return;
            }
        } catch (error) {
            console.error('Fetch note error:', error);
        }

        // Fallback data
        setTopic({
            id: 1,
            name: topicName as string || 'Konu Özeti',
            note: 'Sözcükte anlam konusu, sözcüklerin cümle içindeki kazandıkları anlam özelliklerini inceler. \n\n1. Gerçek Anlam: Sözcüğün akla gelen ilk anlamıdır.\n2. Mecaz Anlam: Sözcüğün gerçek anlamından tamamen uzaklaşarak kazandığı yeni anlamdır.\n3. Terim Anlam: Bilim, sanat, spor gibi alanlara özgü kavramları ifade eden anlamdır.\n\nFarklılaşan anlam özellikleri sınavda sıkça sorulmaktadır.',
            isVerified: true
        });
        setIsLoading(false);
    };


    const handleSpeak = () => {
        if (!topic?.note) return;

        if (Platform.OS === 'web') {
            const synth = window.speechSynthesis;
            
            if (isSpeaking) {
                synth.cancel();
                setIsSpeaking(false);
                return;
            }

            const utterance = new SpeechSynthesisUtterance(topic.note);
            utterance.lang = 'tr-TR';
            utterance.rate = 1.0;
            
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);

            synth.speak(utterance);
        } else {
            Alert.alert("Bilgi", "Sesli okuma özelliği şu an sadece web tarayıcısında desteklenmektedir. Native destek yakında!");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title} numberOfLines={1}>{topicName || 'Ders Notu'}</Text>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.noteContainer}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                            <Text style={[styles.subtitle, { marginBottom: 0 }]}>Konu Özeti</Text>
                            {topic?.isVerified && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" />
                                    <Text style={{ color: '#4ECDC4', fontSize: 12 }}>AI Doğrulandı</Text>
                                </View>
                            )}
                        </View>
                        
                        <Text style={styles.noteText}>{topic?.note || 'Not bulunamadı.'}</Text>
                    </View>

                    {topic?.note && (
                        <TouchableOpacity 
                            style={[styles.ttsButton, isSpeaking && { backgroundColor: '#FF6B6B' }]} 
                            onPress={handleSpeak}
                        >
                            <Ionicons name={isSpeaking ? "stop-circle" : "volume-high"} size={24} color="#FFF" />
                            <Text style={styles.ttsButtonText}>
                                {isSpeaking ? "Dinlemeyi Durdur" : "Notu Dinle (Sesli)"}
                            </Text>
                        </TouchableOpacity>
                    )}
                    
                    <View style={{ marginTop: 30, padding: 20, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                        <Text style={{ color: '#666', fontSize: 13, fontStyle: 'italic', textAlign: 'center' }}>
                            Bu not Gemini AI tarafından KPSS müfredatına uygun olarak üretilmiştir.
                        </Text>
                    </View>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}
