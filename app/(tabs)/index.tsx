import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { usePomodoro } from '../../context/PomodoroContext';
import { useSocial } from '../../context/SocialContext';
import { useGamification } from '../../hooks/useGamification';
import { homeStyles as styles } from '../../styles/home.styles';

interface Message {
  text: string;
  sender: 'user' | 'bot';
  image?: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut, token } = useAuth();
  const { userStats } = useGamification();
  const { timeLeft, isActive: pomodoroActive } = usePomodoro();
  const { 
    aiRequestCount, maxFreeRequests, isAiLimited, 
    lastAiMessageTime, canSendAiMessage, incrementAiRequest,
    showUpgradeModal, setShowUpgradeModal 
  } = useSocial();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [attachModalVisible, setAttachModalVisible] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const chatScrollViewRef = React.useRef<ScrollView>(null);

  const isDark = theme === 'dark';
  const themeColors = {
    bg: isDark ? '#0A0A0F' : '#F5F5F5',
    card: isDark ? '#1A1A24' : '#FFFFFF',
    text: isDark ? '#fff' : '#121212',
    subText: isDark ? '#aaa' : '#666',
    border: isDark ? '#1F1F2E' : '#ddd',
    inputBg: isDark ? '#1F1F2E' : '#E8E8E8',
  };

  const pickImage = async () => {
    setAttachModalVisible(false);
    
    Alert.alert(
      "Galeri Erişimi",
      "Soru fotoğrafı seçmek için galerinize erişilsin mi?",
      [
        { text: "Vazgeç", style: "cancel" },
        { 
          text: "Eriş", 
          onPress: async () => {
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              quality: 0.7,
            });

            if (!result.canceled) {
              setSelectedImage(result.assets[0].uri);
            }
          }
        }
      ]
    );
  };

  const handleSignOut = () => {
    setProfileModalVisible(false);
    if (Platform.OS === 'web') {
      const confirmed = window.confirm("Oturumu kapatmak istediğinize emin misiniz?");
      if (confirmed) signOut();
    } else {
      Alert.alert("Çıkış Yap", "Oturumu kapatmak istediğinize emin misiniz?", [
        { text: "Vazgeç", style: "cancel" },
        { text: "Çıkış Yap", style: "destructive", onPress: signOut }
      ]);
    }
  };

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 40 && Math.abs(gestureState.dy) < 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -100) {
          router.push('/(tabs)/social');
        }
      },
    })
  ).current;

  const sendMessage = async () => {
    if ((inputText.trim() || selectedImage) && !isLoading) {
      if (!canSendAiMessage()) return;
      if (!incrementAiRequest()) return;

      const currentInput = inputText.trim();
      const currentImage = selectedImage;
      
      setMessages(prev => [...prev, { text: currentInput, sender: 'user', image: currentImage || undefined }]);
      setInputText('');
      setSelectedImage(null);
      setIsLoading(true);
      
      try {
        const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ 
            message: currentInput + (currentImage ? " [Görüntü Eklendi]" : "") 
          })
        });

        const result = await response.json();
        
        if (response.ok && result.status === 'success') {
          const botReply = result.data?.reply;
          if (botReply) {
            setMessages(prev => [...prev, { text: botReply, sender: 'bot' }]);
          }
        } else {
          Alert.alert("Bilgi", result.message || "Yanıt alınamadı.");
        }
      } catch (error) {
        console.error('Chat error:', error);
        Alert.alert("Hata", "Sunucuya bağlanılamadı.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const requestUsagePercent = Math.min(100, (aiRequestCount / maxFreeRequests) * 100);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.bg }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {profileModalVisible && (
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={styles.modalCloseArea} onPress={() => setProfileModalVisible(false)} />
            <View style={[styles.profileMenu, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
              <View style={styles.menuHeader}>
                <Ionicons name="person-circle" size={60} color="#6C63FF" />
                <Text style={[styles.menuUsername, { color: themeColors.text }]}>{user?.username || 'Kullanıcı'}</Text>
                <Text style={styles.menuEmail}>Öğrenci Hesabı</Text>
              </View>
              <View style={[styles.menuDivider, { backgroundColor: themeColors.border }]} />
              
              <TouchableOpacity style={styles.menuItem} onPress={() => setProfileModalVisible(false)}>
                <Ionicons name="person-outline" size={24} color={themeColors.text} />
                <Text style={[styles.menuItemText, { color: themeColors.text }]}>Profilim</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => setTheme(isDark ? 'light' : 'dark')}
              >
                <Ionicons name={isDark ? "sunny-outline" : "moon-outline"} size={24} color={themeColors.text} />
                <Text style={[styles.menuItemText, { color: themeColors.text }]}>
                  {isDark ? "Beyaz Tema" : "Siyah Tema"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.menuItem, styles.signOutItem, { borderTopColor: themeColors.border }]} onPress={handleSignOut}>
                <Ionicons name="log-out-outline" size={24} color="#FF6B6B" />
                <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>Çıkış Yap</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {attachModalVisible && (
          <View style={[styles.modalOverlay, { justifyContent: 'center', alignItems: 'center', paddingRight: 0 }]}>
            <TouchableOpacity style={styles.modalCloseArea} onPress={() => setAttachModalVisible(false)} />
            <View style={[styles.attachMenu, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
               <Text style={[styles.attachMenuTitle, { color: themeColors.text }]}>Dosya Ekle</Text>
               
               <TouchableOpacity style={styles.attachOption} onPress={pickImage}>
                 <Ionicons name="images-outline" size={24} color="#6C63FF" />
                 <Text style={[styles.attachOptionText, { color: themeColors.text }]}>Galeriden Seç</Text>
               </TouchableOpacity>

               <TouchableOpacity style={styles.attachOption} onPress={() => {
                 setAttachModalVisible(false);
                 Alert.alert("Bilgi", "Belge seçme özelliği yakında eklenecek!");
               }}>
                 <Ionicons name="document-outline" size={24} color="#4ECDC4" />
                 <Text style={[styles.attachOptionText, { color: themeColors.text }]}>Belge Seç</Text>
               </TouchableOpacity>

               <TouchableOpacity style={styles.attachCancel} onPress={() => setAttachModalVisible(false)}>
                 <Text style={styles.attachCancelText}>Vazgeç</Text>
               </TouchableOpacity>
            </View>
          </View>
        )}

        <Modal visible={showUpgradeModal} transparent animationType="fade">
          <View style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.85)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 30,
          }}>
            <View style={{
              backgroundColor: '#1A1A24',
              borderRadius: 28,
              padding: 32,
              width: '100%',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: 'rgba(108, 99, 255, 0.3)',
            }}>
              <View style={{
                width: 80, height: 80, borderRadius: 40,
                backgroundColor: 'rgba(108, 99, 255, 0.2)',
                justifyContent: 'center', alignItems: 'center',
                marginBottom: 20,
              }}>
                <Ionicons name="diamond" size={40} color="#6C63FF" />
              </View>

              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginBottom: 8, textAlign: 'center' }}>
                Premium'a Geç ✨
              </Text>
              <Text style={{ color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 }}>
                Ücretsiz {maxFreeRequests} AI soru hakkınız doldu. Premium'a geçerek sınırsız AI asistan kullanın!
              </Text>

              {[
                { icon: 'infinite', text: 'Sınırsız AI Asistan Kullanımı' },
                { icon: 'flash', text: 'Öncelikli Yanıt Süresi' },
                { icon: 'analytics', text: 'Detaylı İstatistikler' },
                { icon: 'star', text: 'Özel Rozet ve Başarımlar' },
              ].map((feature, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14, width: '100%' }}>
                  <View style={{
                    width: 36, height: 36, borderRadius: 18,
                    backgroundColor: 'rgba(108, 99, 255, 0.15)',
                    justifyContent: 'center', alignItems: 'center',
                  }}>
                    <Ionicons name={feature.icon as any} size={18} color="#6C63FF" />
                  </View>
                  <Text style={{ color: '#ccc', fontSize: 14, flex: 1 }}>{feature.text}</Text>
                </View>
              ))}

              <View style={{ marginTop: 20, marginBottom: 20, alignItems: 'center' }}>
                <Text style={{ color: '#6C63FF', fontSize: 36, fontWeight: '800' }}>₺49.99</Text>
                <Text style={{ color: '#666', fontSize: 13 }}>/ aylık</Text>
              </View>

              <TouchableOpacity
                style={{
                  backgroundColor: '#6C63FF',
                  width: '100%',
                  paddingVertical: 16,
                  borderRadius: 20,
                  alignItems: 'center',
                  marginBottom: 12,
                }}
                onPress={() => {
                  setShowUpgradeModal(false);
                  Alert.alert('Bilgi', 'Ödeme sistemi yakında aktif olacak! 🚀');
                }}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Premium'a Geç</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{ paddingVertical: 12 }}
                onPress={() => setShowUpgradeModal(false)}
              >
                <Text style={{ color: '#666', fontSize: 14 }}>Şimdilik Geç</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: themeColors.subText }]}>Merhaba,</Text>
            <Text style={[styles.username, { color: themeColors.text }]}>{user?.username || 'Kullanıcı'}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <TouchableOpacity 
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(108, 99, 255, 0.1)', justifyContent: 'center', alignItems: 'center' }} 
              onPress={() => router.push('/(tabs)/social')}
            >
              <Ionicons name="people" size={24} color="#6C63FF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.profileButton} onPress={() => setProfileModalVisible(true)}>
              <Ionicons name="person-circle" size={44} color="#6C63FF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.levelProgressContainer}>
          <View style={styles.levelInfo}>
            <Text style={styles.levelText}>Seviye {userStats.level}</Text>
            <Text style={styles.xpText}>{userStats.xp} / {userStats.level * 100} XP</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View 
              style={[
                styles.progressBarFill, 
                { width: `${Math.min(100, (userStats.xp / (userStats.level * 100)) * 100)}%` }
              ]} 
            />
          </View>
        </View>

        <ScrollView 
          style={{ flex: 1 }} 
          contentContainerStyle={styles.scrollContent} 
          keyboardShouldPersistTaps="handled"
          {...panResponder.panHandlers}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Hızlı İşlemler</Text>
          <View style={styles.grid}>
            <FeatureBox title="Deneme Çöz" icon="document-text" color="#FF6B6B" onPress={() => router.push('/features/trial')} />
            <FeatureBox 
              title={pomodoroActive 
                ? (timeLeft >= 3600 
                    ? `${Math.floor(timeLeft/3600)}:${Math.floor((timeLeft%3600)/60).toString().padStart(2,'0')}:${(timeLeft%60).toString().padStart(2,'0')}`
                    : `${Math.floor(timeLeft/60)}:${(timeLeft%60).toString().padStart(2,'0')}`)
                : "Pomodoro"} 
              icon="timer" 
              color={pomodoroActive ? "#FF9F43" : "#4ECDC4"} 
              onPress={() => router.push('/features/pomodoro')} 
            />
            <FeatureBox title="Ders Notları" icon="book" color="#4ECDC4" onPress={() => router.push('/features/lessons')} />
            <FeatureBox title="Görevlerim" icon="checkbox" color="#FFE66D" onPress={() => router.push('/features/tasks')} />
            <FeatureBox title="İstatistikler" icon="stats-chart" color="#6C63FF" onPress={() => router.push('/features/statistics')} />
            <FeatureBox title="Liderlik" icon="trophy" color="#FFD700" onPress={() => router.push('/features/leaderboard')} />
          </View>

          <View style={styles.chatSection}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[styles.sectionTitle, { color: themeColors.text, marginLeft: 0 }]}>Asistanın Burada</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 4 }}>
                <Text style={{ color: requestUsagePercent >= 80 ? '#FF6B6B' : '#666', fontSize: 11, fontWeight: '600' }}>
                  {aiRequestCount}/{maxFreeRequests}
                </Text>
                <View style={{ width: 50, height: 3, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
                  <View style={{ 
                    height: '100%', 
                    width: `${requestUsagePercent}%`, 
                    backgroundColor: requestUsagePercent >= 80 ? '#FF6B6B' : '#6C63FF', 
                    borderRadius: 2 
                  }} />
                </View>
              </View>
            </View>
            <View style={[styles.chatWindow, { backgroundColor: themeColors.card }]}>
              {messages.length === 0 && !isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <Text style={styles.emptyChatText}>Merak ettiğin bir şey var mı?</Text>
                  <Text style={{ color: '#444', textAlign: 'center', fontSize: 12, marginTop: 6 }}>
                    {maxFreeRequests - aiRequestCount} ücretsiz soru hakkınız kaldı
                  </Text>
                </View>
              ) : (
                <ScrollView 
                  style={styles.messageList}
                  ref={chatScrollViewRef}
                  onContentSizeChange={() => chatScrollViewRef.current?.scrollToEnd({ animated: true })}
                >
                  {messages.map((msg, index) => (
                    <View key={index} style={[
                      styles.messageBubble, 
                      msg.sender === 'user' ? styles.userBubble : [styles.botBubble, { backgroundColor: isDark ? '#1F1F2E' : '#E8E8E8' }]
                    ]}>
                      {msg.image && <Image source={{ uri: msg.image }} style={styles.messageImage} resizeMode="cover" />}
                      <Text style={[styles.messageText, { color: msg.sender === 'user' ? '#fff' : themeColors.text }]}>{msg.text}</Text>
                    </View>
                  ))}
                  {isLoading && (
                    <View style={[styles.messageBubble, styles.botBubble, { backgroundColor: isDark ? '#1F1F2E' : '#E8E8E8', flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                      <ActivityIndicator size="small" color="#6C63FF" />
                      <Text style={[styles.messageText, { color: themeColors.text }]}>Asistan cevap veriyor...</Text>
                    </View>
                  )}
                </ScrollView>
              )}

              {selectedImage && (
                <View style={[styles.attachmentPreview, { backgroundColor: themeColors.inputBg }]}>
                  <Image source={{ uri: selectedImage }} style={styles.previewImage} />
                  <Text style={styles.previewText} numberOfLines={1}>Görüntü eklendi...</Text>
                  <TouchableOpacity style={styles.removeAttachment} onPress={() => setSelectedImage(null)}>
                    <Ionicons name="close-circle" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
              )}

              <View style={[styles.inputRow, { backgroundColor: themeColors.inputBg }]}>
                <TouchableOpacity style={styles.attachButton} onPress={() => setAttachModalVisible(true)}>
                  <Ionicons name="add-circle-outline" size={26} color="#6C63FF" />
                </TouchableOpacity>
                <TextInput
                  style={[styles.chatInput, { color: themeColors.text }]}
                  placeholder={isAiLimited ? "Soru hakkınız doldu..." : "Bir soru sor..."}
                  placeholderTextColor={isDark ? "#999" : "#666"}
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={sendMessage}
                  blurOnSubmit={false}
                  editable={!isAiLimited}
                />
                <TouchableOpacity 
                  style={[styles.sendButton, (!inputText.trim() && !selectedImage || isLoading || isAiLimited) && { opacity: 0.5 }]} 
                  onPress={sendMessage}
                  disabled={(!inputText.trim() && !selectedImage) || isLoading || isAiLimited}
                >
                  <Ionicons name="send" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const FeatureBox = ({ title, icon, color, onPress }: any) => (
  <TouchableOpacity style={[styles.box, { backgroundColor: color }]} onPress={onPress}>
    <Ionicons name={icon} size={32} color="#fff" />
    <Text style={styles.boxTitle}>{title}</Text>
  </TouchableOpacity>
);
