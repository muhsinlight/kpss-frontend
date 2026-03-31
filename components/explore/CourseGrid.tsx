import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

const RESOURCES = [
  { title: 'Tarih', icon: 'flag', color: '#FF6B6B', items: '240 Not, 15 Test' },
  { title: 'Coğrafya', icon: 'earth', color: '#4ECDC4', items: '180 Not, 12 Test' },
  { title: 'Vatandaşlık', icon: 'balance-scale', color: '#6C63FF', items: '120 Not, 8 Test' },
  { title: 'Türkçe', icon: 'text', color: '#FFD700', items: '310 Not, 20 Test' },
  { title: 'Matematik', icon: 'calculator', color: '#FF9F43', items: '450 Not, 30 Test' },
  { title: 'Güncel Bilgiler', icon: 'newspaper', color: '#10AC84', items: '90 Not, 5 Test' },
];

export default function CourseGrid({ styles }: any) {
  const router = useRouter();

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Ders Kategorileri</Text>
      <View style={styles.grid}>
        {RESOURCES.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.resourceCard}
            onPress={() => router.push('/features/lessons')}
          >
            <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon as any} size={28} color={item.color} />
            </View>
            <Text style={styles.resourceTitle}>{item.title}</Text>
            <Text style={styles.resourceItems}>{item.items}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
