import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer } from 'expo-audio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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
import { TopicNote } from '../../types/lessons.types';

import { useQuery } from '@tanstack/react-query';

export default function NoteScreen() {
    const router = useRouter();
    const { topicId, topicName } = useLocalSearchParams();
    const { token, user } = useAuth();

    const [isSpeaking, setIsSpeaking] = useState(false);
    const [player, setPlayer] = useState<any>(null);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [audioTier, setAudioTier] = useState<'standard' | 'premium' | null>(null);

    // TanStack Query for fetching note
    const { data: topic, isLoading } = useQuery<TopicNote>({
        queryKey: ['topic-note', topicId],
        queryFn: async () => {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/topic/${topicId}/note`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                return {
                    id: Number(topicId),
                    name: topicName as string || 'Konu Özeti',
                    note: `${topicName} konusu için özet hazırlanıyor veya şu an sunucuya erişilemiyor. Lütfen internet bağlantınızı kontrol edip tekrar deneyiniz. Bu bir test görünümüdür.`,
                    isVerified: false
                };
            }
            return await response.json();
        },
        enabled: !!token && !!topicId,
    });

    useEffect(() => {
        return () => {
            if (Platform.OS === 'web') {
                window.speechSynthesis.cancel();
            }
            if (player) {
                player.pause();
            }
        };
    }, [player]);

    const getFormattedText = (content: string | undefined): string => {
        if (!content) return '';
        try {
            const parsed = JSON.parse(content);
            if (Array.isArray(parsed)) {
                return parsed.join('\n\n');
            }
        } catch (e) {}
        return content;
    };

    const mainContent = topic?.note || topic?.definition || '';
    const displayNote = getFormattedText(mainContent);

    const handleSpeak = async () => {
        if (isSpeaking) {
            if (Platform.OS === 'web') window.speechSynthesis.cancel();
            if (player) {
                player.pause();
                setPlayer(null);
            }
            setIsSpeaking(false);
            return;
        }

        let audioUrl = topic?.audioUrl;
        if (!audioUrl) {
            try {
                const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/topic/${topicId}/audio`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    audioUrl = data.audioUrl;
                    setAudioTier(data.tier);
                }
            } catch (error) {
                console.error('Audio fetch error:', error);
            }
        }

        if (audioUrl) {
            try {
                const proxiedUrl = `${process.env.EXPO_PUBLIC_API_URL}/lessons/proxy-audio?url=${encodeURIComponent(audioUrl)}`;
                const newPlayer = createAudioPlayer(proxiedUrl);
                newPlayer.playbackRate = playbackRate;
                newPlayer.addListener('playbackStatusUpdate', (status: any) => {
                    if (status.didJustFinish) {
                        setIsSpeaking(false);
                        setPlayer(null);
                    }
                });
                newPlayer.play();
                setPlayer(newPlayer);
                setIsSpeaking(true);
                return;
            } catch (error) {
                console.error('Playback error:', error);
            }
        }

        if (Platform.OS === 'web') {
            const textToSpeak = displayNote + (topic?.summary ? '\n\nÖzet: ' + getFormattedText(topic.summary) : '');
            if (!textToSpeak) return;
            const synth = window.speechSynthesis;
            const utterance = new SpeechSynthesisUtterance(textToSpeak);
            utterance.lang = 'tr-TR';
            utterance.rate = 1.0;
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);
            synth.speak(utterance);
        } else {
            Alert.alert("Bilgi", "Bu konu için henüz hazır bir ses kaydı bulunmamaktadır.");
        }
    };

    const togglePlaybackRate = async () => {
        const rates = [1.0, 1.25, 1.5, 2.0];
        const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
        setPlaybackRate(nextRate);
        if (player) {
            player.playbackRate = nextRate;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.header, { marginBottom: 10 }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color="#FFF" />
                </TouchableOpacity>
                <View style={styles.noteHeaderInfo}>
                    <Text style={[styles.title, { fontSize: 20 }]} numberOfLines={1}>{topicName || 'Ders Notu'}</Text>
                    <Text style={styles.noteHeaderSubtitle}>Konu Anlatımı & Özet</Text>
                </View>
            </View>
            
            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.noteContentCard}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <View>
                                <Text style={styles.noteSubtitleText}>Konu Özeti</Text>
                                <View style={styles.noteSubtitleUnderline} />
                            </View>
                            {topic?.isVerified && (
                                <View style={styles.verifiedBadge}>
                                    <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" />
                                    <Text style={styles.verifiedBadgeText}>AI DOĞRULANDI</Text>
                                </View>
                            )}
                        </View>
                        
                        <Text style={styles.mainNoteText}>{displayNote || 'İçerik bulunamadı.'}</Text>

                        {topic?.keyPoints && topic.keyPoints.length > 0 && (
                            <View style={styles.mathKeyPoints}>
                                <Text style={{ color: '#4ECDC4', fontWeight: 'bold', marginBottom: 10 }}>Püf Noktalar</Text>
                                {topic.keyPoints.map((point, idx) => (
                                    <View key={idx} style={{ flexDirection: 'row', gap: 8, marginBottom: 5 }}>
                                        <Text style={{ color: '#4ECDC4' }}>•</Text>
                                        <Text style={{ color: '#DDD', flex: 1 }}>{point}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {topic?.example && (
                            <View style={styles.mathExample}>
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

                        {topic?.summary && (
                            <View style={{ marginTop: 20 }}>
                                <Text style={{ color: '#FFF', fontWeight: 'bold', marginBottom: 5 }}>Özet</Text>
                                <Text style={styles.noteText}>{getFormattedText(topic.summary)}</Text>
                            </View>
                        )}
                    </View>

                    {displayNote ? (
                        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                            <TouchableOpacity 
                                style={[styles.ttsButton, { flex: 1 }, isSpeaking && { backgroundColor: '#FF6B6B' }]} 
                                onPress={handleSpeak}
                            >
                                <Ionicons name={isSpeaking ? "stop-circle" : "volume-high"} size={24} color="#FFF" />
                                <Text style={styles.ttsButtonText}>
                                    {isSpeaking ? "Durdur" : "Notu Dinle"}
                                </Text>
                                {(user?.isPremium || audioTier === 'premium') && (
                                    <View style={{ backgroundColor: '#FFD700', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 }}>
                                        <Text style={{ color: '#000', fontSize: 10, fontWeight: 'bold' }}>PRO</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={[styles.ttsButton, { width: 80, backgroundColor: 'rgba(255,255,255,0.1)' }]} 
                                onPress={togglePlaybackRate}
                            >
                                <Text style={[styles.ttsButtonText, { fontSize: 14 }]}>{playbackRate}x</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null}

                    <View style={styles.systemInfoBox}>
                        <Text style={styles.systemInfoText}>
                            {user?.isPremium 
                                ? "✨ Premium üyesiniz. En yüksek kalitede AI ses motoru (Fish Speech) kullanılmaktadır." 
                                : (topic?.isVerified ? "Bu içerik müfredata uygun olarak doğrulanmıştır." : "Bu not KPSS müfredatına uygun olarak AI tarafından üretilmiştir.")}
                        </Text>
                    </View>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}
