import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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
    const [showCreateNote, setShowCreateNote] = useState(false);
    const [noteTitle, setNoteTitle] = useState('');
    const [noteContent, setNoteContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const fetchLessons = useCallback(async () => {
        try {
            const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/lessons`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const result = await response.json();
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
        setLessons([
            { id: 3, key: 'egitim-bilimleri', displayName: 'Eğitim Bilimleri', questionCount: 450 },
            { id: 4, key: 'oabt', displayName: 'ÖABT', questionCount: 300 }
        ]);
        setIsLoading(false);
    }, [token]);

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
                setNoteTitle('');
                setNoteContent('');
                Alert.alert('Başarılı', 'Notunuz kaydedildi.');
            }
        } catch (e) {
            Alert.alert('Hata', 'Not kaydedilemedi.');
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        fetchLessons();
    }, [fetchLessons]);

    const renderLesson = ({ item }: { item: Lesson }) => (
        <TouchableOpacity 
            style={styles.lessonCard}
            onPress={() => router.push({
                pathname: '/features/topics',
                params: { lessonId: item.id, lessonName: item.displayName }
            })}
        >
            <View style={styles.lessonIconWrap}>
                <Ionicons name="book" size={24} color="#6C63FF" />
            </View>
            <Text style={styles.lessonName}>{item.displayName}</Text>
            <Text style={styles.lessonStats}>{item.questionCount} Soru</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.p8}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Ders Notları</Text>
            </View>
            {isLoading ? (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                </View>
            ) : (
                <FlatList
                    data={lessons}
                    renderItem={renderLesson}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={<Text style={styles.emptyTextMargin}>Ders bulunamadı.</Text>}
                />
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
