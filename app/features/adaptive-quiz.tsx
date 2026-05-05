import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { notesStyles as styles } from '../../styles/notes.styles';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { QuizData, QuizQuestion, QuizState } from '../../types/quiz.types';

const API = process.env.EXPO_PUBLIC_API_URL;

export default function AdaptiveQuizScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const [quizState, setQuizState] = useState<QuizState>({});

  const { data: quizData, isLoading, error, refetch } = useQuery<QuizData>({
    queryKey: ['adaptive-quiz'],
    queryFn: async () => {
      const response = await fetch(`${API}/quiz/adaptive`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.status !== 'success') throw new Error(data.message || 'Sınav yüklenemedi.');
      return data.data;
    },
    enabled: !!token,
  });

  const questions = quizData?.questions || [];

  const submitMutation = useMutation({
    mutationFn: async (results: any[]) => {
      const response = await fetch(`${API}/quiz/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ results }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Sonuçlar kaydedilemedi.');
      return data;
    },
    onSuccess: () => {
      Alert.alert('Tebrikler!', 'Sonuçların kaydedildi ve çalışma planın güncellendi.', [
        { text: 'Tamam', onPress: () => router.back() }
      ]);
      queryClient.invalidateQueries({ queryKey: ['user-performance'] });
    },
    onError: () => {
      Alert.alert('Hata', 'Sonuçlar kaydedilemedi.');
    }
  });

  const handleOptionSelect = (questionIdx: number, optionIdx: number) => {
    if (quizState[questionIdx]?.revealed) return;

    setQuizState(prev => ({
      ...prev,
      [questionIdx]: {
        selected: optionIdx,
        revealed: true,
      },
    }));
  };

  const getOptionLabel = (idx: number) => String.fromCharCode(65 + idx);

  const isCorrectOption = (questionIdx: number, optionIdx: number): boolean => {
    const q = questions[questionIdx];
    if (!q) return false;
    const label = getOptionLabel(optionIdx);
    return q.correctAnswer === label;
  };

  const getOptionStyle = (questionIdx: number, optionIdx: number) => {
    const state = quizState[questionIdx];
    if (!state?.revealed) {
      return state?.selected === optionIdx ? styles.quizOptionSelected : {};
    }
    const isCorrect = isCorrectOption(questionIdx, optionIdx);
    if (isCorrect) return styles.quizOptionCorrect;
    if (state.selected === optionIdx && !isCorrect) return styles.quizOptionWrong;
    return {};
  };

  const handleSubmit = async () => {
    const results = questions.map((q: QuizQuestion, idx: number) => ({
      questionId: q.id,
      isCorrect: isCorrectOption(idx, quizState[idx]?.selected || -1),
    }));
    submitMutation.mutate(results);
  };

  const answeredCount = Object.keys(quizState).length;

  if (isLoading) {
    return (
      <View style={[styles.spContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.errorText}>Zayıf olduğun konular analiz ediliyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color="#FF6B6B" />
        <Text style={styles.errorText}>{(error as Error).message}</Text>
        <TouchableOpacity style={[styles.sendBtn, { marginTop: 20 }]} onPress={() => refetch()}>
          <Text style={styles.sendBtnText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.spContainer}>
      <View style={styles.spHeader}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.spHeaderTitle}>AI Adaptif Sınav</Text>
        <Text style={styles.answeredCountText}>{answeredCount}/5</Text>
      </View>

      <ScrollView contentContainerStyle={styles.spScrollContent}>
        <View style={styles.systemNoteContainer}>
            <Text style={styles.systemNoteLabel}>SİSTEM NOTU:</Text>
            <Text style={styles.systemNoteText}>Bu 5 soru, geçmiş performansına göre en çok zorlandığın konulardan seçildi.</Text>
        </View>

        {questions.map((q: QuizQuestion, qIdx: number) => (
          <View key={q.id} style={styles.quizCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={styles.quizNumber}>{q.lesson} - {q.topic}</Text>
            </View>
            <Text style={styles.quizQuestion}>{q.content}</Text>

            {q.options.map((opt: any, oIdx: number) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.quizOption, getOptionStyle(qIdx, oIdx)]}
                onPress={() => handleOptionSelect(qIdx, oIdx)}
                disabled={quizState[qIdx]?.revealed}
              >
                <Text style={styles.quizOptionText}>{opt.label}) {opt.content}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {answeredCount === 5 && (
          <TouchableOpacity 
            style={[styles.sendBtn, { marginTop: 20 }]} 
            onPress={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendBtnText}>Sınavı Tamamla ve Verileri Güncelle</Text>}
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
