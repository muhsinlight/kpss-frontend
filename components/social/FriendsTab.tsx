import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSocial } from '../../context/SocialContext';
import { socialStyles as styles } from '../../styles/social.styles';
import { getAvatarColor, getTimeAgo } from './SocialUtils';

interface FriendsTabProps {
  panHandlers?: any;
  setActiveTab: (tab: any) => void;
}

export default function FriendsTab({ panHandlers, setActiveTab }: FriendsTabProps) {
  const {
    friends, friendRequests, searchUsers, sendFriendRequest,
    acceptFriendRequest, rejectFriendRequest, setActiveChat,
    myNickname, isLoadingFriends, fetchFriends, fetchFriendRequests,
    fetchConversation,
  } = useSocial();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length >= 2) {
      setIsSearching(true);
      const results = await searchUsers(query);
      setSearchResults(results);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  };

  const handleSendRequest = async (nickname: string) => {
    await sendFriendRequest(nickname);
    setSearchResults(prev => prev.filter(r => r.nickname !== nickname));
  };

  return (
    <ScrollView 
        style={styles.friendsContainer} 
        showsVerticalScrollIndicator={false}
        {...panHandlers}
    >
      {/* My Nickname Card */}
      {myNickname && (
        <View style={{ 
          backgroundColor: 'rgba(108,99,255,0.1)', 
          marginHorizontal: 16, marginTop: 8, marginBottom: 12,
          padding: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10,
          borderWidth: 1, borderColor: 'rgba(108,99,255,0.2)',
        }}>
          <Ionicons name="person-circle" size={24} color="#6C63FF" />
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#888', fontSize: 11 }}>Senin Nicknamen</Text>
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: 'bold' }}>{myNickname}</Text>
          </View>
        </View>
      )}

      {/* Search */}
      <View style={styles.friendsSearchContainer}>
        <TextInput
          style={styles.friendsSearchInput}
          placeholder="Nickname ile kullanıcı ara..."
          placeholderTextColor="#555"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      {/* Search Results */}
      {isSearching && (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#6C63FF" />
        </View>
      )}
      {searchResults.length > 0 && (
        <View>
          <Text style={styles.sectionLabelPH16}>Arama Sonuçları</Text>
          {searchResults.map((result: any) => (
            <View key={result.id} style={styles.searchResultItem}>
              <View style={[styles.friendAvatar, { backgroundColor: getAvatarColor(result.nickname) }]}>
                <Text style={styles.friendAvatarText}>{result.nickname[0]}</Text>
              </View>
              <View style={styles.friendInfo}>
                <Text style={styles.friendName}>{result.nickname}</Text>
                {result.level && <Text style={{ color: '#888', fontSize: 12 }}>Seviye {result.level}</Text>}
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <TouchableOpacity
                  style={{ backgroundColor: 'rgba(108,99,255,0.15)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 }}
                  onPress={() => { setActiveChat(result.id); fetchConversation(result.id); setActiveTab('messages'); }}
                >
                  <Ionicons name="chatbubble" size={14} color="#6C63FF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.addFriendBtn} onPress={() => handleSendRequest(result.nickname)}>
                  <Text style={styles.addFriendBtnText}>Ekle</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Friend Requests */}
      {friendRequests.length > 0 && (
        <View style={styles.friendRequestsSection}>
          <Text style={styles.sectionLabel}>Arkadaşlık İstekleri ({friendRequests.length})</Text>
          {friendRequests.map(request => (
            <View key={request.friendshipId} style={styles.friendRequestItem}>
              <View style={styles.friendRequestAvatar}>
                <Text style={styles.friendRequestAvatarText}>{request.from.nickname[0]}</Text>
              </View>
              <View style={styles.friendRequestInfo}>
                <Text style={styles.friendRequestName}>{request.from.nickname}</Text>
                <Text style={styles.friendRequestTime}>{getTimeAgo(request.sentAt)}</Text>
              </View>
              <View style={styles.friendRequestActions}>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => acceptFriendRequest(request.friendshipId)}>
                  <Text style={styles.acceptBtnText}>Kabul</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => rejectFriendRequest(request.friendshipId)}>
                  <Text style={styles.rejectBtnText}>Sil</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Friends List */}
      <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
        <Text style={styles.sectionLabel}>Arkadaşlarım ({friends.length})</Text>
      </View>
      {isLoadingFriends ? (
        <View style={{ padding: 40, alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      ) : friends.length === 0 ? (
        <View style={{ padding: 40, alignItems: 'center' }}>
          <Ionicons name="people-outline" size={48} color="#333" />
          <Text style={{ color: '#666', marginTop: 12, textAlign: 'center' }}>
            Henüz arkadaşın yok.{'\n'}Yukarıdan nickname ile arayabilirsin!
          </Text>
        </View>
      ) : (
        friends.map(friend => (
          <TouchableOpacity key={friend.id} style={styles.friendItem} onPress={() => { setActiveChat(friend.id); setActiveTab('messages'); }}>
            <View style={styles.relative}>
              <View style={[styles.friendAvatar, { backgroundColor: getAvatarColor(friend.nickname) }]}>
                <Text style={styles.friendAvatarText}>{friend.nickname[0]}</Text>
              </View>
            </View>
            <View style={styles.friendInfo}>
              <Text style={styles.friendName}>{friend.nickname}</Text>
              {friend.level && <Text style={{ color: '#888', fontSize: 12 }}>Seviye {friend.level}</Text>}
            </View>
            <TouchableOpacity style={styles.friendChatBtn} onPress={() => { setActiveChat(friend.id); setActiveTab('messages'); }}>
              <Ionicons name="chatbubble" size={18} color="#6C63FF" />
            </TouchableOpacity>
          </TouchableOpacity>
        ))
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
