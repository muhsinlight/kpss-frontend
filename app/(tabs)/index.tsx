import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { homeStyles as styles } from '../../styles/home.styles';

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut, token } = useAuth();
  const [messages, setMessages] = useState<{ text: string, sender: 'user' | 'bot' }[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const chatScrollViewRef = React.useRef<ScrollView>(null);

  const sendMessage = async () => {
    if (inputText.trim() && !isLoading) {
      const currentInput = inputText.trim();
      setMessages(prev => [...prev, { text: currentInput, sender: 'user' }]);
      setInputText('');
      setIsLoading(true);
      
      try {
        const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ message: currentInput })
        });

        const result = await response.json();
        
        // Screenshot confirms success is indicated by 'status' field being 'success'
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

  const handleSignOut = () => {
    setProfileModalVisible(false);
    if (Platform.OS === 'web') {
      const confirmed = window.confirm("Oturumu kapatmak istediğinize emin misiniz?");
      if (confirmed) {
        signOut();
      }
    } else {
      Alert.alert(
        "Çıkış Yap",
        "Oturumu kapatmak istediğinize emin misiniz?",
        [
          { text: "Vazgeç", style: "cancel" },
          { text: "Çıkış Yap", style: "destructive", onPress: signOut }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Profile Modal */}
        {profileModalVisible && (
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.modalCloseArea} 
              onPress={() => setProfileModalVisible(false)} 
            />
            <View style={styles.profileMenu}>
              <View style={styles.menuHeader}>
                <Ionicons name="person-circle" size={60} color="#6C63FF" />
                <Text style={styles.menuUsername}>{user?.username || 'Kullanıcı'}</Text>
                <Text style={styles.menuEmail}>Öğrenci Hesabı</Text>
              </View>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity style={styles.menuItem} onPress={() => setProfileModalVisible(false)}>
                <Ionicons name="person-outline" size={24} color="#fff" />
                <Text style={styles.menuItemText}>Profilim</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => setProfileModalVisible(false)}>
                <Ionicons name="settings-outline" size={24} color="#fff" />
                <Text style={styles.menuItemText}>Ayarlar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.menuItem, styles.signOutItem]} onPress={handleSignOut}>
                <Ionicons name="log-out-outline" size={24} color="#FF6B6B" />
                <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>Çıkış Yap</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba,</Text>
            <Text style={styles.username}>{user?.username || 'Kullanıcı'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton} 
            onPress={() => setProfileModalVisible(true)}
          >
            <Ionicons name="person-circle" size={40} color="#6C63FF" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Feature Grid */}
          <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
          <View style={styles.grid}>
            <FeatureBox title="Deneme Çöz" icon="document-text" color="#FF6B6B" onPress={() => router.push('/features/trial')} />
            <FeatureBox title="Pomodoro" icon="timer" color="#4ECDC4" onPress={() => router.push('/features/pomodoro')} />
            <FeatureBox title="Görevlerim" icon="checkbox" color="#FFE66D" onPress={() => router.push('/features/tasks')} />
            <FeatureBox title="İstatistikler" icon="stats-chart" color="#6C63FF" onPress={() => router.push('/features/statistics')} />
          </View>

          {/* Chat Area Section */}
          <View style={styles.chatSection}>
            <Text style={styles.sectionTitle}>Asistanın Burada</Text>
            <View style={styles.chatWindow}>
              {messages.length === 0 && !isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <Text style={styles.emptyChatText}>Merak ettiğin bir şey var mı?</Text>
                </View>
              ) : (
                <ScrollView 
                  style={styles.messageList}
                  ref={chatScrollViewRef}
                  onContentSizeChange={() => chatScrollViewRef.current?.scrollToEnd({ animated: true })}
                >
                  {messages.map((msg, index) => (
                    <View key={index} style={[styles.messageBubble, msg.sender === 'user' ? styles.userBubble : styles.botBubble]}>
                      <Text style={styles.messageText}>{msg.text}</Text>
                    </View>
                  ))}
                  {isLoading && (
                    <View style={[styles.messageBubble, styles.botBubble, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                      <ActivityIndicator size="small" color="#6C63FF" />
                      <Text style={styles.messageText}>Asistan cevap veriyor...</Text>
                    </View>
                  )}
                </ScrollView>
              )}
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.chatInput}
                  placeholder="Bir soru sor..."
                  placeholderTextColor="#999"
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={sendMessage}
                  blurOnSubmit={false}
                />
                <TouchableOpacity 
                  style={[styles.sendButton, (!inputText.trim() || isLoading) && { opacity: 0.5 }]} 
                  onPress={sendMessage}
                  disabled={!inputText.trim() || isLoading}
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

const FeatureBox = ({ title, icon, color, onPress }: { title: string, icon: keyof typeof Ionicons.glyphMap, color: string, onPress: () => void }) => (
  <TouchableOpacity style={[styles.box, { backgroundColor: color }]} onPress={onPress}>
    <Ionicons name={icon} size={32} color="#fff" />
    <Text style={styles.boxTitle}>{title}</Text>
  </TouchableOpacity>
);
