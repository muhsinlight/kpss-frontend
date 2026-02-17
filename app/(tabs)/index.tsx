
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { homeStyles as styles } from '../../styles/home.styles';

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [messages, setMessages] = useState<{ text: string, sender: 'user' | 'bot' }[]>([]);
  const [inputText, setInputText] = useState('');
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      Alert.alert("Fotoğraf Seçildi", "Fotoğraf başarıyla yüklendi.");
      // Here create API call to upload photo
    }
  };


  const sendMessage = () => {
    if (inputText.trim()) {
      setMessages([...messages, { text: inputText, sender: 'user' }]);
      setInputText('');
      // Mock Bot Response
      setTimeout(() => {
        setMessages(prev => [...prev, { text: "Mesajınız alındı. Size nasıl yardımcı olabilirim?", sender: 'bot' }]);
      }, 1000);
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
            
            <TouchableOpacity style={styles.menuItem} onPress={() => {
              setProfileModalVisible(false);
              // router.push('/profile'); // Future profile page
            }}>
              <Ionicons name="person-outline" size={24} color="#fff" />
              <Text style={styles.menuItemText}>Profilim</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => {
              setProfileModalVisible(false);
              // router.push('/settings'); 
            }}>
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

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Chat Area Section */}
        <View style={styles.chatSection}>
          <Text style={styles.sectionTitle}>Asistanın Burada</Text>
          <View style={styles.chatWindow}>
            {messages.length === 0 ? (
              <Text style={styles.emptyChatText}>Merak ettiğin bir şey var mı?</Text>
            ) : (
              <ScrollView style={styles.messageList}>
                {messages.map((msg, index) => (
                  <View key={index} style={[styles.messageBubble, msg.sender === 'user' ? styles.userBubble : styles.botBubble]}>
                    <Text style={styles.messageText}>{msg.text}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
            <View style={styles.inputRow}>
              <TextInput
                style={styles.chatInput}
                placeholder="Bir soru sor..."
                placeholderTextColor="#999"
                value={inputText}
                onChangeText={setInputText}
              />
              <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
                <Ionicons name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Feature Grid */}
        <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
        <View style={styles.grid}>
          <FeatureBox 
            title="Deneme Çöz" 
            icon="document-text" 
            color="#FF6B6B" 
            onPress={() => router.push('/features/trial')} 
          />
          <FeatureBox 
            title="Pomodoro" 
            icon="timer" 
            color="#4ECDC4" 
            onPress={() => router.push('/features/pomodoro')} 
          />
          <FeatureBox 
            title="Görevlerim" 
            icon="checkbox" 
            color="#FFE66D" 
            onPress={() => router.push('/features/tasks')} 
          />
          <FeatureBox 
            title="Fotoğraf Yükle" 
            icon="camera" 
            color="#1A535C" 
            onPress={pickImage} 
          />
          <FeatureBox 
            title="İstatistikler" 
            icon="stats-chart" 
            color="#6C63FF" 
            onPress={() => router.push('/features/statistics')} 
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const FeatureBox = ({ title, icon, color, onPress }: { title: string, icon: keyof typeof Ionicons.glyphMap, color: string, onPress: () => void }) => (
  <TouchableOpacity style={[styles.box, { backgroundColor: color }]} onPress={onPress}>
    <Ionicons name={icon} size={32} color="#fff" />
    <Text style={styles.boxTitle}>{title}</Text>
  </TouchableOpacity>
);
