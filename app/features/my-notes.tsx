import { Ionicons } from '@expo/vector-icons';
import { AudioModule, createAudioPlayer, RecordingPresets, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { notesStyles as styles } from '../../styles/notes.styles';
import { NoteFolder, UserNote } from '../../types/notes.types';

const API = process.env.EXPO_PUBLIC_API_URL;

export default function MyNotesScreen() {
  const router = useRouter();
  const { token } = useAuth();

  // ─── State ─────────────────────────────────
  const [folders, setFolders] = useState<NoteFolder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modals
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateNote, setShowCreateNote] = useState(false);
  const [showNoteDetail, setShowNoteDetail] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showRecording, setShowRecording] = useState(false);

  // Form
  const [folderName, setFolderName] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [targetFolderId, setTargetFolderId] = useState<string | null>(null);
  const [importCode, setImportCode] = useState('');
  const [shareCode, setShareCode] = useState('');

  // Detail / Player
  const [selectedNote, setSelectedNote] = useState<UserNote | null>(null);
  const [player, setPlayer] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Recording (SDK 54 expo-audio)
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  // Saving indicator
  const [isSaving, setIsSaving] = useState(false);

  // ─── API Calls ─────────────────────────────
  const headers = useCallback(() => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }), [token]);

  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch(`${API}/notes/folders`, { headers: headers() });
      if (res.ok) {
        const result = await res.json();
        setFolders(result.data || []);
      }
    } catch (e) {
      console.error('Fetch folders error:', e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [headers]);

  useEffect(() => {
    fetchFolders();
    return () => {
      if (player) player.pause();
    };
  }, [fetchFolders]);

  // ─── Folder CRUD ───────────────────────────
  const createFolder = async () => {
    if (!folderName.trim()) return;
    setIsSaving(true);
    try {
      const res = await fetch(`${API}/notes/folders`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ name: folderName.trim() }),
      });
      if (res.ok) {
        setShowCreateFolder(false);
        setFolderName('');
        fetchFolders();
      }
    } catch (e) {
      Alert.alert('Hata', 'Klasör oluşturulamadı');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteFolder = (id: string, name: string) => {
    Alert.alert('Klasörü Sil', `"${name}" klasörünü ve içindeki tüm notları silmek istediğinize emin misiniz?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil', style: 'destructive', onPress: async () => {
          try {
            await fetch(`${API}/notes/folders/${id}`, { method: 'DELETE', headers: headers() });
            fetchFolders();
          } catch { Alert.alert('Hata', 'Silinemedi'); }
        }
      },
    ]);
  };

  // ─── Note CRUD ─────────────────────────────
  const createNote = async () => {
    if (!noteTitle.trim() || !noteContent.trim()) return;
    setIsSaving(true);
    try {
      const body: any = { title: noteTitle.trim(), content: noteContent.trim() };
      if (targetFolderId) body.folderId = targetFolderId;
      const res = await fetch(`${API}/notes`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setShowCreateNote(false);
        setNoteTitle('');
        setNoteContent('');
        setTargetFolderId(null);
        fetchFolders();
      }
    } catch (e) {
      Alert.alert('Hata', 'Not oluşturulamadı');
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
            await fetch(`${API}/notes/${id}`, { method: 'DELETE', headers: headers() });
            if (selectedNote?.id === id) {
              setShowNoteDetail(false);
              setSelectedNote(null);
            }
            fetchFolders();
          } catch { Alert.alert('Hata', 'Silinemedi'); }
        }
      },
    ]);
  };

  // ─── Share / Import ────────────────────────
  const shareNote = async (noteId: string) => {
    try {
      const res = await fetch(`${API}/notes/${noteId}/share`, {
        method: 'POST',
        headers: headers(),
      });
      if (res.ok) {
        const result = await res.json();
        setShareCode(result.data?.shareCode || '');
        setShowShareModal(true);
      }
    } catch {
      Alert.alert('Hata', 'Paylaşım kodu oluşturulamadı');
    }
  };

  const importNote = async () => {
    if (!importCode.trim()) return;
    setIsSaving(true);
    try {
      const res = await fetch(`${API}/notes/import`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ shareCode: importCode.trim() }),
      });
      if (res.ok) {
        setShowImportModal(false);
        setImportCode('');
        fetchFolders();
        Alert.alert('Başarılı', 'Not başarıyla içe aktarıldı');
      } else {
        Alert.alert('Hata', 'Geçersiz paylaşım kodu');
      }
    } catch {
      Alert.alert('Hata', 'Not içe aktarılamadı');
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Voice Recording ───────────────────────
  const startRecording = async () => {
    try {
      // Request permissions
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        Alert.alert('İzin Gerekli', 'Sesli not kaydetmek için mikrofon izni gereklidir.');
        return;
      }

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setShowRecording(true);
    } catch (err) {
      console.error('Recording error:', err);
      Alert.alert('Hata', 'Ses kaydı başlatılamadı. Lütfen mikrofon izinlerini kontrol edin.');
    }
  };

  const stopRecording = async () => {
    if (!audioRecorder.isRecording) return;
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      setShowRecording(false);

      if (!uri) {
        Alert.alert('Hata', 'Kayıt dosyası bulunamadı');
        return;
      }

      // Upload voice note
      const title = `Sesli Not ${new Date().toLocaleString('tr-TR')}`;
      const formData = new FormData();
      formData.append('audio', {
        uri,
        type: 'audio/mp4',
        name: `voice_${Date.now()}.m4a`,
      } as any);
      formData.append('title', title);

      setIsSaving(true);
      const res = await fetch(`${API}/notes/voice`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        fetchFolders();
        Alert.alert('Başarılı', 'Sesli not kaydedildi');
      } else {
        Alert.alert('Hata', 'Sesli not yüklenemedi');
      }
    } catch (err) {
      console.error('Stop recording error:', err);
      Alert.alert('Hata', 'Kayıt durdurulurken hata oluştu');
    } finally {
      setIsSaving(false);
    }
  };

  const cancelRecording = async () => {
    if (audioRecorder.isRecording) {
      try { await audioRecorder.stop(); } catch {}
    }
    setShowRecording(false);
  };

  // ─── Audio Player ──────────────────────────
  const playAudio = async (note: UserNote) => {
    if (player) {
      player.pause();
      setPlayer(null);
      setIsPlaying(false);
      if (selectedNote?.id === note.id) return; // Toggle off
    }

    if (!note.audioUrl) return;

    try {
      const proxiedUrl = `${API}/lessons/proxy-audio?url=${encodeURIComponent(note.audioUrl)}`;
      const newPlayer = createAudioPlayer(proxiedUrl);
      
      newPlayer.addListener('playbackStatusUpdate', (status: any) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setPlayer(null);
        }
      });

      newPlayer.play();
      setPlayer(newPlayer);
      setIsPlaying(true);
      setSelectedNote(note);
    } catch (err) {
      console.error('Playback error:', err);
      Alert.alert('Hata', 'Ses oynatılamadı');
    }
  };

  // ─── View Note Detail ──────────────────────
  const openNote = (note: UserNote) => {
    setSelectedNote(note);
    setShowNoteDetail(true);
  };

  // ─── Helpers ───────────────────────────────
  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // ─── Flatten folders+notes for display ─────
  const allItems: { type: 'folder' | 'note'; data: any; folderId?: string }[] = [];
  folders.forEach(folder => {
    allItems.push({ type: 'folder', data: folder });
    folder.notes?.forEach(note => {
      allItems.push({ type: 'note', data: note, folderId: folder.id });
    });
  });

  // ─── Render ────────────────────────────────
  const renderFolderItem = (folder: NoteFolder) => {
    const noteCount = folder.notes?.length || 0;
    const color = folder.name === 'Sesler' ? '#FF6B6B' : '#6C63FF';
    return (
      <View style={styles.folderCard}>
        <View style={[styles.folderIconWrap, { backgroundColor: `${color}18` }]}>
          <Ionicons name={folder.name === 'Sesler' ? 'mic' : 'folder'} size={22} color={color} />
        </View>
        <View style={styles.folderInfo}>
          <Text style={styles.folderName}>{folder.name}</Text>
          <Text style={styles.folderMeta}>{noteCount} not · {formatDate(folder.createdAt)}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteFolder(folder.id, folder.name)}>
          <Ionicons name="trash-outline" size={18} color="#555D7A" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderNoteItem = (note: UserNote) => {
    const isVoice = note.noteType === 'voice';
    const isCurrentlyPlaying = isPlaying && selectedNote?.id === note.id;

    return (
      <View style={[styles.noteCard, { marginLeft: 16 }]}>
        <TouchableOpacity 
          style={[styles.noteIconWrap, { backgroundColor: isVoice ? 'rgba(255, 107, 107, 0.12)' : 'rgba(78, 205, 196, 0.12)' }]}
          onPress={() => isVoice ? playAudio(note) : openNote(note)}
        >
          <Ionicons 
            name={isVoice ? (isCurrentlyPlaying ? 'pause' : 'play') : 'document-text'} 
            size={20} 
            color={isVoice ? '#FF6B6B' : '#4ECDC4'} 
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.noteInfo} onPress={() => openNote(note)} activeOpacity={0.7}>
          <Text style={styles.noteTitle} numberOfLines={1}>{note.title}</Text>
          <Text style={styles.noteMeta}>
            {isVoice ? 'Sesli Not' : (note.content?.slice(0, 50) + (note.content?.length > 50 ? '…' : ''))}
            {' · '}{formatDate(note.createdAt)}
          </Text>
          {note.isShared && (
            <View style={styles.sharedBadge}>
              <Text style={styles.sharedBadgeText}>Paylaşılmış</Text>
            </View>
          )}
        </TouchableOpacity>
        <View style={styles.noteActions}>
          <TouchableOpacity style={styles.noteActionBtn} onPress={() => shareNote(note.id)}>
            <Ionicons name="share-outline" size={18} color="#555D7A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.noteActionBtn} onPress={() => deleteNote(note.id, note.title)}>
            <Ionicons name="trash-outline" size={18} color="#555D7A" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notlarım</Text>
        <TouchableOpacity onPress={() => setShowImportModal(true)}>
          <Ionicons name="download-outline" size={24} color="#8E94B0" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      ) : allItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="journal-outline" size={64} color="#555D7A" />
          <Text style={styles.emptyText}>Henüz not eklemediniz</Text>
          <Text style={styles.emptySubText}>Aşağıdaki butonlarla not veya sesli kayıt ekleyin</Text>
        </View>
      ) : (
        <FlatList
          data={allItems}
          keyExtractor={(item, idx) => `${item.type}-${item.data.id}-${idx}`}
          contentContainerStyle={styles.scrollContent}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchFolders(); }}
          renderItem={({ item }) =>
            item.type === 'folder' ? renderFolderItem(item.data) : renderNoteItem(item.data)
          }
        />
      )}

      {/* FAB Buttons */}
      <View style={styles.fabRow}>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: '#FF6B6B' }]}
          onPress={startRecording}
        >
          <Ionicons name="mic" size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: '#4ECDC4' }]}
          onPress={() => setShowCreateNote(true)}
        >
          <Ionicons name="create" size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: '#6C63FF' }]}
          onPress={() => setShowCreateFolder(true)}
        >
          <Ionicons name="folder-open" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ─── Create Folder Modal ─────────────── */}
      <Modal visible={showCreateFolder} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Klasör</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Klasör adı"
              placeholderTextColor="#555D7A"
              value={folderName}
              onChangeText={setFolderName}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => { setShowCreateFolder(false); setFolderName(''); }}>
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={createFolder} disabled={isSaving}>
                {isSaving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.modalConfirmText}>Oluştur</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Create Note Modal ───────────────── */}
      <Modal visible={showCreateNote} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Not</Text>
            
            {/* Folder picker */}
            {folders.length > 0 && (
              <View style={{ marginBottom: 12 }}>
                <Text style={{ color: '#8E94B0', fontSize: 12, marginBottom: 8 }}>Klasör Seç (Opsiyonel)</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {folders.map(f => (
                    <TouchableOpacity
                      key={f.id}
                      onPress={() => setTargetFolderId(targetFolderId === f.id ? null : f.id)}
                      style={{
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: targetFolderId === f.id ? '#6C63FF' : '#22253A',
                      }}
                    >
                      <Text style={{ color: '#fff', fontSize: 13 }}>{f.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <TextInput
              style={styles.modalInput}
              placeholder="Not başlığı"
              placeholderTextColor="#555D7A"
              value={noteTitle}
              onChangeText={setNoteTitle}
              autoFocus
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
              <TouchableOpacity style={styles.modalCancel} onPress={() => {
                setShowCreateNote(false);
                setNoteTitle('');
                setNoteContent('');
                setTargetFolderId(null);
              }}>
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={createNote} disabled={isSaving}>
                {isSaving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.modalConfirmText}>Kaydet</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Note Detail Modal ───────────────── */}
      <Modal visible={showNoteDetail} animationType="slide">
        <SafeAreaView style={styles.detailContainer}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={() => { setShowNoteDetail(false); setSelectedNote(null); }}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.detailTitle} numberOfLines={1}>{selectedNote?.title}</Text>
            <TouchableOpacity onPress={() => selectedNote && shareNote(selectedNote.id)}>
              <Ionicons name="share-outline" size={24} color="#8E94B0" />
            </TouchableOpacity>
          </View>
          <View style={styles.detailContent}>
            {selectedNote?.noteType === 'voice' ? (
              <View style={styles.audioPlayerBar}>
                <TouchableOpacity style={styles.playBtn} onPress={() => selectedNote && playAudio(selectedNote)}>
                  <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#fff" />
                </TouchableOpacity>
                <View style={styles.audioInfo}>
                  <Text style={styles.audioTitle}>{selectedNote?.title}</Text>
                  <Text style={styles.audioDuration}>Sesli Not</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.detailText}>{selectedNote?.content}</Text>
            )}
          </View>
        </SafeAreaView>
      </Modal>

      {/* ─── Share Code Modal ────────────────── */}
      <Modal visible={showShareModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Not Paylaşım Kodu</Text>
            <View style={styles.shareCodeBox}>
              <Text style={styles.shareCodeLabel}>Bu kodu arkadaşınla paylaş</Text>
              <Text style={styles.shareCodeText}>{shareCode}</Text>
              <Text style={styles.shareCodeHint}>Arkadaşın {"\"Not İçe Aktar\""} bölümünden bu kodu girip notunu kopyalayabilir</Text>
            </View>
            <TouchableOpacity style={styles.modalConfirm} onPress={() => setShowShareModal(false)}>
              <Text style={styles.modalConfirmText}>Tamam</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Import Modal ────────────────────── */}
      <Modal visible={showImportModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Not İçe Aktar</Text>
            <Text style={{ color: '#8E94B0', fontSize: 14, marginBottom: 16 }}>
              Arkadaşının paylaştığı kodu girerek notunu kopyalayabilirsin.
            </Text>
            <TextInput
              style={[styles.modalInput, { textAlign: 'center', fontSize: 20, letterSpacing: 3, fontWeight: 'bold' }]}
              placeholder="Paylaşım Kodu"
              placeholderTextColor="#555D7A"
              value={importCode}
              onChangeText={setImportCode}
              autoCapitalize="characters"
              maxLength={8}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => { setShowImportModal(false); setImportCode(''); }}>
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={importNote} disabled={isSaving}>
                {isSaving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.modalConfirmText}>İçe Aktar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Voice Recording Overlay ─────────── */}
      <Modal visible={showRecording} transparent animationType="fade">
        <View style={styles.recordingOverlay}>
          <View style={styles.recordingCard}>
            <View style={styles.recordingPulse}>
              <View style={styles.recordingPulseInner}>
                <Ionicons name="mic" size={32} color="#FF6B6B" />
              </View>
            </View>
            <Text style={styles.recordingTime}>{formatDuration(recorderState.durationMillis / 1000)}</Text>
            <Text style={styles.recordingLabel}>Kayıt devam ediyor...</Text>
            <View style={styles.recordingActions}>
              <TouchableOpacity style={styles.recordCancelBtn} onPress={cancelRecording}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.recordStopBtn} onPress={stopRecording}>
                <Ionicons name="checkmark" size={28} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
