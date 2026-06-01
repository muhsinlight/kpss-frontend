import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
  ScrollView,
} from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { useStudyRooms } from '../../hooks/useStudyRooms';

export default function StudyRoomsTab({ panHandlers }: { panHandlers: any }) {
  const router = useRouter();
  const { rooms, isLoading, error, fetchRooms } = useStudyRooms();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();

  useEffect(() => {
    fetchRooms(selectedCategory);
  }, [fetchRooms, selectedCategory]);

  const categories = ['Matematik', 'Türkçe', 'Tarih', 'Coğrafya', 'Vatandaşlık'];

  const renderRoomItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.roomCard}
      onPress={() => router.push({
        pathname: '/features/study-room-detail' as any,
        params: { id: item.id }
      })}
    >
      <View style={styles.roomHeader}>
        <View style={styles.roomIcon}>
          <Ionicons name="school-outline" size={24} color={RedesignColors.lavender} />
        </View>
        <View style={styles.roomInfo}>
          <Text style={styles.roomName}>{item.name}</Text>
          <Text style={styles.roomTopic}>{item.topic}</Text>
        </View>
        <View style={styles.memberBadge}>
          <Ionicons name="people" size={12} color="#fff" />
          <Text style={styles.memberCount}>{item.currentMembers}/{item.maxMembers}</Text>
        </View>
      </View>
      <View style={styles.roomFooter}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <TouchableOpacity style={styles.joinButton}>
          <Text style={styles.joinButtonText}>Katıl</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const filteredRooms = selectedCategory 
    ? rooms.filter(room => room.category === selectedCategory)
    : rooms;

  return (
    <View style={styles.container} {...panHandlers}>
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity 
            style={[styles.filterItem, !selectedCategory && styles.activeFilter]}
            onPress={() => setSelectedCategory(undefined)}
          >
            <Text style={[styles.filterText, !selectedCategory && styles.activeFilterText]}>Tümü</Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <TouchableOpacity 
              key={category} 
              style={[styles.filterItem, selectedCategory === category && styles.activeFilter]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[styles.filterText, selectedCategory === category && styles.activeFilterText]}>{category}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredRooms}
        renderItem={renderRoomItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => fetchRooms(selectedCategory)} tintColor={RedesignColors.lavender} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cafe-outline" size={64} color={RedesignColors.bgElevated} />
            <Text style={styles.emptyText}>Şu an aktif çalışma odası bulunmuyor.</Text>
            <Text style={styles.emptySubtext}>İlk odayı sen başlatmak ister misin?</Text>
          </View>
        }
      />

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => router.push('/features/create-room' as any)}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  filterContainer: {
    paddingVertical: 12,
  },
  filterScroll: {
    paddingHorizontal: 16,
  },
  filterItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1A1A2E',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  activeFilter: {
    backgroundColor: RedesignColors.lavender,
    borderColor: RedesignColors.lavender,
  },
  filterText: {
    color: '#A0A0C0',
    fontSize: 14,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  roomCard: {
    backgroundColor: '#1A1A2E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  roomIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#252545',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  roomInfo: {
    flex: 1,
  },
  roomName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  roomTopic: {
    color: '#A0A0C0',
    fontSize: 14,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A4A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  memberCount: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  roomFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: '#252545',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    color: RedesignColors.lavender,
    fontSize: 12,
    fontWeight: '600',
  },
  joinButton: {
    backgroundColor: RedesignColors.lavender,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
  },
  joinButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#A0A0C0',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: RedesignColors.lavender,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: RedesignColors.lavender,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: `0px 4px 8px rgba(139, 127, 232, 0.3)`,
      },
    }),
  },
});
