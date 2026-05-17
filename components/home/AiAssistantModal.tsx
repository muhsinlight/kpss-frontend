import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useSocial } from '../../context/SocialContext';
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

interface AiAssistantModalProps {
  visible: boolean;
  onClose: () => void;
  initialQuestion?: string;
}

export default function AiAssistantModal({ visible, onClose, initialQuestion }: AiAssistantModalProps) {
  const { token, signOut } = useAuth();
  const { canSendAiMessage, incrementAiRequest } = useSocial();

  const [messages, setMessages] = useState<Message[]>([
    { text: "Merhaba! Ben KPSS Soru Çözücü. Çözemediğin soruları bana gönderebilirsin, senin için adım adım açıklayabilirim.", sender: 'bot' }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedAttachment, setSelectedAttachment] = useState<Message['attachment'] | null>(null);
  const [attachmentModalVisible, setAttachmentModalVisible] = useState(false);
  const [pendingPickerType, setPendingPickerType] = useState<'image' | 'file' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSentInitial, setHasSentInitial] = useState(false);
  const chatScrollViewRef = useRef<ScrollView>(null);

  React.useEffect(() => {
    if (visible && initialQuestion && !hasSentInitial) {
      setHasSentInitial(true);
      handleInitialQuestion(initialQuestion);
    } else if (!visible) {
      setHasSentInitial(false);
    }
  }, [visible, initialQuestion, hasSentInitial]);

  const handleInitialQuestion = async (qText: string) => {
    // Biraz gecikmeli gönderelim ki modal açılsın
    setTimeout(() => {
        setMessages(prev => [...prev, { text: qText, sender: 'user' }]);
        processSendMessage(qText, null);
    }, 500);
  };


  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.3,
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
    const userMessage = inputText.trim();
    const attachment = selectedAttachment;
    setInputText('');
    setSelectedAttachment(null);
    setMessages(prev => [...prev, { text: userMessage, sender: 'user', attachment: attachment || undefined }]);
    await processSendMessage(userMessage, attachment);
  };

  const processSendMessage = async (userMessage: string, attachment: Message['attachment'] | null) => {
    if (!canSendAiMessage()) {
      Alert.alert("Sınır", "Ücretsiz günlük soru hakkınız dolmuştur.");
      return;
    }
    if (!token) {
      Alert.alert("Hata", "Oturumunuzun süresi dolmuş olabilir. Lütfen tekrar giriş yapın.");
      onClose();
      signOut();
      return;
    }

    setIsLoading(true);

    try {
      if (!incrementAiRequest()) return;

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
        onClose();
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
    } catch {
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
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.chatModalOverlay}>
        <View style={styles.chatModalWindow}>
          <View style={styles.chatHeader}>
            <View style={styles.rowHeader}>
              <Ionicons name="sparkles" size={24} color={RedesignColors.lavender} />
              <Text style={styles.chatHeaderTitle}>KPSS Soru Çözücü</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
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
                      <Text style={styles.attachmentName}>{msg.attachment.name}</Text>
                    </View>
                  )
                )}
                <Text style={[styles.messageText, msg.attachment && styles.marginTop8]}>{msg.text}</Text>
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
                placeholder="Çözemediğin yerleri sor..."
                placeholderTextColor={RedesignColors.textMuted}
                value={inputText}
                onChangeText={setInputText}
                multiline
              />
              <TouchableOpacity 
                style={[styles.sendButton, (!inputText.trim() && !selectedAttachment) && styles.opacity05]} 
                onPress={sendMessage}
                disabled={(!inputText.trim() && !selectedAttachment) || isLoading}
              >
                <Ionicons name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>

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
  );
}
