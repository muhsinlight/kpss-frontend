import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, getTimeAgo } from './SocialUtils';

interface FriendsTabProps {
  panHandlers?: any;
  setActiveTab: (tab: any) => void;
}

export default function FriendsTab({ panHandlers, setActiveTab }: FriendsTabProps) {
  const { friends, friendRequests, searchUsers, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, setActiveChat } = useSocial();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) setSearchResults(searchUsers(query));
    else setSearchResults([]);
  };

  return (
    <ScrollView 
        style={styles.friendsContainer} 
        showsVerticalScrollIndicator={false}
        {...panHandlers}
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
          <Text style={styles.sectionLabelPH16}>Arama Sonuçları</Text>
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
          <View style={styles.relative}>
            <View style={[styles.friendAvatar, { backgroundColor: getAvatarColor(friend.username) }]}>
              <Text style={styles.friendAvatarText}>{friend.username[0]}</Text>
            </View>
            <View style={[styles.friendOnlineIndicator, friend.isOnline ? styles.onlineBg : styles.offlineBg]} />
          </View>
          <View style={styles.friendInfo}>
            <Text style={styles.friendName}>{friend.username}</Text>
            <Text style={[styles.friendStatus, friend.isOnline ? styles.onlineText : styles.offlineText]}>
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
}
