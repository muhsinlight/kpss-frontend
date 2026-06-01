import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import YoutubePlayer from 'react-native-youtube-iframe';
import { RedesignColors } from '../../constants/theme';
import { useStudyRoomSocket } from '../../hooks/useStudyRoomSocket';
import { useAuth } from '../../context/AuthContext';
import SmartText from '../../components/social/SmartText';

const { width } = Dimensions.get('window');

export default function StudyRoomDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const {
    isConnected,
    roomDetail,
    messages,
    members,
    videoState,
    error,
    sendMessage,
    changeVideo,
    syncVideo,
    kickMember,
    startVote,
    castVote,
    requestShare,
    activeVote,
    shareRequest,
  } = useStudyRoomSocket(id as string);
  const { token } = useAuth();

  const [messageText, setMessageText] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [isVideoExpanded, setIsVideoExpanded] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [voteQuestion, setVoteQuestion] = useState('');
  const [voteOptions, setVoteOptions] = useState(['', '']);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const playerRef = useRef<any>(null);

  useEffect(() => {
    setIsWatching(false);
  }, [videoState?.videoUrl]);

  const isOwner = roomDetail?.id && user && members.find(m => m.userId === user.id)?.role === 'OWNER';

  const handleSendMessage = () => {
    if (messageText.trim()) {
      sendMessage(messageText.trim());
      setMessageText('');
    }
  };

  const extractVideoId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    const id = (match && match[7].length === 11) ? match[7] : null;
    
    if (id) return id;
    if (url.length === 11) return url;
    return null;
  };

  const handleVideoChange = () => {
    const vid = extractVideoId(newVideoUrl);
    if (vid) {
      changeVideo(newVideoUrl, "Yeni Video"); // Backend title detection usually better but for now static
      setShowVideoModal(false);
      setNewVideoUrl('');
    } else {
      alert('Geçersiz YouTube URL');
    }
  };

  const onStateChange = (state: string) => {
    if (isOwner && (state === 'playing' || state === 'paused')) {
      playerRef.current?.getCurrentTime().then((time: number) => {
        syncVideo(state === 'playing' ? 'PLAYING' : 'PAUSED', time);
      });
    }
  };

  const handleDeleteRoom = async () => {
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL;
      const response = await fetch(`${API_URL}/study-rooms/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        router.replace('/(tabs)/social');
      } else {
        alert('Oda silinemedi');
      }
    } catch (error) {
      alert('Hata oluştu');
    }
  };

  const handleStartVote = () => {
    if (voteQuestion.trim() && voteOptions.every(o => o.trim())) {
      startVote(voteQuestion.trim(), voteOptions.map(o => o.trim()));
      setShowVoteModal(false);
      setVoteQuestion('');
      setVoteOptions(['', '']);
    } else {
      alert('Lütfen soru ve en az 2 seçeneği doldurun.');
    }
  };

  const addVoteOption = () => {
    if (voteOptions.length < 5) {
      setVoteOptions([...voteOptions, '']);
    }
  };

  const updateVoteOption = (index: number, text: string) => {
    const newOpts = [...voteOptions];
    newOpts[index] = text;
    setVoteOptions(newOpts);
  };

  if (!isConnected && !error) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={RedesignColors.lavender} />
        <Text style={styles.loadingText}>Odaya bağlanılıyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle" size={64} color={RedesignColors.accent} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Geri Dön</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.roomName} numberOfLines={1}>{roomDetail?.name || 'Yükleniyor...'}</Text>
          <Text style={styles.roomTopic} numberOfLines={1}>{roomDetail?.topic}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setShowMembers(true)} style={styles.iconButton}>
            <Ionicons name="people" size={24} color="#fff" />
            <View style={styles.badge}><Text style={styles.badgeText}>{members.length}</Text></View>
          </TouchableOpacity>
          {isOwner && (
            <TouchableOpacity onPress={handleDeleteRoom} style={styles.iconButton}>
              <Ionicons name="trash-outline" size={24} color={RedesignColors.accent} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Share Request Notification */}
      {shareRequest && (
        <View style={styles.shareRequestToast}>
          <Ionicons name="videocam" size={20} color="#fff" />
          <Text style={styles.shareRequestText}>{shareRequest.username} yayına başladı!</Text>
        </View>
      )}

      {/* Video Player Section - Theater Mode Only */}
      {videoState?.videoUrl && isWatching && (
        <View style={styles.videoSection}>
          <TouchableOpacity 
            activeOpacity={1}
            style={styles.expandedVideoContainer}
          >
            <YoutubePlayer
              ref={playerRef}
              height={width * (9/16)}
              width={width}
              play={videoState.state === 'PLAYING'}
              videoId={extractVideoId(videoState.videoUrl) || ''}
              onChangeState={onStateChange}
              onError={(e: any) => console.error('[StudyRoom] YouTube Error:', e)}
              webViewProps={{
                allowsFullscreenVideo: true,
                androidLayerType: 'hardware',
                host: 'https://www.youtube-nocookie.com',
              }}
            />
            <View style={styles.videoControlsRow}>
              <Text style={styles.videoTitleText} numberOfLines={1}>
                {videoState.videoTitle || 'Yayını İzliyorsun'}
              </Text>
              <TouchableOpacity 
                style={styles.closeStreamBtn} 
                onPress={() => setIsWatching(false)}
              >
                <Ionicons name="stop-circle" size={20} color="#fff" />
                <Text style={styles.closeStreamText}>Yayından Ayrıl</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Active Vote Card */}
      {activeVote && (
        <View style={styles.activeVoteCard}>
          <View style={styles.voteHeader}>
            <Text style={styles.voteStartedBy}>{activeVote.startedBy} bir oylama başlattı</Text>
            <Ionicons name="stats-chart" size={16} color={RedesignColors.lavender} />
          </View>
          <Text style={styles.voteQuestion}>{activeVote.question}</Text>
          {activeVote.options.map((opt, idx) => {
            const percentage = activeVote.totalVotes > 0 
              ? Math.round((activeVote.results[idx] / activeVote.totalVotes) * 100) 
              : 0;
            return (
              <TouchableOpacity 
                key={idx} 
                style={styles.voteOption} 
                onPress={() => castVote(idx)}
              >
                <View style={[styles.voteProgress, { width: `${percentage}%` }]} />
                <Text style={styles.voteOptionText}>{opt}</Text>
                <Text style={styles.votePercentage}>{percentage}%</Text>
              </TouchableOpacity>
            );
          })}
          <Text style={styles.totalVotesText}>{activeVote.totalVotes} oy kullanıldı</Text>
        </View>
      )}

      {/* Removed old fixed video section */}

      {/* Chat Section */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.chatContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[
                styles.messageWrapper, 
                item.type === 'SYSTEM' && styles.systemMessageWrapper,
                user && item.senderId === user.id && styles.myMessageWrapper
            ]}>
              {item.type === 'SYSTEM' ? (
                <Text style={styles.systemMessageText}>{item.content}</Text>
              ) : (
                <View style={[styles.messageBubble, user && item.senderId === user.id && styles.myMessageBubble]}>
                  <Text style={styles.senderName}>{item.senderUsername}</Text>
                  <SmartText text={item.content} style={styles.messageContent} />
                  <Text style={styles.messageTime}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              )}
            </View>
          )}
          contentContainerStyle={styles.messageList}
          inverted={false} // Since we want messages to scroll up normally or use ref to scroll to bottom
          ref={(ref) => { /* scroll to bottom logic */ }}
        />

        <View style={styles.inputArea}>
          <TouchableOpacity style={styles.mediaButton} onPress={() => setShowActionMenu(true)}>
            <Ionicons name="add-circle-outline" size={32} color={RedesignColors.lavender} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Mesaj yaz..."
            placeholderTextColor="#8E94B0"
            value={messageText}
            onChangeText={setMessageText}
            multiline
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
            <Ionicons name="send" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Members Modal */}
      <Modal visible={showMembers} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Oda Üyeleri ({members.length})</Text>
              <TouchableOpacity onPress={() => setShowMembers(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={members}
              keyExtractor={(m) => m.userId}
              renderItem={({ item }) => (
                <View style={styles.memberItem}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.avatarText}>{item.username[0].toUpperCase()}</Text>
                    {item.isOnline && <View style={styles.onlineDot} />}
                  </View>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberNickname}>{item.username}</Text>
                    <View style={styles.memberBadges}>
                      <Text style={styles.memberRole}>{item.role === 'OWNER' ? 'Oda Sahibi' : 'Üye'}</Text>
                      {videoState?.changedByUserId === item.userId && (
                        <View style={styles.liveBadge}>
                          <View style={styles.liveDot} />
                          <Text style={styles.liveText}>CANLI</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  {videoState?.changedByUserId === item.userId && !isWatching && (
                    <TouchableOpacity 
                      style={styles.joinStreamBtn} 
                      onPress={() => {
                        setIsWatching(true);
                        setIsVideoExpanded(true);
                        setShowMembers(false);
                      }}
                    >
                      <Text style={styles.joinStreamText}>Katıl</Text>
                    </TouchableOpacity>
                  )}
                  {isOwner && user && item.userId !== user.id && (
                    <TouchableOpacity onPress={() => kickMember(item.userId)} style={{ marginLeft: 12 }}>
                      <Ionicons name="log-out-outline" size={22} color={RedesignColors.accent} />
                    </TouchableOpacity>
                  )}
                </View>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Action Menu Modal */}
      <Modal visible={showActionMenu} animationType="slide" transparent>
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowActionMenu(false)}
        >
          <View style={styles.actionMenuContent}>
            <View style={styles.actionMenuHeader}>
              <View style={styles.actionMenuHandle} />
              <Text style={styles.actionMenuTitle}>Hızlı İşlemler</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.actionItem} 
              onPress={() => { setShowActionMenu(false); requestShare(); }}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#2D2D44' }]}>
                <Ionicons name="videocam-outline" size={24} color={RedesignColors.lavender} />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={styles.actionTitle}>Yayın Başlat</Text>
                <Text style={styles.actionDesc}>Odadakilere yayın açtığını bildir</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionItem} 
              onPress={() => { setShowActionMenu(false); setShowVideoModal(true); }}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#2D2D44' }]}>
                <Ionicons name="play-circle-outline" size={24} color={RedesignColors.lavender} />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={styles.actionTitle}>Video Paylaş</Text>
                <Text style={styles.actionDesc}>YouTube üzerinden video başlat</Text>
              </View>
            </TouchableOpacity>

            {isOwner && (
              <TouchableOpacity 
                style={styles.actionItem} 
                onPress={() => { setShowActionMenu(false); setShowVoteModal(true); }}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#2D2D44' }]}>
                  <Ionicons name="stats-chart-outline" size={24} color={RedesignColors.lavender} />
                </View>
                <View style={styles.actionTextContent}>
                  <Text style={styles.actionTitle}>Oylama Başlat</Text>
                  <Text style={styles.actionDesc}>Yeni bir anket oluştur</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Vote Creation Modal */}
      <Modal visible={showVoteModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.voteModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Oylama Başlat</Text>
              <TouchableOpacity onPress={() => setShowVoteModal(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>Oylama Sorusu</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Örn: Mola verelim mi?"
              placeholderTextColor="#555D7A"
              value={voteQuestion}
              onChangeText={setVoteQuestion}
            />
            <Text style={[styles.label, { marginTop: 16 }]}>Seçenekler (Max 5)</Text>
            {voteOptions.map((opt, idx) => (
              <TextInput
                key={idx}
                style={[styles.modalInput, { marginTop: 8 }]}
                placeholder={`Seçenek ${idx + 1}`}
                placeholderTextColor="#555D7A"
                value={opt}
                onChangeText={(text) => updateVoteOption(idx, text)}
              />
            ))}
            {voteOptions.length < 5 && (
              <TouchableOpacity style={styles.addOptionBtn} onPress={addVoteOption}>
                <Text style={styles.addOptionText}>+ Seçenek Ekle</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.startVoteBtn} onPress={handleStartVote}>
              <Text style={styles.startVoteText}>Oylamayı Başlat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Video/Share Change Modal */}
      <Modal visible={showVideoModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.videoModalContent}>
            <Text style={styles.modalTitle}>İçerik Paylaş</Text>
            <Text style={styles.modalSubtitle}>YouTube video linkini yapıştırın</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="https://www.youtube.com/watch?v=..."
              placeholderTextColor="#555D7A"
              value={newVideoUrl}
              onChangeText={setNewVideoUrl}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowVideoModal(false)}>
                <Text style={styles.cancelBtnText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleVideoChange}>
                <Text style={styles.confirmBtnText}>Paylaş</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F0F1E',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    color: RedesignColors.accent,
    fontSize: 18,
    textAlign: 'center',
    marginTop: 16,
  },
  backButton: {
    marginTop: 24,
    backgroundColor: '#1A1A2E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A4A',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  roomName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  roomTopic: {
    color: '#8E94B0',
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: 8,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: RedesignColors.lavender,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chatContainer: {
    flex: 1,
  },
  messageList: {
    padding: 16,
  },
  messageWrapper: {
    marginBottom: 16,
    flexDirection: 'row',
  },
  myMessageWrapper: {
    justifyContent: 'flex-end',
  },
  systemMessageWrapper: {
    justifyContent: 'center',
  },
  messageBubble: {
    backgroundColor: '#1A1A2E',
    padding: 12,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    maxWidth: '80%',
  },
  myMessageBubble: {
    backgroundColor: RedesignColors.bgElevated,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 4,
  },
  senderName: {
    color: RedesignColors.lavender,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  messageContent: {
    color: '#fff',
    fontSize: 15,
  },
  messageTime: {
    color: '#555D7A',
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  systemMessageText: {
    color: '#555D7A',
    fontSize: 12,
    fontStyle: 'italic',
    backgroundColor: '#1A1A2E',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#16181F',
    borderTopWidth: 1,
    borderTopColor: '#2A2A4A',
  },
  mediaButton: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: '#fff',
    maxHeight: 100,
  },
  sendButton: {
    marginLeft: 8,
    backgroundColor: RedesignColors.lavender,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#16181F',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '70%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#1A1A2E',
    padding: 12,
    borderRadius: 16,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2A2A4A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    position: 'relative',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: RedesignColors.teal,
    borderWidth: 2,
    borderColor: '#1A1A2E',
  },
  memberInfo: {
    flex: 1,
  },
  memberNickname: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  memberRole: {
    color: '#8E94B0',
    fontSize: 12,
  },
  videoModalContent: {
    backgroundColor: '#1E2130',
    margin: 20,
    borderRadius: 24,
    padding: 24,
    marginBottom: 'auto',
    marginTop: 'auto',
  },
  modalSubtitle: {
    color: '#8E94B0',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: '#16181F',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 24,
    gap: 12,
  },
  cancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  cancelBtnText: {
    color: '#8E94B0',
    fontWeight: 'bold',
  },
  confirmBtn: {
    backgroundColor: RedesignColors.lavender,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  confirmBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  shareRequestToast: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: RedesignColors.lavender,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    zIndex: 1000,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 10,
      },
      web: {
        boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  shareRequestText: {
    color: '#fff',
    marginLeft: 10,
    fontWeight: '600',
    fontSize: 14,
  },
  activeVoteCard: {
    backgroundColor: '#1E2130',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  voteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  voteStartedBy: {
    color: '#8E94B0',
    fontSize: 12,
  },
  voteQuestion: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  voteOption: {
    backgroundColor: '#16181F',
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  voteProgress: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(107, 107, 255, 0.2)', // RedesignColors.lavender with alpha
  },
  voteOptionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    zIndex: 1,
  },
  votePercentage: {
    position: 'absolute',
    right: 16,
    color: RedesignColors.lavender,
    fontSize: 12,
    fontWeight: 'bold',
    zIndex: 1,
  },
  totalVotesText: {
    color: '#555D7A',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  voteModalContent: {
    backgroundColor: '#1E2130',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    height: '60%',
  },
  label: {
    color: '#A0A0C0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  addOptionBtn: {
    marginTop: 12,
    padding: 8,
  },
  addOptionText: {
    color: RedesignColors.lavender,
    fontWeight: 'bold',
  },
  startVoteBtn: {
    backgroundColor: RedesignColors.lavender,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 'auto',
  },
  startVoteText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionMenuContent: {
    backgroundColor: '#1E2130',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  actionMenuHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  actionMenuHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#2A2A4A',
    borderRadius: 2,
    marginBottom: 12,
  },
  actionMenuTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16181F',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionTextContent: {
    flex: 1,
  },
  actionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionDesc: {
    color: '#8E94B0',
    fontSize: 12,
    marginTop: 2,
  },
  videoSection: {
    backgroundColor: '#000',
    width: '100%',
    zIndex: 100,
  },
  expandedVideoContainer: {
    width: '100%',
  },
  videoControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#16181F',
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A4A',
  },
  videoTitleText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  closeStreamBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RedesignColors.accent + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  closeStreamText: {
    color: RedesignColors.accent,
    fontSize: 12,
    fontWeight: 'bold',
  },
  memberBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RedesignColors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  liveText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  joinStreamBtn: {
    backgroundColor: RedesignColors.teal,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  joinStreamText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
