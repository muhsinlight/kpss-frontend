import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, getTimeAgo } from './SocialUtils';
import SmartText from './SmartText';

export default function MessagesTab({ panHandlers }: { panHandlers?: any }) {
  const { user } = useAuth();
  const {
    recentChats, activeChat, setActiveChat, chatMessages, sendChatMessage,
    friends, fetchRecentChats, searchUsers, fetchConversation,
  } = useSocial();
  const [chatText, setChatText] = useState('');
  const chatScrollRef = useRef<ScrollView>(null);

  // Search state for direct messaging
  const [msgSearchQuery, setMsgSearchQuery] = useState('');
  const [msgSearchResults, setMsgSearchResults] = useState<any[]>([]);
  const [isMsgSearching, setIsMsgSearching] = useState(false);

  const handleMsgSearch = async (query: string) => {
    setMsgSearchQuery(query);
    if (query.trim().length >= 2) {
      setIsMsgSearching(true);
      const results = await searchUsers(query);
      setMsgSearchResults(results);
      setIsMsgSearching(false);
    } else {
      setMsgSearchResults([]);
    }
  };

  const startChatWithUser = (userId: string) => {
    setActiveChat(userId);
    fetchConversation(userId);
    setMsgSearchQuery('');
    setMsgSearchResults([]);
  };

  const handleSendChat = () => {
    if (chatText.trim() && activeChat) {
      sendChatMessage(activeChat, chatText.trim());
      setChatText('');
      setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  // Get partner info
  const getPartnerName = (partnerId: string) => {
    const friend = friends.find(f => f.id === partnerId);
    if (friend) return friend.username;
    const chat = recentChats.find(c => c.partnerId === partnerId);
    if (chat) return chat.partnerUsername;
    return 'Kullanıcı';
  };

  const renderChatView = () => {
    const partnerName = activeChat ? getPartnerName(activeChat) : 'Sohbet';

    return (
      <KeyboardAvoidingView
        style={styles.chatViewContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity style={styles.chatBackBtn} onPress={() => { setActiveChat(null); fetchRecentChats(); }}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={[styles.chatHeaderAvatar, { backgroundColor: getAvatarColor(partnerName) }]}>
            <Text style={styles.chatHeaderAvatarText}>{partnerName[0]}</Text>
          </View>
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.chatHeaderName}>{partnerName}</Text>
            <Text style={styles.chatHeaderStatus}>Anlık mesajlaşma</Text>
          </View>
        </View>

        <ScrollView
          style={styles.chatMessages}
          ref={chatScrollRef}
          onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          {chatMessages.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Ionicons name="chatbubble-ellipses-outline" size={48} color="#333" />
              <Text style={{ color: '#666', marginTop: 12, textAlign: 'center' }}>
                Henüz mesaj yok.{'\n'}İlk mesajı sen gönder! 👋
              </Text>
            </View>
          ) : (
            chatMessages.map((msg, idx) => {
              const isMe = msg.senderId === user?.id;
              return (
                <View key={msg.id || idx} style={[styles.chatBubble, isMe ? styles.chatBubbleMe : styles.chatBubbleOther]}>
                  {!isMe && msg.senderName && (
                    <Text style={{ color: '#6C63FF', fontSize: 11, fontWeight: 'bold', marginBottom: 2 }}>
                      {msg.senderName}
                    </Text>
                  )}
                  <SmartText text={msg.content} style={styles.chatBubbleText} />
                  <Text style={styles.chatBubbleTime}>{getTimeAgo(msg.createdAt)}</Text>
                </View>
              );
            })
          )}
        </ScrollView>

        <View style={styles.chatInputContainer}>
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

  if (activeChat) return renderChatView();

  // Conversation list
  const hasConversations = recentChats.length > 0;

  return (
    <ScrollView 
      style={styles.messagesContainer} 
      showsVerticalScrollIndicator={false}
      {...panHandlers}
    >
      {/* User Search - Direct Message Anyone */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 24,
          paddingHorizontal: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
        }}>
          <Ionicons name="search" size={18} color="#888" />
          <TextInput
            style={{ flex: 1, padding: 12, fontSize: 14, color: '#fff' }}
            placeholder="Kullanıcı ara ve mesaj at..."
            placeholderTextColor="#555"
            value={msgSearchQuery}
            onChangeText={handleMsgSearch}
          />
          {msgSearchQuery.length > 0 && (
            <TouchableOpacity onPress={() => { setMsgSearchQuery(''); setMsgSearchResults([]); }}>
              <Ionicons name="close-circle" size={18} color="#555" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search Results */}
      {isMsgSearching && (
        <View style={{ padding: 16, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#6C63FF" />
        </View>
      )}
      {msgSearchResults.length > 0 && (
        <View style={{ paddingBottom: 8 }}>
          <Text style={{ color: '#6C63FF', fontSize: 11, fontWeight: '700', paddingHorizontal: 16, marginTop: 8, marginBottom: 6, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            ARAMA SONUÇLARI
          </Text>
          {msgSearchResults.map((result: any) => (
            <TouchableOpacity
              key={result.id}
              style={{
                flexDirection: 'row', alignItems: 'center',
                paddingHorizontal: 16, paddingVertical: 10,
                borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)',
              }}
              onPress={() => startChatWithUser(result.id)}
            >
              <View style={[styles.conversationAvatar, { backgroundColor: getAvatarColor(result.username), width: 44, height: 44, borderRadius: 22 }]}>
                <Text style={[styles.conversationAvatarText, { fontSize: 16 }]}>{result.username[0]}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 14 }}>{result.username}</Text>
                {result.level && <Text style={{ color: '#888', fontSize: 11 }}>Seviye {result.level}</Text>}
              </View>
              <View style={{
                backgroundColor: 'rgba(108,99,255,0.15)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16,
                flexDirection: 'row', alignItems: 'center', gap: 4,
              }}>
                <Ionicons name="chatbubble" size={14} color="#6C63FF" />
                <Text style={{ color: '#6C63FF', fontWeight: '600', fontSize: 12 }}>Mesaj</Text>
              </View>
            </TouchableOpacity>
          ))}
          <View style={{ height: 1, backgroundColor: 'rgba(108,99,255,0.15)', marginHorizontal: 16, marginTop: 4 }} />
        </View>
      )}

      {/* Quick access: Start chat with friends */}
      {friends.length > 0 && (
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Text style={{ color: '#888', fontSize: 12, fontWeight: '600', marginBottom: 8 }}>ARKADAŞLARIN</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {friends.map(friend => (
              <TouchableOpacity 
                key={friend.id} 
                style={{ alignItems: 'center', marginRight: 16, width: 56 }}
                onPress={() => startChatWithUser(friend.id)}
              >
                <View style={[styles.conversationAvatar, { backgroundColor: getAvatarColor(friend.username), width: 48, height: 48, borderRadius: 24 }]}>
                  <Text style={[styles.conversationAvatarText, { fontSize: 18 }]}>{friend.username[0]}</Text>
                </View>
                <Text style={{ color: '#ccc', fontSize: 11, marginTop: 4 }} numberOfLines={1}>{friend.username}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={{ height: 1, backgroundColor: '#222', marginVertical: 12 }} />
        </View>
      )}

      {!hasConversations ? (
        <View style={styles.emptyMessagesContainer}>
          <Ionicons name="chatbubbles-outline" size={64} color="#333" />
          <Text style={styles.emptyMessagesText}>Henüz mesajınız yok</Text>
          <Text style={{ color: '#666', marginTop: 4, textAlign: 'center' }}>
            Yukarıdan kullanıcı arayarak sohbet başlatabilirsiniz 💬
          </Text>
        </View>
      ) : (
        recentChats.map(chat => (
          <TouchableOpacity key={chat.partnerId} style={styles.conversationItem} onPress={() => startChatWithUser(chat.partnerId)}>
            <View style={[styles.conversationAvatar, { backgroundColor: getAvatarColor(chat.partnerUsername) }]}>
              <Text style={styles.conversationAvatarText}>{chat.partnerUsername[0]}</Text>
            </View>
            <View style={styles.conversationInfo}>
              <Text style={styles.conversationName}>{chat.partnerUsername}</Text>
              <Text style={styles.conversationLastMessage} numberOfLines={1}>{chat.lastMessage}</Text>
            </View>
            <View style={styles.conversationMeta}>
              <Text style={styles.conversationTime}>{getTimeAgo(chat.lastMessageAt)}</Text>
              {chat.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{chat.unreadCount}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
