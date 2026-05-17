import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Modal, PanResponder, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';

import StudyRoomsTab from '@/components/social/StudyRoomsTab';
import FeedTab from '../../components/social/FeedTab';
import FriendsTab from '../../components/social/FriendsTab';
import LeaderboardTab from '../../components/social/LeaderboardTab';
import MessagesTab from '../../components/social/MessagesTab';

type TabType = 'feed' | 'messages' | 'friends' | 'leaderboard' | 'study-rooms';

export default function SocialScreen() {
  const router = useRouter();
  const { recentChats, setActiveChat } = useSocial();

  const [activeTab, setActiveTab] = useState<TabType>('feed');
  const [showTabSettings, setShowTabSettings] = useState(false);

  const DEFAULT_TAB_ORDER: TabType[] = ['feed', 'study-rooms', 'messages', 'friends', 'leaderboard'];
  const [tabOrder, setTabOrder] = useState<TabType[]>(DEFAULT_TAB_ORDER);

  const moveTab = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...tabOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < tabOrder.length) {
      [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
      setTabOrder(newOrder);
    }
  };

  const resetTabOrder = () => setTabOrder(DEFAULT_TAB_ORDER);

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 40 && Math.abs(gestureState.dy) < 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100) {
          router.push('/(tabs)');
        } else if (gestureState.dx < -100) {
          router.push('/(tabs)/explore');
        }
      },
    })
  ).current;

  const totalUnread = recentChats.reduce((sum: number, c: any) => sum + (c.unreadCount || 0), 0);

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
          <TouchableOpacity 
             key={tab} 
             style={[styles.tab, activeTab === tab && styles.activeTab]} 
             onPress={() => {
                 setActiveTab(tab); 
                 if (tab !== 'messages') setActiveChat(null);
             }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab === 'feed' ? 'Akış' : tab === 'study-rooms' ? 'Ders Odaları' : tab === 'messages' ? 'Mesajlar' : tab === 'friends' ? 'Arkadaşlar' : 'Liderlik'}
              </Text>
              {tab === 'messages' && totalUnread > 0 && (
                <View style={{ backgroundColor: '#FF6B6B', width: 8, height: 8, borderRadius: 4 }} />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'feed' && <FeedTab panHandlers={panResponder.panHandlers} setActiveTab={setActiveTab} />}
      {activeTab === 'leaderboard' && <LeaderboardTab panHandlers={panResponder.panHandlers} />}
      {activeTab === 'friends' && <FriendsTab panHandlers={panResponder.panHandlers} setActiveTab={setActiveTab} />}
      {activeTab === 'messages' && <MessagesTab panHandlers={panResponder.panHandlers} />}
      {activeTab === 'study-rooms' && <StudyRoomsTab panHandlers={panResponder.panHandlers} />}

      <Modal visible={showTabSettings} animationType="fade" transparent>
        <View style={styles.tabSettingsModal}>
          <View style={styles.tabSettingsContent}>
            <Text style={styles.tabSettingsTitle}>Sekme Düzeni</Text>
            <Text style={styles.tabSettingsSubtitle}>Sıralamayı değiştirmek için okları kullanın</Text>

            <View style={styles.tabSettingsList}>
              {tabOrder.map((tab, index) => (
                <View key={tab} style={styles.tabSettingsItem}>
                  <Ionicons 
                    name={tab === 'feed' ? 'newspaper' : tab === 'study-rooms' ? 'school' : tab === 'messages' ? 'chatbubbles' : tab === 'friends' ? 'people' : 'trophy'} 
                    size={20} 
                    color="#6C63FF" 
                  />
                  <Text style={styles.tabSettingsItemText}>
                    {tab === 'feed' ? 'Akış' : tab === 'study-rooms' ? 'Ders Odaları' : tab === 'messages' ? 'Mesajlar' : tab === 'friends' ? 'Arkadaşlar' : 'Liderlik'}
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
