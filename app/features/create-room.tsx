import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RedesignColors } from '../../constants/theme';
import { useStudyRooms } from '../../hooks/useStudyRooms';

export default function CreateRoomScreen() {
  const router = useRouter();
  const { createRoom } = useStudyRooms();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    topic: '',
    category: 'Matematik',
    maxMembers: 5,
    isPrivate: false,
  });

  const categories = ['Matematik', 'Türkçe', 'Tarih', 'Coğrafya', 'Vatandaşlık'];

  const handleCreate = async () => {
    if (!form.name || !form.topic) {
      Alert.alert('Hata', 'Lütfen oda ismi ve konu başlığını doldurun.');
      return;
    }

    setLoading(true);
    try {
      const room = await createRoom(form);
      if (room) {
        router.replace({
          pathname: '/features/study-room-detail' as any,
          params: { id: room.id }
        });
      }
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Oda oluşturulurken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Yeni Oda Oluştur</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Oda İsmi</Text>
          <TextInput
            style={styles.input}
            placeholder="Örn: Gece Tayfası Çalışıyor"
            placeholderTextColor="#555D7A"
            value={form.name}
            onChangeText={(text) => setForm({ ...form, name: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Çalışma Konusu</Text>
          <TextInput
            style={styles.input}
            placeholder="Örn: Türev ve İntegral"
            placeholderTextColor="#555D7A"
            value={form.topic}
            onChangeText={(text) => setForm({ ...form, topic: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Kategori</Text>
          <View style={styles.categoryContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBadge,
                  form.category === cat && styles.activeCategory,
                ]}
                onPress={() => setForm({ ...form, category: cat })}
              >
                <Text
                  style={[
                    styles.categoryText,
                    form.category === cat && styles.activeCategoryText,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Üye Limiti ({form.maxMembers})</Text>
          <View style={styles.memberLimitContainer}>
            {[2, 3, 4, 5, 10].map((num) => (
              <TouchableOpacity
                key={num}
                style={[
                  styles.limitBadge,
                  form.maxMembers === num && styles.activeLimit,
                ]}
                onPress={() => setForm({ ...form, maxMembers: num })}
              >
                <Text
                  style={[
                    styles.limitText,
                    form.maxMembers === num && styles.activeLimitText,
                  ]}
                >
                  {num}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.createButton, loading && styles.disabledButton]} 
          onPress={handleCreate}
          disabled={loading}
        >
          <Text style={styles.createButtonText}>
            {loading ? 'Oluşturuluyor...' : 'Odayı Başlat'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A4A',
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    color: '#A0A0C0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1A1A2E',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1A1A2E',
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  activeCategory: {
    backgroundColor: RedesignColors.lavender,
    borderColor: RedesignColors.lavender,
  },
  categoryText: {
    color: '#A0A0C0',
    fontSize: 14,
    fontWeight: '600',
  },
  activeCategoryText: {
    color: '#fff',
  },
  memberLimitContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  limitBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A1A2E',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A4A',
  },
  activeLimit: {
    backgroundColor: RedesignColors.teal,
    borderColor: RedesignColors.teal,
  },
  limitText: {
    color: '#A0A0C0',
    fontSize: 16,
    fontWeight: 'bold',
  },
  activeLimitText: {
    color: '#fff',
  },
  createButton: {
    backgroundColor: RedesignColors.lavender,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 20,
    ...Platform.select({
      ios: {
        shadowColor: RedesignColors.lavender,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: `0px 4px 8px rgba(139, 127, 232, 0.3)`,
      },
    }),
  },
  disabledButton: {
    opacity: 0.7,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
