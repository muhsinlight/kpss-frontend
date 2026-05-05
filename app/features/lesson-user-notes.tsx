import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Text,
    TouchableOpacity,
    View,
    Modal,
    TextInput,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { featureStyles as styles } from '../../styles/feature.styles';
import { UserNote } from '../../types/notes.types';
import { AudioModule, createAudioPlayer, RecordingPresets, useAudioRecorder, useAudioRecorderState } from 'expo-audio';

export default function LessonUserNotesScreen() {
    const router = useRouter();
    const { lessonName } = useLocalSearchParams();
    const { token } = useAuth();
    const [notes, setNotes] = useState<UserNote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [player, setPlayer] = useState<any>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Note Creation States
    const [showCreateNote, setShowCreateNote] = useState(false);
    const [showRecording, setShowRecording] = useState(false);
    const [noteTitle, setNoteTitle] = useState('');
    const [noteContent, setNoteContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Recording Logic
    const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
    const recorderState = useAudioRecorderState(audioRecorder);

    const fetchNotes = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/notes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const result = await res.json();
                const allNotes = result.data || [];
                const filtered = allNotes.filter((n: UserNote) => 
                    n.title.startsWith(`[${lessonName}]`)
                ).sort((a: any, b: any) => 
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                setNotes(filtered);
            }
        } catch (e) {
            console.error('Fetch notes error:', e);
        } finally {
            setIsLoading(false);
        }
    }, [token, lessonName]);

    useEffect(() => {
        fetchNotes();
        return () => { if (player) player.pause(); };
    }, [fetchNotes]);

    const handleCreateNote = async () => {
        if (!noteTitle.trim() || !noteContent.trim()) {
            Alert.alert('Eksik Bilgi', 'Lütfen başlık ve içerik alanlarını doldurun.');
            return;
        }
        
        setIsSaving(true);
        try {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/notes`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    title: `[${lessonName}] ${noteTitle.trim()}`, 
                    content: noteContent.trim() 
                }),
            });
            if (res.ok) {
                setShowCreateNote(false);
                setNoteTitle('');
                setNoteContent('');
                fetchNotes();
                Alert.alert('Başarılı', 'Notunuz kaydedildi.');
            }
        } catch (e) {
            Alert.alert('Hata', 'Not kaydedilemedi.');
        } finally {
            setIsSaving(false);
        }
    };

    const startRecording = async () => {
        try {
            const status = await AudioModule.requestRecordingPermissionsAsync();
            if (!status.granted) {
                Alert.alert('İzin Gerekli', 'Sesli not kaydetmek için mikrofon izni gereklidir.');
                return;
            }
            await audioRecorder.prepareToRecordAsync();
            audioRecorder.record();
            setShowRecording(true);
        } catch (err) {
            Alert.alert('Hata', 'Ses kaydı başlatılamadı.');
        }
    };

    const stopRecording = async () => {
        if (!audioRecorder.isRecording) return;
        try {
            await audioRecorder.stop();
            const uri = audioRecorder.uri;
            setShowRecording(false);
            if (!uri) return;

            const title = `[${lessonName}] Sesli Not ${new Date().toLocaleString('tr-TR')}`;
            const formData = new FormData();
            formData.append('audio', { uri, type: 'audio/mp4', name: `voice_${Date.now()}.m4a` } as any);
            formData.append('title', title);

            setIsSaving(true);
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/notes/voice`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData,
            });

            if (res.ok) {
                fetchNotes();
                Alert.alert('Başarılı', 'Sesli not kaydedildi');
            }
        } catch (err) {
            Alert.alert('Hata', 'Sesli not yüklenemedi');
        } finally {
            setIsSaving(false);
        }
    };

    const deleteNote = (id: string, title: string) => {
        Alert.alert('Notu Sil', `"${title}" notunu silmek istediğinize emin misiniz?`, [
            { text: 'İptal', style: 'cancel' },
            {
                text: 'Sil', style: 'destructive', onPress: async () => {
                    try {
                        const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/notes/${id}`, {
                            method: 'DELETE',
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        if (res.ok) {
                            fetchNotes();
                        }
                    } catch (e) {
                        Alert.alert('Hata', 'Silinemedi');
                    }
                }
            },
        ]);
    };

    const playAudio = async (note: UserNote) => {
        if (player) {
            player.pause();
            setPlayer(null);
            setIsPlaying(false);
            return;
        }
        if (!note.audioUrl) return;
        try {
            const proxiedUrl = `${process.env.EXPO_PUBLIC_API_URL}/lessons/proxy-audio?url=${encodeURIComponent(note.audioUrl)}`;
            const newPlayer = createAudioPlayer(proxiedUrl);
            newPlayer.play();
            setPlayer(newPlayer);
            setIsPlaying(true);
        } catch (err) {
            Alert.alert('Hata', 'Ses oynatılamadı');
        }
    };

    const renderNote = ({ item }: { item: UserNote }) => (
        <View style={{ 
            backgroundColor: '#1E1E24', 
            borderRadius: 16, 
            padding: 16, 
            marginBottom: 12, 
            borderWidth: 1, 
            borderColor: '#2A2A35' 
        }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                    <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700' }}>
                        {item.title.replace(`[${lessonName}] `, '')}
                    </Text>
                    <Text style={{ color: '#888', fontSize: 13, marginTop: 4 }}>
                        {item.noteType === 'voice' ? 'Sesli Kayıt' : item.content}
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                    {item.noteType === 'voice' && (
                        <TouchableOpacity onPress={() => playAudio(item)} style={{ padding: 5 }}>
                            <Ionicons name={isPlaying ? "pause" : "play"} size={22} color="#FF6B6B" />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity onPress={() => deleteNote(item.id, item.title)} style={{ padding: 5 }}>
                        <Ionicons name="trash-outline" size={22} color="#555D7A" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.header, { justifyContent: 'space-between' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.p8}>
                        <Ionicons name="arrow-back" size={24} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.title}>{lessonName} - Notlarım</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 15 }}>
                    <TouchableOpacity onPress={startRecording} style={{ padding: 8, backgroundColor: 'rgba(255, 107, 107, 0.1)', borderRadius: 10 }}>
                        <Ionicons name="mic" size={20} color="#FF6B6B" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setShowCreateNote(true)} style={{ padding: 8, backgroundColor: 'rgba(108, 99, 255, 0.1)', borderRadius: 10 }}>
                        <Ionicons name="add" size={22} color="#6C63FF" />
                    </TouchableOpacity>
                </View>
            </View>

            {isLoading ? (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={notes}
                    renderItem={renderNote}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={[styles.content, { paddingBottom: 100 }]}
                    ListEmptyComponent={
                        <View style={{ alignItems: 'center', marginTop: 50 }}>
                            <Ionicons name="journal-outline" size={64} color="#2A2A35" />
                            <Text style={{ color: '#555D7A', marginTop: 16 }}>Bu ders için henüz notunuz bulunmuyor.</Text>
                        </View>
                    }
                />
            )}


            {/* Recording Overlay */}
            <Modal visible={showRecording} transparent animationType="fade">
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 30 }}>
                    <View style={{ backgroundColor: '#16182A', borderRadius: 28, padding: 36, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: '#22253A' }}>
                        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,107,107,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
                            <Ionicons name="mic" size={40} color="#FF6B6B" />
                        </View>
                        <Text style={{ color: '#fff', fontSize: 32, fontWeight: '300', marginBottom: 10 }}>
                            {Math.floor(recorderState.durationMillis / 60000).toString().padStart(2, '0')}:
                            {Math.floor((recorderState.durationMillis % 60000) / 1000).toString().padStart(2, '0')}
                        </Text>
                        <Text style={{ color: '#FF6B6B', fontWeight: 'bold', marginBottom: 30 }}>Kayıt Alınıyor...</Text>
                        <View style={{ flexDirection: 'row', gap: 20 }}>
                            <TouchableOpacity onPress={() => setShowRecording(false)} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#22253A', justifyContent: 'center', alignItems: 'center' }}>
                                <Ionicons name="close" size={24} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={stopRecording} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#FF6B6B', justifyContent: 'center', alignItems: 'center' }}>
                                <Ionicons name="checkmark" size={24} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Create Note Modal */}
            <Modal visible={showCreateNote} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Not Ekle</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Başlık (Örn: Önemli Formül)"
                            placeholderTextColor="#555D7A"
                            value={noteTitle}
                            onChangeText={setNoteTitle}
                        />
                        <TextInput
                            style={[styles.modalInput, styles.modalTextArea]}
                            placeholder="Notunuz..."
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
