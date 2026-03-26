import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { usePomodoro } from '../../context/PomodoroContext';
import { useSocial } from '../../context/SocialContext';
import { useGamification } from '../../hooks/useGamification';
import { homeStyles as styles } from '../../styles/home.styles';

interface Message {
  text: string;
  sender: 'user' | 'bot';
  attachment?: {
    uri: string;
    name: string;
    type: 'image' | 'file';
  };
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut, token } = useAuth();
  const { userStats } = useGamification();
  const { isActive: pomodoroActive } = usePomodoro();
  const { canSendAiMessage, incrementAiRequest } = useSocial();
  
  // States
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [chatModalVisible, setChatModalVisible] = useState(false);

  const KPSS_DATE = new Date('2026-06-27T09:00:00');
  const calcCountdown = () => {
    const now = new Date();
    const diff = KPSS_DATE.getTime() - now.getTime();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  };
  const [countdown, setCountdown] = useState(calcCountdown());
  useEffect(() => {
    const timer = setInterval(() => setCountdown(calcCountdown()), 1000);
    return () => clearInterval(timer);
  }, []);
  const [messages, setMessages] = useState<Message[]>([
    { text: "Merhaba! Ben KPSS Asistanın. Sınav süreci, ders çalışma planı veya konularla ilgili ne sormak istersin?", sender: 'bot' }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedAttachment, setSelectedAttachment] = useState<Message['attachment'] | null>(null);
  const [attachmentModalVisible, setAttachmentModalVisible] = useState(false);
  const [pendingPickerType, setPendingPickerType] = useState<'image' | 'file' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const chatScrollViewRef = useRef<ScrollView>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedAttachment({
        uri: result.assets[0].uri,
        name: result.assets[0].fileName || 'Resim',
        type: 'image'
      });
      setAttachmentModalVisible(false);
      setPendingPickerType(null);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setSelectedAttachment({
          uri: result.assets[0].uri,
          name: result.assets[0].name,
          type: 'file'
        });
        setAttachmentModalVisible(false);
        setPendingPickerType(null);
      }
    } catch (err) {
      console.log('Doc pick error:', err);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() && !selectedAttachment || isLoading) return;

    if (!canSendAiMessage()) {
      Alert.alert("Sınır", "Ücretsiz günlük soru hakkınız dolmuştur.");
      return;
    }

    if (!token) {
      Alert.alert("Hata", "Oturumunuzun süresi dolmuş olabilir. Lütfen tekrar giriş yapın.");
      setChatModalVisible(false);
      signOut();
      return;
    }

    const userMessage = inputText.trim();
    const attachment = selectedAttachment;
    
    setInputText('');
    setSelectedAttachment(null);
    setMessages(prev => [...prev, { text: userMessage, sender: 'user', attachment: attachment || undefined }]);
    setIsLoading(true);


    try {
      if (!incrementAiRequest()) return;

      console.log('Sending chat request to:', `${process.env.EXPO_PUBLIC_API_URL}/chat`);
      
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          message: userMessage,
          attachment: attachment ? { name: attachment.name, type: attachment.type } : null 
        })
      });

      if (response.status === 401) {
        Alert.alert("Oturum Hatası", "Oturumunuz geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.");
        setChatModalVisible(false);
        signOut();
        return;
      }

      if (response.ok) {
        const result = await response.json();
        if (result.status === 'success') {
            const botReply = result.data?.reply;
            if (botReply) {
                setMessages(prev => [...prev, { text: botReply, sender: 'bot' }]);
                return;
            }
        }
      }
      
      throw new Error('Backend error');

    } catch (error) {
      console.error('Chat error:', error);
      // Fallback response
      setTimeout(() => {
        setMessages(prev => [...prev, { 
            text: "Şu an sunucuya bağlanamıyorum ama KPSS ile ilgili her konuda sana yardımcı olmaya hazırım! Lütfen internet bağlantını kontrol et veya biraz sonra tekrar dene.", 
            sender: 'bot' 
        }]);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          style={{ flex: 1 }} 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Merhaba,</Text>
              <Text style={styles.username}>{user?.username || 'Gezgin'} 👋</Text>
            </View>
            <View style={styles.headerIcons}>
               <TouchableOpacity style={styles.circleIcon} onPress={() => router.push('/(tabs)/social')} activeOpacity={0.7}>
                 <Ionicons name="people" size={20} color={RedesignColors.textSecondary} />
               </TouchableOpacity>
               <TouchableOpacity style={styles.circleIcon} onPress={() => setProfileModalVisible(true)} activeOpacity={0.7}>
                 <Ionicons name="person" size={20} color={RedesignColors.textSecondary} />
               </TouchableOpacity>
            </View>
          </View>

          {/* XP Card */}
          <View style={styles.levelCard}>
            <View style={styles.levelHeader}>
              <View>
                <Text style={styles.levelLabel}>Mevcut Seviye</Text>
                <Text style={styles.levelText}>⭐ Seviye {userStats.level}</Text>
              </View>
              <Text style={styles.xpText}>{userStats.xp} / {userStats.level * 100} XP</Text>
            </View>
            <View style={styles.progressContainer}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${Math.min(100, (userStats.xp / (userStats.level * 100)) * 100)}%` }
                ]} 
              />
            </View>
          </View>

          {/* KPSS Geri Sayım */}
          <View style={styles.countdownCard}>
            <View style={styles.countdownHeader}>
              <View style={styles.countdownIconWrap}>
                <Ionicons name="time" size={18} color={RedesignColors.teal} />
              </View>
              <View>
                <Text style={styles.countdownLabel}>KPSS 2026'ya Kalan Süre</Text>
                <Text style={styles.countdownDate}>27 Haziran 2026</Text>
              </View>
            </View>
            <View style={styles.countdownBoxRow}>
              <View style={styles.countdownBox}>
                <Text style={styles.countdownNum}>{String(countdown.days).padStart(3,'0')}</Text>
                <Text style={styles.countdownUnit}>Gün</Text>
              </View>
              <View style={styles.countdownSep}><Text style={styles.countdownSepText}>:</Text></View>
              <View style={styles.countdownBox}>
                <Text style={styles.countdownNum}>{String(countdown.hours).padStart(2,'0')}</Text>
                <Text style={styles.countdownUnit}>Saat</Text>
              </View>
              <View style={styles.countdownSep}><Text style={styles.countdownSepText}>:</Text></View>
              <View style={styles.countdownBox}>
                <Text style={styles.countdownNum}>{String(countdown.minutes).padStart(2,'0')}</Text>
                <Text style={styles.countdownUnit}>Dak</Text>
              </View>
              <View style={styles.countdownSep}><Text style={styles.countdownSepText}>:</Text></View>
              <View style={styles.countdownBox}>
                <Text style={[styles.countdownNum, { color: RedesignColors.accent }]}>{String(countdown.seconds).padStart(2,'0')}</Text>
                <Text style={styles.countdownUnit}>San</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Senin Keşif Yolun</Text>
          
          <View style={styles.grid}>
            <FeatureBox 
              title="Hızlandırılmış Deneme" 
              icon="document-text" 
              color={RedesignColors.accent} 
              onPress={() => router.push('/features/trial')} 
            />
            <FeatureBox 
              title={pomodoroActive ? "Odak Süresi" : "Zaman Odaklı Pomodoro"} 
              icon="timer" 
              color={RedesignColors.teal} 
              onPress={() => router.push('/features/pomodoro')} 
            />
            <FeatureBox 
              title="Önemli Ders Konuları" 
              icon="book" 
              color="#FFC157" 
              onPress={() => router.push('/features/lessons')} 
            />
            <FeatureBox 
              title="Haftalık Görev Planım" 
              icon="calendar" 
              color={RedesignColors.lavender} 
              onPress={() => router.push('/features/tasks')} 
            />
          </View>

          {/* AI Banner */}
          <TouchableOpacity 
            style={styles.aiSection}
            onPress={() => setChatModalVisible(true)}
            activeOpacity={0.8}
          >
            <View style={styles.aiCard}>
              <View style={styles.aiIllustration}>
                 <Ionicons name="sparkles" size={20} color="#fff" />
              </View>
              <View style={styles.aiContent}>
                 <Text style={styles.aiTitle}>Yapay Zeka Asistanı</Text>
                 <Text style={styles.aiSubtitle}>Hemen danış ve sor →</Text>
              </View>
              <Text style={styles.aiArrow}>›</Text>
            </View>
          </TouchableOpacity>

        </ScrollView>

        {/* AI Chat Modal */}
        <Modal visible={chatModalVisible} transparent animationType="slide" onRequestClose={() => setChatModalVisible(false)}>
          <View style={styles.chatModalOverlay}>
            <View style={styles.chatModalWindow}>
              <View style={styles.chatHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Ionicons name="sparkles" size={24} color={RedesignColors.lavender} />
                  <Text style={styles.chatHeaderTitle}>Yapay Zeka Asistanı</Text>
                </View>
                <TouchableOpacity onPress={() => setChatModalVisible(false)}>
                  <Ionicons name="close-circle" size={32} color={RedesignColors.textMuted} />
                </TouchableOpacity>
              </View>

              <ScrollView 
                ref={chatScrollViewRef}
                style={styles.messageList}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => chatScrollViewRef.current?.scrollToEnd({ animated: true })}
              >
                {messages.map((msg, index) => (
                  <View key={index} style={[styles.messageBubble, msg.sender === 'user' ? styles.userBubble : styles.botBubble]}>
                    {msg.attachment && (
                      msg.attachment.type === 'image' ? (
                        <Image source={{ uri: msg.attachment.uri }} style={styles.messageImage} resizeMode="cover" />
                      ) : (
                        <View style={styles.messageAttachment}>
                          <Ionicons name="document-text" size={24} color={msg.sender === 'user' ? '#fff' : RedesignColors.textPrimary} />
                          <Text style={{ color: RedesignColors.textPrimary, fontSize: 13 }}>{msg.attachment.name}</Text>
                        </View>
                      )
                    )}
                    <Text style={[styles.messageText, { marginTop: msg.attachment ? 8 : 0 }]}>{msg.text}</Text>
                  </View>
                ))}
                {isLoading && (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={RedesignColors.lavender} />
                    <Text style={styles.loadingText}>Asistan cevap yazıyor...</Text>
                  </View>
                )}
              </ScrollView>

              <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
                {selectedAttachment && (
                  <View style={styles.attachmentPreview}>
                    <View style={styles.attachmentItem}>
                      <Ionicons name={selectedAttachment.type === 'image' ? "image" : "document-text"} size={18} color={RedesignColors.teal} />
                      <Text style={styles.attachmentText} numberOfLines={1}>{selectedAttachment.name}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setSelectedAttachment(null)}>
                      <Ionicons name="close-circle" size={24} color="#FF6B6B" />
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.inputArea}>
                  <TouchableOpacity style={styles.attachButton} onPress={() => setAttachmentModalVisible(true)}>
                    <Ionicons name="add" size={26} color={RedesignColors.textSecondary} />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Asistanına sor veya dosya paylaş..."
                    placeholderTextColor={RedesignColors.textMuted}
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                  />
                  <TouchableOpacity 
                    style={[styles.sendButton, (!inputText.trim() && !selectedAttachment) && { opacity: 0.5 }]} 
                    onPress={sendMessage}
                    disabled={(!inputText.trim() && !selectedAttachment) || isLoading}
                  >
                    <Ionicons name="send" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </KeyboardAvoidingView>

              {/* Attachment Picker Modal */}
              <Modal visible={attachmentModalVisible} transparent animationType="fade">
                <View style={styles.attachmentModalOverlay}>
                  <View style={styles.attachmentModalContent}>
                    {!pendingPickerType ? (
                      <>
                        <Text style={styles.attachmentModalTitle}>Dosya Ekle</Text>
                        <Text style={styles.attachmentModalDesc}>
                          Sorunu çözmemize yardımcı olacak bir görsel veya belge seçebilirsin.
                        </Text>

                        <TouchableOpacity style={styles.attachmentActionBtn} onPress={() => setPendingPickerType('image')}>
                          <Ionicons name="image" size={24} color={RedesignColors.accent} />
                          <Text style={styles.attachmentActionText}>Galeriden Seç</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.attachmentActionBtn} onPress={() => setPendingPickerType('file')}>
                          <Ionicons name="document-attach" size={24} color={RedesignColors.teal} />
                          <Text style={styles.attachmentActionText}>Dosyalardan Seç</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.attachmentCancelBtn} onPress={() => {
                          setAttachmentModalVisible(false);
                          setPendingPickerType(null);
                        }}>
                          <Text style={styles.attachmentCancelText}>Vazgeç</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <View style={styles.permissionInfoView}>
                        <View style={styles.permissionIcon}>
                          <Ionicons 
                            name={pendingPickerType === 'image' ? "images-outline" : "folder-open-outline"} 
                            size={32} 
                            color={RedesignColors.teal} 
                          />
                        </View>
                        <Text style={styles.permissionTitle}>Erişim İzni Gerekiyor</Text>
                        <Text style={styles.permissionText}>
                          Seçtiğiniz {pendingPickerType === 'image' ? 'görsele' : 'belgeye'} erişebilmemiz için bir sonraki adımda sistem üzerinden Galeri/Dosya erişim izni vermeniz gerekebilir.
                        </Text>

                        <TouchableOpacity 
                          style={styles.confirmBtn} 
                          onPress={pendingPickerType === 'image' ? pickImage : pickDocument}
                        >
                          <Text style={styles.confirmBtnText}>Anladım, Devam Et</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                          style={styles.attachmentCancelBtn} 
                          onPress={() => setPendingPickerType(null)}
                        >
                          <Text style={styles.attachmentCancelText}>Geri Dön</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              </Modal>
            </View>
          </View>
        </Modal>

        {/* Profile Modal */}
        <Modal visible={profileModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => setProfileModalVisible(false)} />
            <View style={styles.profileMenu}>
               <TouchableOpacity style={{ alignSelf: 'flex-end', marginBottom: 15 }} onPress={() => setProfileModalVisible(false)}>
                 <Ionicons name="close-circle" size={32} color={RedesignColors.textMuted} />
               </TouchableOpacity>
                 <View style={{ alignItems: 'center', marginBottom: 25 }}>
                  <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: RedesignColors.bgElevated, justifyContent: 'center', alignItems: 'center', marginBottom: 15 }}>
                    <Ionicons name="person" size={46} color={RedesignColors.accent} />
                  </View>
                  <Text style={{ fontSize: 24, fontWeight: '900', color: RedesignColors.textPrimary }}>{user?.username || 'test'}</Text>
                  <Text style={{ color: RedesignColors.textSecondary, fontSize: 16, fontWeight: '600' }}>Premium Üye ✨</Text>
                </View>

                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18, borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.05)' }} 
                  onPress={() => { setProfileModalVisible(false); signOut(); }}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 107, 107, 0.1)', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="log-out-outline" size={24} color="#FF6B6B" />
                  </View>
                  <Text style={{ fontSize: 17, color: '#FF6B6B', fontWeight: '800' }}>Çıkış Yap</Text>
                </TouchableOpacity>
            </View>
          </View>
        </Modal>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const FeatureBox = ({ title, icon, color, onPress }: any) => (
  <TouchableOpacity style={styles.boxContainer} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.glassContent}>
       <View style={[styles.cardIconWrap, { backgroundColor: `${color}22` }]}>
         <Ionicons name={icon} size={22} color={color} />
       </View>
       <Text style={styles.boxTitle}>{title}</Text>
    </View>
  </TouchableOpacity>
);
