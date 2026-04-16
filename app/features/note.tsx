import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';

interface TopicNote {
    id: number;
    name: string;
    note?: string; // Standard topic
    definition?: string; // MathTopic
    keyPoints?: string[]; // MathTopic
    summary?: string; // MathTopic
    example?: {
        question: string;
        options: string[];
        explanation: Record<string, string>;
    };
    isVerified: boolean;
}

export default function NoteScreen() {
    const router = useRouter();
    const { topicId, topicName } = useLocalSearchParams();
    const { token } = useAuth();
    const [topic, setTopic] = useState<TopicNote | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const fetchNote = useCallback(async () => {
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
        setTopic({
            id: Number(topicId),
            name: topicName as string || 'Konu Özeti',
            note: `${topicName} konusu için özet hazırlanıyor veya şu an sunucuya erişilemiyor. Lütfen internet bağlantınızı kontrol edip tekrar deneyiniz. Bu bir test görünümüdür.`,
            isVerified: false
        });
        setIsLoading(false);
    }, [token, topicId, topicName]);

    useEffect(() => {
        fetchNote();
        return () => {
            if (Platform.OS === 'web') {
                window.speechSynthesis.cancel();
            }
        };
    }, [fetchNote]);

    const getFormattedText = (content: string | undefined): string => {
        if (!content) return '';
        try {
            // Check if it's a JSON stringified array (your previous format)
            const parsed = JSON.parse(content);
            if (Array.isArray(parsed)) {
                return parsed.join('\n\n');
            }
        } catch (e) {
            // Regular text
        }
        return content;
    };

    const mainContent = topic?.note || topic?.definition || '';
    const displayNote = getFormattedText(mainContent);

    const handleSpeak = () => {
        const textToSpeak = displayNote + (topic?.summary ? '\n\nÖzet: ' + getFormattedText(topic.summary) : '');
        if (!textToSpeak) return;

        if (Platform.OS === 'web') {
            const synth = window.speechSynthesis;
            if (isSpeaking) {
                synth.cancel();
                setIsSpeaking(false);
                return;
            }
            const utterance = new SpeechSynthesisUtterance(textToSpeak);
            utterance.lang = 'tr-TR';
            utterance.rate = 1.0;
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);
            synth.speak(utterance);
        } else {
            Alert.alert("Bilgi", "Sesli okuma özelliği şu an sadece web tarayıcısında desteklenmektedir.");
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
                        
                        {/* Main Note / Definition */}
                        <Text style={styles.noteText}>{displayNote || 'İçerik bulunamadı.'}</Text>

                        {/* Math Specific: Key Points */}
                        {topic?.keyPoints && topic.keyPoints.length > 0 && (
                            <View style={{ marginTop: 20, padding: 15, backgroundColor: 'rgba(78, 205, 196, 0.1)', borderRadius: 10 }}>
                                <Text style={{ color: '#4ECDC4', fontWeight: 'bold', marginBottom: 10 }}>Püf Noktalar</Text>
                                {topic.keyPoints.map((point, idx) => (
                                    <View key={idx} style={{ flexDirection: 'row', gap: 8, marginBottom: 5 }}>
                                        <Text style={{ color: '#4ECDC4' }}>•</Text>
                                        <Text style={{ color: '#DDD', flex: 1 }}>{point}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Math Specific: Example */}
                        {topic?.example && (
                            <View style={{ marginTop: 20, padding: 15, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 10, borderLeftWidth: 3, borderLeftColor: '#6C63FF' }}>
                                <Text style={{ color: '#6C63FF', fontWeight: 'bold', marginBottom: 10 }}>Örnek Soru</Text>
                                <Text style={{ color: '#FFF', marginBottom: 10 }}>{topic.example.question}</Text>
                                {topic.example.options && Array.isArray(topic.example.options) && topic.example.options.map((opt, idx) => (
                                    <Text key={idx} style={{ color: '#AAA', marginLeft: 10, marginBottom: 4 }}>{opt}</Text>
                                ))}
                                {topic.example.explanation && (
                                    <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' }}>
                                        <Text style={{ color: '#6C63FF', fontSize: 12, fontWeight: 'bold' }}>Çözüm:</Text>
                                        <Text style={{ color: '#BBB', fontSize: 13 }}>
                                            {typeof topic.example.explanation === 'string' 
                                                ? topic.example.explanation 
                                                : Object.values(topic.example.explanation || {}).join(' ')}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* Math Specific: Summary */}
                        {topic?.summary && (
                            <View style={{ marginTop: 20 }}>
                                <Text style={{ color: '#FFF', fontWeight: 'bold', marginBottom: 5 }}>Özet</Text>
                                <Text style={styles.noteText}>{getFormattedText(topic.summary)}</Text>
                            </View>
                        )}
                    </View>

                    {displayNote ? (
                        <TouchableOpacity 
                            style={[styles.ttsButton, isSpeaking && { backgroundColor: '#FF6B6B' }]} 
                            onPress={handleSpeak}
                        >
                            <Ionicons name={isSpeaking ? "stop-circle" : "volume-high"} size={24} color="#FFF" />
                            <Text style={styles.ttsButtonText}>
                                {isSpeaking ? "Dinlemeyi Durdur" : "Notu Dinle (Sesli)"}
                            </Text>
                        </TouchableOpacity>
                    ) : null}

                    <View style={{ marginTop: 30, padding: 20, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                        <Text style={{ color: '#666', fontSize: 13, fontStyle: 'italic', textAlign: 'center' }}>
                            {topic?.isVerified ? "Bu içerik müfredata uygun olarak doğrulanmıştır." : "Bu not KPSS müfredatına uygun olarak AI tarafından üretilmiştir."}
                        </Text>
                    </View>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}
