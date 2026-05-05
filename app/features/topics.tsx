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
    const [showCreateNote, setShowCreateNote] = useState(false);
    const [noteTitle, setNoteTitle] = useState(`${lessonName} - `);
    const [noteContent, setNoteContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const fetchTopics = useCallback(async () => {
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
        setTopics([
            { id: 1, name: `${lessonName} - Giriş` },
            { id: 2, name: `${lessonName} - Temel Kavramlar` },
            { id: 3, name: `${lessonName} - İleri Seviye` },
            { id: 4, name: 'Genel Tekrar' }
        ]);
        setIsLoading(false);
    }, [token, lessonId, lessonName]);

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
                setNoteTitle(`${lessonName} - `);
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
        fetchTopics();
    }, [fetchTopics]);

    const renderTopic = ({ item }: { item: Topic }) => (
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
                    data={topics}
                    renderItem={renderTopic}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={<Text style={styles.emptyTextMargin}>Konu bulunamadı.</Text>}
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
