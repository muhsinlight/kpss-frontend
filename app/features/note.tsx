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
    audioUrl?: string;
}

export default function NoteScreen() {
    const router = useRouter();
    const { topicId, topicName } = useLocalSearchParams();
    const { token } = useAuth();
    const [topic, setTopic] = useState<TopicNote | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [player, setPlayer] = useState<any>(null);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [showCreateNote, setShowCreateNote] = useState(false);
    const [noteTitle, setNoteTitle] = useState(`${topicName} - `);
    const [noteContent, setNoteContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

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
            if (player) {
                player.pause();
            }
        };
    }, [fetchNote, player]);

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

    const handleSpeak = async () => {
        // If already speaking, stop it
        if (isSpeaking) {
            if (Platform.OS === 'web') {
                window.speechSynthesis.cancel();
            }
            if (player) {
                player.pause();
                setPlayer(null);
            }
            setIsSpeaking(false);
            return;
        }

        // 1. Try to use pre-generated Cloudflare R2 audio if available (Mobile & Web)
        let audioUrl = topic?.audioUrl;

        // If no audio URL yet, try to fetch/generate it from backend
        if (!audioUrl) {
            try {
                const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons/topic/${topicId}/audio`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    audioUrl = data.audioUrl;
                    // Update local topic state so we don't fetch again
                    if (topic) setTopic({ ...topic, audioUrl });
                }
            } catch (error) {
                console.error('Audio fetch error:', error);
            }
        }

        if (audioUrl) {
            try {
                // Use proxy to avoid SSL issues on Android/Native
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
                if (Platform.OS !== 'web') {
                    Alert.alert("Hata", "Ses dosyası oynatılamadı.");
                }
            }
        }

        // 2. Fallback to Web Speech Synthesis (only on Web)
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

    const handleCreateNote = async () => {
        if (!noteTitle.trim() || !noteContent.trim()) return;
        setIsSaving(true);
        try {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/notes`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: noteTitle.trim(),
                    content: noteContent.trim(),
                }),
            });
            if (res.ok) {
                setShowCreateNote(false);
                setNoteTitle(`${topicName} - `);
                setNoteContent('');
                Alert.alert('Başarılı', 'Notunuz kaydedildi.');
            }
        } catch (e) {
            Alert.alert('Hata', 'Not kaydedilemedi.');
        } finally {
            setIsSaving(false);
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
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { fontSize: 20 }]} numberOfLines={1}>{topicName || 'Ders Notu'}</Text>
                    <Text style={{ color: '#888', fontSize: 12 }}>Konu Anlatımı & Özet</Text>
                </View>
            </View>
            
            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={[styles.noteContainer, { backgroundColor: 'rgba(255,255,255,0.03)', borderTopWidth: 2, borderTopColor: '#6C63FF' }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <View>
                                <Text style={[styles.subtitle, { marginBottom: 2, color: '#6C63FF' }]}>Konu Özeti</Text>
                                <View style={{ height: 2, width: 30, backgroundColor: '#6C63FF', borderRadius: 1 }} />
                            </View>
                            {topic?.isVerified && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(78, 205, 196, 0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 }}>
                                    <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" />
                                    <Text style={{ color: '#4ECDC4', fontSize: 11, fontWeight: '700' }}>AI DOĞRULANDI</Text>
                                </View>
                            )}
                        </View>
                        
                        {/* Main Note / Definition */}
                        <Text style={[styles.noteText, { color: '#FFF', fontSize: 17, lineHeight: 28 }]}>{displayNote || 'İçerik bulunamadı.'}</Text>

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

                    <View style={{ marginTop: 30, padding: 20, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                        <Text style={{ color: '#666', fontSize: 13, fontStyle: 'italic', textAlign: 'center' }}>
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
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Not başlığı"
                            placeholderTextColor="#555D7A"
                            value={noteTitle}
                            onChangeText={setNoteTitle}
                        />
                        <TextInput
                            style={[styles.modalInput, styles.modalTextArea]}
                            placeholder="Notunuzu yazın..."
                            placeholderTextColor="#555D7A"
                            value={noteContent}
                            onChangeText={setNoteContent}
                            multiline
                            numberOfLines={6}
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.modalCancel} onPress={() => setShowCreateNote(false)}>
                                <Text style={styles.modalCancelText}>İptal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalConfirm} onPress={handleCreateNote} disabled={isSaving}>
                                {isSaving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.modalConfirmText}>Kaydet</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
