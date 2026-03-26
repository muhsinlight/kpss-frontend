import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    PanResponder,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Post, useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';

const LEADERBOARD_DATA = [
  { id: 'l1', username: 'AyşeDemir', solvedCount: 1247, streak: 45, avatar: 'A' },
  { id: 'l2', username: 'MehmetKaya', solvedCount: 1189, streak: 38, avatar: 'M' },
  { id: 'l3', username: 'FatmaÖz', solvedCount: 1052, streak: 32, avatar: 'F' },
  { id: 'l4', username: 'AhmetYılmaz', solvedCount: 987, streak: 28, avatar: 'A' },
  { id: 'l5', username: 'ZeynepAk', solvedCount: 923, streak: 21, avatar: 'Z' },
  { id: 'l6', username: 'AliYıldız', solvedCount: 856, streak: 17, avatar: 'A' },
  { id: 'l7', username: 'EmreKurt', solvedCount: 812, streak: 15, avatar: 'E' },
  { id: 'l8', username: 'SedaCan', solvedCount: 745, streak: 12, avatar: 'S' },
];

const EMOJI_LIST = [
  '😀', '😂', '🥰', '😍', '🤩', '😊', '😎', '🤗',
  '🥳', '😇', '🤔', '😏', '😢', '😤', '🤯', '🥺',
  '👍', '👏', '🎉', '💪', '🔥', '❤️', '💯', '⭐',
  '📚', '✏️', '📝', '🎯', '🏆', '🥇', '📈', '✅',
];

