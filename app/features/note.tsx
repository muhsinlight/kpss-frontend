import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, createAudioPlayer } from 'expo-audio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    Modal,
    TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';
import { TopicNote } from '../../types/lessons.types';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { noteSchema } from '../../utils/validation';

export default function NoteScreen() {
    const router = useRouter();
    const { topicId, topicName } = useLocalSearchParams();
    const { token } = useAuth();
    const queryClient = useQueryClient();

    const [isSpeaking, setIsSpeaking] = useState(false);
    const [player, setPlayer] = useState<any>(null);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [showCreateNote, setShowCreateNote] = useState(false);

    // TanStack Query for fetching note
    const { data: topic, isLoading, error } = useQuery<TopicNote>({
        queryKey: ['topic-note', topicId],
        queryFn: async () => {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/topic/${topicId}/note`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                // Fallback for demo/test purposes as in original code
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

    // React Hook Form with Yup for note creation
    const { control, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: yupResolver(noteSchema),
        defaultValues: {
            title: `${topicName} - `,
            content: '',
            lesson: 'KPSS', // Hidden or auto-filled
            topic: topicName as string,
        }
    });

    // TanStack Mutation for creating note
    const createNoteMutation = useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/notes`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error('Not kaydedilemedi.');
            return await res.json();
        },
        onSuccess: () => {
            setShowCreateNote(false);
            reset();
            Alert.alert('Başarılı', 'Notunuz kaydedildi.');
            queryClient.invalidateQueries({ queryKey: ['user-notes'] });
        },
        onError: (err: Error) => {
            Alert.alert('Hata', err.message);
        }
    });

    const handleCreateNote = (data: any) => {
        createNoteMutation.mutate(data);
    };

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
                newPlayer.addListener('playbackStatusUpdate', (status) => {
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
                        
                        {/* Main Note / Definition */}
                        <Text style={styles.mainNoteText}>{displayNote || 'İçerik bulunamadı.'}</Text>

                        {/* Math Specific: Key Points */}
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

                        {/* Math Specific: Example */}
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

                        {/* Math Specific: Summary */}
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
                            {topic?.isVerified ? "Bu içerik müfredata uygun olarak doğrulanmıştır." : "Bu not KPSS müfredatına uygun olarak AI tarafından üretilmiştir."}
                        </Text>
                    </View>
                </ScrollView>
            )}

            {/* FAB */}
            <TouchableOpacity 
                style={styles.fab} 
                onPress={() => setShowCreateNote(true)}
            >
                <Ionicons name="add" size={30} color="#FFF" />
            </TouchableOpacity>

            {/* Create Note Modal */}
            <Modal visible={showCreateNote} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Hızlı Not Ekle</Text>
                        
                        <Controller
                            control={control}
                            name="title"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput
                                    style={[styles.modalInput, errors.title && { borderColor: '#FF6B6B' }]}
                                    placeholder="Not başlığı"
                                    placeholderTextColor="#555D7A"
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                />
                            )}
                        />
                        {errors.title && <Text style={{ color: '#FF6B6B', fontSize: 12, marginBottom: 10 }}>{errors.title.message}</Text>}

                        <Controller
                            control={control}
                            name="content"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput
                                    style={[styles.modalInput, styles.modalTextArea, errors.content && { borderColor: '#FF6B6B' }]}
                                    placeholder="Notunuzu yazın..."
                                    placeholderTextColor="#555D7A"
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                    multiline
                                    numberOfLines={6}
                                />
                            )}
                        />
                        {errors.content && <Text style={{ color: '#FF6B6B', fontSize: 12, marginBottom: 10 }}>{errors.content.message}</Text>}

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.modalCancel} onPress={() => {
                                setShowCreateNote(false);
                                reset();
                            }}>
                                <Text style={styles.modalCancelText}>İptal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.modalConfirm} 
                                onPress={handleSubmit(handleCreateNote)} 
                                disabled={createNoteMutation.isPending}
                            >
                                {createNoteMutation.isPending ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.modalConfirmText}>Kaydet</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
