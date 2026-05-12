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
import { parseAndRepair } from '../../utils/parseOptions';
import { formatQuestionText } from '../../utils/formatQuestionText';

const API = process.env.EXPO_PUBLIC_API_URL;

export default function QuickPracticeScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const [quizState, setQuizState] = useState<QuizState>({});
  const [quizMode, setQuizMode] = useState<'adaptive' | 'random'>('adaptive');

  const { data: quizData, isLoading, error, refetch } = useQuery<QuizData>({
    queryKey: ['adaptive-quiz'],
    queryFn: async () => {
      try {
        // First try adaptive (mistake-based) questions
        const response = await fetch(`${API}/quiz/adaptive`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        
        if (data.status === 'success' && data.data?.questions?.length > 0) {
          setQuizMode('adaptive');
          
          const validAdaptive = data.data.questions.filter((q: any) => {
              const txt = q.content || q.question || "";
              if (txt.length < 15) return false;
              if (/\\u[0-9a-fA-F]{3,4}/.test(txt)) return false;
              const singleLetterPattern = /(?:^|\s)[a-zA-ZçğıöşüÇĞİÖŞÜ](?:\s+[a-zA-ZçğıöşüÇĞİÖŞÜ]){4,}(?:\s|$)/;
              if (singleLetterPattern.test(txt)) return false;

              const hasLatex = txt.includes('\\frac') || txt.includes('\\sqrt') || txt.includes('\\int') || txt.includes('\\sum') || txt.includes('\\lim');
              if (hasLatex) return false;

              const lowerTxt = txt.toLowerCase();
              const contextWords = [
                  "yukarıdaki", "buna göre", "aşağıdaki", "unsurlardan", 
                  "özelliklerden hangileri", "buna bakarak", "bu parça", 
                  "parçaya göre", "parçada", "bu metne", "metne göre", 
                  "metinde", "bu diyalog", "bu tablo",
                  "sıkıştırıldığında", "sıkıştırma", "sıkğırğ", "tanımlanıyor", 
                  "tanımlanan", "kurala göre", "kuralına göre"
              ];
              if (contextWords.some(w => lowerTxt.includes(w)) && txt.length < 160) {
                  return false;
              }

              const cleanedStart = lowerTxt.replace(/^\s*(?:\d+[\)\.\-]?\s*)+/, '').trim();
              const directRootPhrases = ['bu parçaya', 'bu parçada', 'parçaya göre', 'parçada', 'bu metne', 'bu metinde', 'metne göre', 'metinde'];
              if (directRootPhrases.some(p => cleanedStart.startsWith(p))) {
                  return false;
              }

              const optsList = parseAndRepair(q.options);
              if (optsList.length < 5) return false;

              for (const opt of optsList) {
                  if (singleLetterPattern.test(opt.value)) return false;
              }

              return true;
          });

          // Ensure options are correctly formatted
          const mappedQuestions = validAdaptive.map((q: any) => ({
            ...q,
            options: Array.isArray(q.options)
              ? q.options.map((o: any, idx: number) => ({
                  id: o.id || String(idx),
                  label: o.label || String.fromCharCode(65 + idx),
                  content: typeof o === 'string' ? o : (o.content || o.text || String(o))
                }))
              : Object.entries(q.options || {}).map(([key, val]) => ({
                  id: key,
                  label: key,
                  content: typeof val === 'string' ? val : (val as any).content || String(val)
                }))
          }));
          return { ...data.data, questions: mappedQuestions };
        }
      } catch (e) {
        console.log('Adaptive quiz fetch failed, trying random...');
      }

      // Fallback to random questions if adaptive fails or has no questions
      const randomResponse = await fetch(`${API}/trial-exams/quick`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const randomData = await randomResponse.json();
      
        if (randomData.questions && randomData.questions.length > 0) {
        setQuizMode('random');
        
        const filteredRandom = randomData.questions.filter((q: any) => {
            const txt = q.content || q.question || "";
            if (txt.length < 15) return false;
            if (/\\u[0-9a-fA-F]{3,4}/.test(txt)) return false;
            const singleLetterPattern = /(?:^|\s)[a-zA-ZçğıöşüÇĞİÖŞÜ](?:\s+[a-zA-ZçğıöşüÇĞİÖŞÜ]){4,}(?:\s|$)/;
            if (singleLetterPattern.test(txt)) return false;

            const hasLatex = txt.includes('\\frac') || txt.includes('\\sqrt') || txt.includes('\\int') || txt.includes('\\sum') || txt.includes('\\lim');
            if (hasLatex) return false;

            const lowerTxt = txt.toLowerCase();
            const contextWords = [
                "yukarıdaki", "buna göre", "aşağıdaki", "unsurlardan", 
                "özelliklerden hangileri", "buna bakarak", "bu parça", 
                "parçaya göre", "parçada", "bu metne", "metne göre", 
                "metinde", "bu diyalog", "bu tablo",
                "sıkıştırıldığında", "sıkıştırma", "sıkğırğ", "tanımlanıyor", 
                "tanımlanan", "kurala göre", "kuralına göre"
            ];
            if (contextWords.some(w => lowerTxt.includes(w)) && txt.length < 160) {
                return false;
            }

            const cleanedStart = lowerTxt.replace(/^\s*(?:\d+[\)\.\-]?\s*)+/, '').trim();
            const directRootPhrases = ['bu parçaya', 'bu parçada', 'parçaya göre', 'parçada', 'bu metne', 'bu metinde', 'metne göre', 'metinde'];
            if (directRootPhrases.some(p => cleanedStart.startsWith(p))) {
                return false;
            }

            const optsList = parseAndRepair(q.options);
            if (optsList.length < 5) return false;

            for (const opt of optsList) {
                if (singleLetterPattern.test(opt.value)) return false;
            }

            return true;
        });

        // Map trial questions to quiz format if needed
        const questions = filteredRandom.slice(0, 5).map((q: any) => ({
          id: q.id,
          content: q.content || q.question,
          lesson: q.lesson || 'Karma',
          topic: q.topic || 'Genel',
          correctAnswer: q.correctAnswer,
          options: Array.isArray(q.options) 
            ? q.options.map((o: any, idx: number) => ({
                id: o.id || String(idx),
                label: o.label || String.fromCharCode(65 + idx),
                content: typeof o === 'string' ? o : (o.content || o.text || String(o))
              }))
            : Object.entries(q.options || {}).map(([key, val]) => ({
                id: key,
                label: key,
                content: typeof val === 'string' ? val : (val as any).content || String(val)
              }))
        }));
        return { questions };
      }
      
      throw new Error('Şu an soru yüklenemedi. Lütfen sonra tekrar deneyiniz.');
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
      if (!response.ok) throw new Error('Sonuçlar kaydedilemedi.');
      return await response.json();
    },
    onSuccess: () => {
      Alert.alert('Tebrikler!', 'Pratik tamamlandı! Performans verilerin güncellendi.', [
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
    // Handle both Label based comparison (A, B, C) and direct content if necessary
    return q.correctAnswer === label || q.correctAnswer === q.options[optionIdx]?.content;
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
        <Text style={styles.errorText}>Sorular hazırlanıyor...</Text>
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
        <Text style={styles.spHeaderTitle}>
          {quizMode === 'adaptive' ? 'Yanlış Giderme' : 'Hızlı Pratik'}
        </Text>
        <Text style={styles.answeredCountText}>{answeredCount}/{questions.length}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.spScrollContent}>
        <View style={[styles.systemNoteContainer, { backgroundColor: quizMode === 'adaptive' ? 'rgba(78, 205, 196, 0.1)' : 'rgba(108, 99, 255, 0.1)' }]}>
            <Text style={[styles.systemNoteLabel, { color: quizMode === 'adaptive' ? '#4ECDC4' : '#6C63FF' }]}>
              {quizMode === 'adaptive' ? 'ANALİZ SONUCU:' : 'GÜNLÜK PRATİK:'}
            </Text>
            <Text style={styles.systemNoteText}>
              {quizMode === 'adaptive' 
                ? 'Bu sorular, geçmişte yanlış yaptığın veya zorlandığın konulardan seçildi.' 
                : 'Zayıf olduğun konu bulunamadı, senin için günün rastgele sorularını seçtik.'}
            </Text>
        </View>

        {questions.map((q: QuizQuestion, qIdx: number) => (
          <View key={q.id} style={styles.quizCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={styles.quizNumber}>{q.lesson} - {q.topic}</Text>
            </View>
            {formatQuestionText(q.content)}

            {q.options.map((opt: any, oIdx: number) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.quizOption, getOptionStyle(qIdx, oIdx)]}
                onPress={() => handleOptionSelect(qIdx, oIdx)}
                disabled={quizState[qIdx]?.revealed}
              >
                <Text style={styles.quizOptionText}>{opt.label || getOptionLabel(oIdx)}) {opt.content}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {answeredCount === questions.length && (
          <TouchableOpacity 
            style={[styles.sendBtn, { marginTop: 20 }]} 
            onPress={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendBtnText}>Pratiği Tamamla</Text>}
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