const getTimeAgo = (date: Date): string => {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Şimdi';
  if (minutes < 60) return `${minutes}dk`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}sa`;
  const days = Math.floor(hours / 24);
  return `${days}g`;
};

const getAvatarColor = (name: string): string => {
  const colors = ['#6C63FF', '#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9F43', '#A29BFE', '#FD79A8', '#00B894'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

type TabType = 'feed' | 'leaderboard' | 'friends' | 'messages';

export default function SocialScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    posts, createPost, likePost, commentOnPost,
    friends, friendRequests, searchUsers, sendFriendRequest,
    acceptFriendRequest, rejectFriendRequest,
    conversations, activeChat, setActiveChat, sendChatMessage, getConversation,
  } = useSocial();

  const [activeTab, setActiveTab] = useState<TabType>('feed');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showTabSettings, setShowTabSettings] = useState(false);
  
  const DEFAULT_TAB_ORDER: TabType[] = ['feed', 'messages', 'friends', 'leaderboard'];
  const [tabOrder, setTabOrder] = useState<TabType[]>(DEFAULT_TAB_ORDER);

  const moveTab = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...tabOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < tabOrder.length) {
      [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
      setTabOrder(newOrder);
    }
  };

  const resetTabOrder = () => {
    setTabOrder(DEFAULT_TAB_ORDER);
  };

  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [commentTexts, setCommentTexts] = useState<{ [key: string]: string }>({});
  const [expandedComments, setExpandedComments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Chat
  const [chatText, setChatText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const chatScrollRef = useRef<ScrollView>(null);

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 40 && Math.abs(gestureState.dy) < 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100) { // Swipe Right (Back to Home)
          router.push('/(tabs)');
        } else if (gestureState.dx < -100) { // Swipe Left (To Explore)
          router.push('/(tabs)/explore');
        }
      },
    })
  ).current;

  const handleCreatePost = () => {
    if (newPostText.trim()) {
      createPost(newPostText, newPostImage || undefined);
      setNewPostText('');
      setNewPostImage(null);
      setShowCreatePost(false);
    }
  };

  const handlePickPostImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      setNewPostImage(result.assets[0].uri);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      setSearchResults(searchUsers(query));
    } else {
      setSearchResults([]);
    }
  };

  const handleSendChat = () => {
    if (chatText.trim() && activeChat) {
      sendChatMessage(activeChat, chatText);
      setChatText('');
      setShowEmoji(false);
      setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleChatImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && activeChat) {
      sendChatMessage(activeChat, '📷 Fotoğraf gönderildi', result.assets[0].uri);
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev =>
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    );
  };

  const renderPostCard = (post: Post) => (
    <View key={post.id} style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={[styles.postAvatar, { backgroundColor: getAvatarColor(post.username) }]}>
          <Text style={styles.postAvatarText}>{post.username[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.postUsername}>{post.username}</Text>
          <Text style={styles.postTime}>{getTimeAgo(post.createdAt)}</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={20} color="#555" />
        </TouchableOpacity>
      </View>

      <Text style={styles.postContent}>{post.content}</Text>

      {post.image && (
        <Image source={{ uri: post.image }} style={styles.postImage} resizeMode="cover" />
      )}

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction} onPress={() => likePost(post.id)}>
          <Ionicons
            name={post.isLiked ? 'heart' : 'heart-outline'}
            size={22}
            color={post.isLiked ? '#FF6B6B' : '#777'}
          />
          <Text style={[styles.postActionText, post.isLiked && styles.postActionTextLiked]}>
            {post.likes}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.postAction} onPress={() => toggleComments(post.id)}>
          <Ionicons name="chatbubble-outline" size={20} color="#777" />
          <Text style={styles.postActionText}>{post.comments.length}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="share-social-outline" size={20} color="#777" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="bookmark-outline" size={20} color="#777" />
        </TouchableOpacity>
      </View>

      {expandedComments.includes(post.id) && (
        <View style={styles.commentSection}>
          {post.comments.map(comment => (
            <View key={comment.id} style={styles.commentItem}>
              <View style={styles.commentAvatar}>
                <Text style={styles.commentAvatarText}>{comment.username[0]}</Text>
              </View>
              <View style={styles.commentBubble}>
                <Text style={styles.commentUsername}>{comment.username}</Text>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            </View>
          ))}
          <View style={styles.commentInputRow}>
            <TextInput
              style={styles.commentInput}
              placeholder="Yorum yaz..."
              placeholderTextColor="#555"
              value={commentTexts[post.id] || ''}
              onChangeText={text => setCommentTexts(prev => ({ ...prev, [post.id]: text }))}
            />
            <TouchableOpacity
              style={styles.commentSendBtn}
              onPress={() => {
                if (commentTexts[post.id]?.trim()) {
                  commentOnPost(post.id, commentTexts[post.id]);
                  setCommentTexts(prev => ({ ...prev, [post.id]: '' }));
                }
              }}
            >
              <Ionicons name="send" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  const renderFeed = () => (
    <ScrollView 
        style={{ flex: 1 }} 
        showsVerticalScrollIndicator={false}
        {...panResponder.panHandlers}
    >
      <TouchableOpacity
        style={styles.createPostContainer}
        onPress={() => setShowCreatePost(true)}
        activeOpacity={0.7}
      >
        <View style={[styles.createPostAvatar, { backgroundColor: '#6C63FF' }]}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
            {user?.username?.[0] || 'K'}
          </Text>
        </View>
        <View style={styles.createPostInput}>
          <Text style={{ color: '#666', fontSize: 14 }}>Ne düşünüyorsun?</Text>
        </View>
        <TouchableOpacity style={styles.createPostImageBtn}>
          <Ionicons name="image-outline" size={20} color="#4ECDC4" />
        </TouchableOpacity>
      </TouchableOpacity>
      {posts.map(post => renderPostCard(post))}
    </ScrollView>
  );

  const renderLeaderboard = () => (
    <ScrollView 
        style={styles.leaderboardContainer} 
        showsVerticalScrollIndicator={false}
        {...panResponder.panHandlers}
    >
      <View style={styles.leaderboardHeader}>
        <Text style={styles.leaderboardTitle}>🏆 Liderlik Tablosu</Text>
        <Text style={styles.leaderboardSubtitle}>En çok deneme çözen öğrenciler</Text>
      </View>
      <View style={styles.podiumContainer}>
        <View style={styles.podiumItem}>
          <View style={[styles.podiumRank, { backgroundColor: '#C0C0C0' }]}>
            <Text style={styles.podiumRankText}>2</Text>
          </View>
          <View style={[styles.podiumAvatar, { backgroundColor: getAvatarColor(LEADERBOARD_DATA[1].username) }]}>
            <Text style={styles.podiumAvatarText}>{LEADERBOARD_DATA[1].avatar}</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{LEADERBOARD_DATA[1].username}</Text>
          <Text style={styles.podiumScore}>{LEADERBOARD_DATA[1].solvedCount}</Text>
          <View style={[styles.podiumBar, { height: 60, backgroundColor: 'rgba(192,192,192,0.2)' }]} />
        </View>
        <View style={[styles.podiumItem, styles.podiumFirst]}>
          <View style={[styles.podiumRank, { backgroundColor: '#FFD700' }]}>
            <Text style={styles.podiumRankText}>1</Text>
          </View>
          <View style={[styles.podiumAvatar, styles.podiumAvatarFirst, { backgroundColor: getAvatarColor(LEADERBOARD_DATA[0].username) }]}>
            <Text style={[styles.podiumAvatarText, styles.podiumAvatarTextFirst]}>{LEADERBOARD_DATA[0].avatar}</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{LEADERBOARD_DATA[0].username}</Text>
          <Text style={[styles.podiumScore, { fontSize: 18, color: '#FFD700' }]}>{LEADERBOARD_DATA[0].solvedCount}</Text>
          <View style={[styles.podiumBar, { height: 80, backgroundColor: 'rgba(255,215,0,0.15)' }]} />
        </View>
        <View style={styles.podiumItem}>
          <View style={[styles.podiumRank, { backgroundColor: '#CD7F32' }]}>
            <Text style={styles.podiumRankText}>3</Text>
          </View>
          <View style={[styles.podiumAvatar, { backgroundColor: getAvatarColor(LEADERBOARD_DATA[2].username) }]}>
            <Text style={styles.podiumAvatarText}>{LEADERBOARD_DATA[2].avatar}</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{LEADERBOARD_DATA[2].username}</Text>
          <Text style={styles.podiumScore}>{LEADERBOARD_DATA[2].solvedCount}</Text>
          <View style={[styles.podiumBar, { height: 45, backgroundColor: 'rgba(205,127,50,0.15)' }]} />
        </View>
      </View>
      <View style={styles.leaderboardList}>
        {LEADERBOARD_DATA.slice(3).map((item, index) => (
          <View key={item.id} style={[styles.leaderboardItem, item.username === user?.username && styles.leaderboardItemHighlight]}>
            <View style={styles.leaderboardRank}>
              <Text style={styles.leaderboardRankText}>{index + 4}</Text>
            </View>
            <View style={[styles.leaderboardAvatar, { backgroundColor: getAvatarColor(item.username) }]}>
              <Text style={styles.leaderboardAvatarText}>{item.avatar}</Text>
            </View>
            <View style={styles.leaderboardInfo}>
              <Text style={styles.leaderboardName}>{item.username}</Text>
              <Text style={styles.leaderboardStat}>🔥 {item.streak} gün seri</Text>
            </View>
            <View style={styles.leaderboardPoints}>
              <Text style={styles.leaderboardPointsText}>{item.solvedCount}</Text>
              <Text style={styles.leaderboardPointsLabel}>deneme</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ height: 30 }} />
    </ScrollView>
  );

  const renderFriends = () => (
    <ScrollView 
        style={styles.friendsContainer} 
        showsVerticalScrollIndicator={false}
        {...panResponder.panHandlers}
    >
      <View style={styles.friendsSearchContainer}>
        <TextInput
          style={styles.friendsSearchInput}
          placeholder="Kullanıcı ara..."
          placeholderTextColor="#555"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>
      {searchResults.length > 0 && (
        <View>
          <Text style={[styles.sectionLabel, { paddingHorizontal: 16 }]}>Arama Sonuçları</Text>
          {searchResults.map((result: any) => (
            <View key={result.id} style={styles.searchResultItem}>
              <View style={[styles.friendAvatar, { backgroundColor: getAvatarColor(result.username) }]}>
                <Text style={styles.friendAvatarText}>{result.username[0]}</Text>
              </View>
              <View style={styles.friendInfo}>
                <Text style={styles.friendName}>{result.username}</Text>
              </View>
              <TouchableOpacity style={styles.addFriendBtn} onPress={() => sendFriendRequest(result.id)}>
                <Text style={styles.addFriendBtnText}>Ekle</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
      {friendRequests.length > 0 && (
        <View style={styles.friendRequestsSection}>
          <Text style={styles.sectionLabel}>Arkadaşlık İstekleri ({friendRequests.length})</Text>
          {friendRequests.map(request => (
            <View key={request.id} style={styles.friendRequestItem}>
              <View style={styles.friendRequestAvatar}>
                <Text style={styles.friendRequestAvatarText}>{request.fromUsername[0]}</Text>
              </View>
              <View style={styles.friendRequestInfo}>
                <Text style={styles.friendRequestName}>{request.fromUsername}</Text>
                <Text style={styles.friendRequestTime}>{getTimeAgo(request.createdAt)}</Text>
              </View>
              <View style={styles.friendRequestActions}>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => acceptFriendRequest(request.id)}>
                  <Text style={styles.acceptBtnText}>Kabul</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => rejectFriendRequest(request.id)}>
                  <Text style={styles.rejectBtnText}>Sil</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
      <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
        <Text style={styles.sectionLabel}>Arkadaşlarım ({friends.length})</Text>
      </View>
      {friends.map(friend => (
        <TouchableOpacity key={friend.id} style={styles.friendItem} onPress={() => { setActiveChat(friend.id); setActiveTab('messages'); }}>
          <View style={{ position: 'relative' }}>
            <View style={[styles.friendAvatar, { backgroundColor: getAvatarColor(friend.username) }]}>
              <Text style={styles.friendAvatarText}>{friend.username[0]}</Text>
            </View>
            <View style={[styles.friendOnlineIndicator, { backgroundColor: friend.isOnline ? '#4ECDC4' : '#555' }]} />
          </View>
          <View style={styles.friendInfo}>
            <Text style={styles.friendName}>{friend.username}</Text>
            <Text style={[styles.friendStatus, { color: friend.isOnline ? '#4ECDC4' : '#555' }]}>
              {friend.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
            </Text>
          </View>
          <TouchableOpacity style={styles.friendChatBtn} onPress={() => { setActiveChat(friend.id); setActiveTab('messages'); }}>
            <Ionicons name="chatbubble" size={18} color="#6C63FF" />
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderChatView = () => {
    const conversation = activeChat ? getConversation(activeChat) : null;
    const friend = friends.find(f => f.id === activeChat);
    const friendName = conversation?.friendName || friend?.username || 'Sohbet';

    return (
      <KeyboardAvoidingView
        style={styles.chatViewContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity style={styles.chatBackBtn} onPress={() => setActiveChat(null)}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={[styles.chatHeaderAvatar, { backgroundColor: getAvatarColor(friendName) }]}>
            <Text style={styles.chatHeaderAvatarText}>{friendName[0]}</Text>
          </View>
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.chatHeaderName}>{friendName}</Text>
            <Text style={styles.chatHeaderStatus}>{friend?.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</Text>
          </View>
          <TouchableOpacity>
            <Ionicons name="call-outline" size={22} color="#6C63FF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.chatMessages}
          ref={chatScrollRef}
          onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          {conversation?.messages.map(msg => (
            <View key={msg.id} style={[styles.chatBubble, msg.senderId === 'me' ? styles.chatBubbleMe : styles.chatBubbleOther]}>
              {msg.image && <Image source={{ uri: msg.image }} style={{ width: 180, height: 140, borderRadius: 12, marginBottom: 6 }} resizeMode="cover" />}
              <Text style={styles.chatBubbleText}>{msg.text}</Text>
              <Text style={styles.chatBubbleTime}>{getTimeAgo(msg.createdAt)}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.chatInputContainer}>
          <TouchableOpacity style={styles.chatEmojiBtn} onPress={() => setShowEmoji(!showEmoji)}>
            <Ionicons name="happy-outline" size={22} color="#FFE66D" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.chatPhotoBtn} onPress={handleChatImage}>
            <Ionicons name="image-outline" size={20} color="#4ECDC4" />
          </TouchableOpacity>
          <TextInput
            style={styles.chatTextInput}
            placeholder="Mesaj yaz..."
            placeholderTextColor="#555"
            value={chatText}
            onChangeText={setChatText}
            onSubmitEditing={handleSendChat}
            multiline
          />
          <TouchableOpacity
            style={[styles.chatSendBtn, !chatText.trim() && styles.chatSendBtnDisabled]}
            onPress={handleSendChat}
            disabled={!chatText.trim()}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  };

  const renderMessages = () => {
    if (activeChat) return renderChatView();
    return (
      <ScrollView 
        style={styles.messagesContainer} 
        showsVerticalScrollIndicator={false}
        {...panResponder.panHandlers}
      >
        {conversations.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Ionicons name="chatbubbles-outline" size={64} color="#333" />
            <Text style={{ color: '#555', fontSize: 16, marginTop: 16 }}>Henüz mesajınız yok</Text>
          </View>
        ) : (
          conversations.map(conv => (
            <TouchableOpacity key={conv.friendId} style={styles.conversationItem} onPress={() => setActiveChat(conv.friendId)}>
              <View style={[styles.conversationAvatar, { backgroundColor: getAvatarColor(conv.friendName) }]}>
                <Text style={styles.conversationAvatarText}>{conv.friendName[0]}</Text>
              </View>
              <View style={styles.conversationInfo}>
                <Text style={styles.conversationName}>{conv.friendName}</Text>
                <Text style={styles.conversationLastMessage} numberOfLines={1}>{conv.lastMessage}</Text>
              </View>
              <View style={styles.conversationMeta}>
                <Text style={styles.conversationTime}>{conv.messages.length > 0 ? getTimeAgo(conv.messages[conv.messages.length - 1].createdAt) : ''}</Text>
                {conv.unreadCount > 0 && <View style={styles.unreadBadge}><Text style={styles.unreadBadgeText}>{conv.unreadCount}</Text></View>}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    );
  };

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>KPSS <Text style={styles.headerGradientText}>Sosyal</Text></Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton} onPress={() => setShowTabSettings(true)}>
            <Ionicons name="settings-outline" size={20} color="#6C63FF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={() => setActiveTab('messages')}>
            <Ionicons name="chatbubbles-outline" size={22} color="#6C63FF" />
            {totalUnread > 0 && <View style={styles.notificationBadge}><Text style={styles.notificationBadgeText}>{totalUnread}</Text></View>}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabBar}>
        {tabOrder.map(tab => (
          <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && styles.activeTab]} onPress={() => { setActiveTab(tab); if (tab !== 'messages') setActiveChat(null); }}>
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab === 'feed' ? 'Akış' : tab === 'messages' ? 'Mesajlar' : tab === 'friends' ? 'Arkadaşlar' : 'Liderlik'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'feed' && renderFeed()}
      {activeTab === 'leaderboard' && renderLeaderboard()}
      {activeTab === 'friends' && renderFriends()}
      {activeTab === 'messages' && renderMessages()}

      <Modal visible={showCreatePost} animationType="slide" transparent>
        <View style={styles.createPostModal}>
          <View style={styles.createPostModalContent}>
            <View style={styles.createPostModalHeader}>
              <TouchableOpacity onPress={() => setShowCreatePost(false)}><Ionicons name="close" size={28} color="#777" /></TouchableOpacity>
              <Text style={styles.createPostModalTitle}>Yeni Gönderi</Text>
              <TouchableOpacity style={styles.publishBtn} onPress={handleCreatePost} disabled={!newPostText.trim()}>
                <Text style={styles.publishBtnText}>Paylaş</Text>
              </TouchableOpacity>
            </View>
            <TextInput style={styles.newPostInput} placeholder="Ne düşünüyorsun?" placeholderTextColor="#555" value={newPostText} onChangeText={setNewPostText} multiline autoFocus />
            <View style={styles.newPostActions}>
              <TouchableOpacity style={styles.newPostActionBtn} onPress={handlePickPostImage}><Ionicons name="image-outline" size={20} color="#4ECDC4" /><Text style={styles.newPostActionText}>Fotoğraf</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showTabSettings} animationType="fade" transparent>
        <View style={styles.tabSettingsModal}>
          <View style={styles.tabSettingsContent}>
            <Text style={styles.tabSettingsTitle}>Sekme Düzeni</Text>
            <Text style={styles.tabSettingsSubtitle}>Sıralamayı değiştirmek için okları kullanın</Text>
            
            <View style={styles.tabSettingsList}>
              {tabOrder.map((tab, index) => (
                <View key={tab} style={styles.tabSettingsItem}>
                  <Ionicons 
                    name={tab === 'feed' ? 'newspaper' : tab === 'messages' ? 'chatbubbles' : tab === 'friends' ? 'people' : 'trophy'} 
                    size={20} 
                    color="#6C63FF" 
                  />
                  <Text style={styles.tabSettingsItemText}>
                    {tab === 'feed' ? 'Akış' : tab === 'messages' ? 'Mesajlar' : tab === 'friends' ? 'Arkadaşlar' : 'Liderlik'}
                  </Text>
                  <View style={styles.tabSettingsActions}>
                    {index > 0 && (
                      <TouchableOpacity style={styles.tabSettingsMoveBtn} onPress={() => moveTab(index, 'up')}>
                        <Ionicons name="chevron-up" size={18} color="#fff" />
                      </TouchableOpacity>
                    )}
                    {index < tabOrder.length - 1 && (
                      <TouchableOpacity style={styles.tabSettingsMoveBtn} onPress={() => moveTab(index, 'down')}>
                        <Ionicons name="chevron-down" size={18} color="#fff" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.tabSettingsFooter}>
              <TouchableOpacity style={styles.resetBtn} onPress={resetTabOrder}>
                <Text style={styles.resetBtnText}>Varsayılana Dön</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={() => setShowTabSettings(false)}>
                <Text style={styles.saveBtnText}>Tamam</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
