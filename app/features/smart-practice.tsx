import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { notesStyles as styles } from '../../styles/notes.styles';
import { SmartPracticeResult } from '../../types/notes.types';

const API = process.env.EXPO_PUBLIC_API_URL;

type QuizState = {
  [questionIdx: number]: {
    selected: number | null;
    revealed: boolean;
  };
};

const LOADING_MESSAGES = [
  "Soruyu tarıyorum...",
  "Konuyu analiz ediyorum...",
  "Senin için benzer sorular hazırlıyorum...",
  "KPSS müfredatına uygunluğu kontrol ediliyor...",
  "Neredeyse hazır, son dokunuşlar yapılıyor...",
  "Çözüm adımları tek tek hesaplanıyor...",
];

function DynamicLoadingMessage() {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Text style={{ color: '#6C63FF', fontSize: 13, fontWeight: '600', marginTop: 10, textAlign: 'center' }}>
      {LOADING_MESSAGES[msgIdx]}
    </Text>
  );
}

const cleanQuestionText = (text: string) => {
  if (!text) return '';
  // Removes listed options from the bottom of the question body (e.g. A) 1/12 ...)
  return text.replace(/[\r\n\s]+[A-E]\s*[).\-][\s\S]*$/i, '').trim();
};

export default function SmartPracticeScreen() {
  const router = useRouter();
  const { token } = useAuth();

  // ─── State ─────────────────────────────────
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [userMessage, setUserMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SmartPracticeResult | null>(null);
  const [quizState, setQuizState] = useState<QuizState>({});
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [showOriginalSolution, setShowOriginalSolution] = useState(false);

  // ─── Fetch Recent Sessions ─────────────────
  const fetchRecentSessions = async () => {
    try {
      const response = await fetch(`${API}/ai-solver/sessions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setRecentSessions(data.data.sessions || []);
        }
      }
    } catch (err) {
      console.error('Fetch sessions error:', err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchRecentSessions();
    }
  }, [token]);

  // ─── Image Picking ─────────────────────────
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('İzin Gerekli', 'Kamera kullanmak için izin vermeniz gerekiyor.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.3,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      setResult(null);
      setQuizState({});
      // Automatic upload for "pat diye" experience
      handleSubmit(uri);
    }
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.3,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      setResult(null);
      setQuizState({});
      // Automatic upload for "pat diye" experience
      handleSubmit(uri);
    }
  };

  // ─── Submit to AI ──────────────────────────
  const handleSubmit = async (overrideUri?: string) => {
    const targetUri = overrideUri || imageUri;
    if (!targetUri) return;

    setIsLoading(true);
    setResult(null);
    setQuizState({});
    setShowOriginalSolution(false);

    try {
      const formData = new FormData();
      formData.append('image', {
        uri: targetUri,
        type: 'image/jpeg',
        name: `question_${Date.now()}.jpg`,
      } as any);

      if (userMessage.trim()) {
        formData.append('message', userMessage.trim());
      }

      const response = await fetch(`${API}/ai-solver/smart-practice`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success' && data.data) {
          setResult(data.data);
        } else {
          Alert.alert('Hata', 'AI sonucu işlenemedi. Lütfen tekrar deneyin.');
        }
      } else {
        const errorData = await response.json().catch(() => null);
        Alert.alert('Hata', errorData?.message || 'Benzer sorular oluşturulamadı. Lütfen tekrar deneyin.');
      }
    } catch (err) {
      console.error('Smart practice error:', err);
      Alert.alert('Bağlantı Hatası', 'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.');
    } finally {
      setIsLoading(false);
      fetchRecentSessions(); // Refresh list after new generation
    }
  };

  const loadSession = (session: any) => {
    setResult(session.result);
    setQuizState({});
    setShowOriginalSolution(false);
    setImageUri(null); // Don't show image for past sessions unless stored
  };

  // ─── Quiz Interaction ──────────────────────
  const handleOptionSelect = (questionIdx: number, optionIdx: number) => {
    // Don't allow re-selection
    if (quizState[questionIdx]?.revealed) return;

    setQuizState(prev => ({
      ...prev,
      [questionIdx]: {
        selected: optionIdx,
        revealed: true,
      },
    }));
  };

  const getOptionLabel = (idx: number) => {
    return String.fromCharCode(65 + idx); // A, B, C, D, E
  };

  const isCorrectOption = (questionIdx: number, optionIdx: number): boolean => {
    if (!result) return false;
    const q = result.similarQuestions[questionIdx];
    const answer = q.answer.trim().toUpperCase();
    const label = getOptionLabel(optionIdx);
    // Answer might be "A" or "A şıkkı" or the full text
    return answer === label || answer.startsWith(label + ')') || answer.startsWith(label + ' ');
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

  // ─── Reset ─────────────────────────────────
  const handleReset = () => {
    setImageUri(null);
    setResult(null);
    setQuizState({});
    setUserMessage('');
    setShowOriginalSolution(false);
  };

  // ─── Score calculation ─────────────────────
  const answeredCount = Object.keys(quizState).filter(k => quizState[Number(k)]?.revealed).length;
  const correctCount = result
    ? Object.keys(quizState)
        .filter(k => {
          const idx = Number(k);
          const state = quizState[idx];
          return state?.revealed && state.selected !== null && isCorrectOption(idx, state.selected);
        }).length
    : 0;

  return (
    <SafeAreaView style={styles.spContainer}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        {/* Header */}
        <View style={styles.spHeader}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.spHeaderTitle}>AI Akıllı Pratik</Text>
        {result && (
          <TouchableOpacity onPress={handleReset}>
            <Ionicons name="refresh" size={24} color="#8E94B0" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.spScrollContent} showsVerticalScrollIndicator={false}>
        
        {/* ─── Upload Section ────────────────── */}
        {!result && !isLoading && (
          <>
            {!imageUri ? (
              <View style={styles.uploadArea}>
                <View style={styles.uploadIconWrap}>
                  <Ionicons name="scan" size={36} color="#6C63FF" />
                </View>
                <Text style={styles.uploadTitle}>Soru Fotoğrafı Çek</Text>
                <Text style={styles.uploadDesc}>
                  Çözemediğin sorunun fotoğrafını çek veya galerinden seç.{'\n'}
                  AI, soruyu tarayıp benzer 3 soru üretecek.
                </Text>
                <View style={styles.uploadBtnRow}>
                  <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: '#6C63FF' }]} onPress={takePhoto}>
                    <Ionicons name="camera" size={20} color="#fff" />
                    <Text style={styles.uploadBtnText}>Fotoğraf Çek</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.uploadBtn} onPress={pickFromGallery}>
                    <Ionicons name="images" size={20} color="#fff" />
                    <Text style={styles.uploadBtnText}>Galeriden Seç</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.previewContainer}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
                <View style={styles.previewActions}>
                  <TouchableOpacity style={styles.previewChangeBtn} onPress={takePhoto}>
                    <Ionicons name="camera" size={18} color="#8E94B0" />
                    <Text style={styles.previewChangeBtnText}>Yeniden Çek</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.previewChangeBtn} onPress={pickFromGallery}>
                    <Ionicons name="images" size={18} color="#8E94B0" />
                    <Text style={styles.previewChangeBtnText}>Galeriden</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Message Input */}
            {imageUri && (
              <>
                <TextInput
                  style={styles.messageInput}
                  placeholder="Opsiyonel: AI'ya bir not bırak (Örn: 'Bu tarz sorularda hep hata yapıyorum')"
                  placeholderTextColor="#555D7A"
                  value={userMessage}
                  onChangeText={setUserMessage}
                  multiline
                  numberOfLines={2}
                />

                <TouchableOpacity
                  style={[styles.sendBtn, !imageUri && styles.sendBtnDisabled]}
                  onPress={() => handleSubmit()}
                  disabled={!imageUri}
                >
                  <Ionicons name="sparkles" size={22} color="#fff" />
                  <Text style={styles.sendBtnText}>AI ile Analiz Et</Text>
                </TouchableOpacity>
              </>
            )}

            {/* Recent Sessions */}
            {!imageUri && recentSessions.length > 0 && (
              <View style={{ marginTop: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Ionicons name="time-outline" size={18} color="#8E94B0" />
                  <Text style={{ color: '#8E94B0', fontSize: 13, fontWeight: '700' }}>SON 24 SAATTEKİ PRATİKLERİN</Text>
                </View>
                {recentSessions.map((session, idx) => (
                  <TouchableOpacity
                    key={session.id}
                    style={{
                      backgroundColor: '#16182A',
                      borderRadius: 12,
                      padding: 12,
                      marginBottom: 8,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: '#22253A',
                    }}
                    onPress={() => loadSession(session)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }} numberOfLines={1}>
                        {session.result.topic}
                      </Text>
                      <Text style={{ color: '#555D7A', fontSize: 11, marginTop: 2 }}>
                        {new Date(session.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {session.result.similarQuestions.length} Soru
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#555D7A" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {/* ─── Loading ───────────────────────── */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6C63FF" />
            <Text style={styles.loadingText}>AI soruyu analiz ediyor...</Text>
            <DynamicLoadingMessage />
            <Text style={styles.loadingSubText}>
              Görsel taranıyor ve senin için{'\n'}en uygun sorular hazırlanıyor...
            </Text>
          </View>
        )}

        {/* ─── Results ──────────────────────── */}
        {result && (
          <View style={styles.resultSection}>
            {/* Topic Badge */}
            <View style={styles.resultHeader}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View style={styles.resultTopicBadge}>
                  <Text style={styles.resultTopicText}>📚 {result.topic}</Text>
                </View>
                <View style={{ backgroundColor: 'rgba(78, 205, 196, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                  <Text style={{ color: '#4ECDC4', fontSize: 11, fontWeight: '700' }}>AI TARAMA</Text>
                </View>
              </View>

              {/* Original Question */}
              <View style={styles.originalQuestionCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Ionicons name="document-text" size={16} color="#4ECDC4" />
                  <Text style={styles.originalQuestionLabel}>TARANAN METİN (OCR)</Text>
                </View>
                <Text style={styles.originalQuestionText}>{result.originalQuestion}</Text>

                {/* Show Original Solution Button */}
                {(result.originalSolution || result.originalAnswer) && (
                  <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 12 }}>
                    {!showOriginalSolution ? (
                      <TouchableOpacity
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                          backgroundColor: 'rgba(108, 99, 255, 0.1)',
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 8,
                          alignSelf: 'flex-start',
                        }}
                        onPress={() => setShowOriginalSolution(true)}
                      >
                        <Ionicons name="eye-outline" size={16} color="#6C63FF" />
                        <Text style={{ color: '#6C63FF', fontSize: 13, fontWeight: '600' }}>Bu Soruyu Çöz</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={{ backgroundColor: 'rgba(78, 205, 196, 0.05)', borderRadius: 10, padding: 12 }}>
                        {result.originalAnswer && (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                            <Text style={{ color: '#4ECDC4', fontSize: 13, fontWeight: '700' }}>CEVAP:</Text>
                            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>{result.originalAnswer}</Text>
                          </View>
                        )}
                        <Text style={{ color: '#4ECDC4', fontSize: 12, fontWeight: '700', marginBottom: 4 }}>ÇÖZÜM:</Text>
                        <Text style={{ color: '#8E94B0', fontSize: 13, lineHeight: 20 }}>{result.originalSolution}</Text>
                        
                        <TouchableOpacity 
                          onPress={() => setShowOriginalSolution(false)}
                          style={{ marginTop: 10, alignSelf: 'flex-end' }}
                        >
                          <Text style={{ color: '#555D7A', fontSize: 11 }}>Gizle</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>

            {/* Score indicator */}
            {answeredCount > 0 && (
              <View style={{
                backgroundColor: '#16182A',
                borderRadius: 16,
                padding: 16,
                marginBottom: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                borderWidth: 1,
                borderColor: '#22253A',
              }}>
                <Ionicons name="trophy" size={22} color="#FFC157" />
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>
                  {correctCount} / {result.similarQuestions.length} Doğru
                </Text>
                {answeredCount === result.similarQuestions.length && (
                  <Text style={{ color: '#4ECDC4', fontSize: 13 }}>
                    {correctCount === result.similarQuestions.length ? '🎉 Mükemmel!' : correctCount >= 2 ? '👍 İyi gidiyorsun!' : '💪 Çalışmaya devam!'}
                  </Text>
                )}
              </View>
            )}

            {/* Similar Questions as Quiz */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16, marginBottom: 16 }}>
              <View style={{ height: 1, flex: 1, backgroundColor: '#22253A' }} />
              <Text style={[styles.sectionTitle, { marginBottom: 0, marginTop: 0 }]}>ÜRETİLEN BENZER SORULAR</Text>
              <View style={{ height: 1, flex: 1, backgroundColor: '#22253A' }} />
            </View>

            {result.similarQuestions.map((q, qIdx) => (
              <View key={qIdx} style={styles.quizCard}>
                <Text style={styles.quizNumber}>SORU {qIdx + 1}</Text>
                <Text style={styles.quizQuestion}>{cleanQuestionText(q.question)}</Text>

                {q.options.map((opt, oIdx) => (
                  <TouchableOpacity
                    key={oIdx}
                    style={[styles.quizOption, getOptionStyle(qIdx, oIdx)]}
                    onPress={() => handleOptionSelect(qIdx, oIdx)}
                    disabled={quizState[qIdx]?.revealed}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.quizOptionText}>
                      {opt.match(/^[A-E][).]\s*/i) ? opt : `${getOptionLabel(oIdx)}) ${opt}`}
                    </Text>
                  </TouchableOpacity>
                ))}

                {/* Solution - shown after answer */}
                {quizState[qIdx]?.revealed && (
                  <View style={styles.quizSolution}>
                    <Text style={styles.quizSolutionLabel}>ÇÖZÜM</Text>
                    <Text style={styles.quizSolutionText}>{q.solution}</Text>
                  </View>
                )}
              </View>
            ))}

            {/* Reset button */}
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Ionicons name="refresh" size={20} color="#8E94B0" />
              <Text style={styles.resetBtnText}>Yeni Soru Tara</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
