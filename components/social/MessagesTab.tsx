import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, getTimeAgo } from './SocialUtils';

export default function MessagesTab({ panHandlers }: { panHandlers?: any }) {
  const { conversations, activeChat, setActiveChat, friends, getConversation, sendChatMessage } = useSocial();
  const [chatText, setChatText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const chatScrollRef = useRef<ScrollView>(null);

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
              {msg.image && <Image source={{ uri: msg.image }} style={styles.chatImage} resizeMode="cover" />}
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

  if (activeChat) return renderChatView();
  
  return (
    <ScrollView 
      style={styles.messagesContainer} 
      showsVerticalScrollIndicator={false}
      {...panHandlers}
    >
      {conversations.length === 0 ? (
        <View style={styles.emptyMessagesContainer}>
          <Ionicons name="chatbubbles-outline" size={64} color="#333" />
          <Text style={styles.emptyMessagesText}>Henüz mesajınız yok</Text>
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
}
