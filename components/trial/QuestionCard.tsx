import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { parseAndRepair, safeRenderText, shuffleArray } from '../../utils/parseOptions';
import { formatQuestionText } from '../../utils/formatQuestionText';
import { featureStyles as styles } from '../../styles/feature.styles';

// ─────────────────────────────────────────────────────────────
// Tipler
// ─────────────────────────────────────────────────────────────

export interface Question {
  id: string | number;
  content?: string;
  question?: string;
  options: any;
  correctAnswer: string;
  lesson?: string;
  year?: string;
  category?: string;
}

interface QuestionCardProps {
  question: Question;
  index: number;
  userAnswerKey: string | undefined;
  showResults: boolean;
  onAnswer: (id: string | number, key: string) => void;
  onAskAi?: (question: Question) => void;
  onReport?: (question: Question) => void;
}

// ─────────────────────────────────────────────────────────────
// Şık renk hesaplaması
// ─────────────────────────────────────────────────────────────

function getOptionStyle(
  showResults: boolean,
  isSelected: boolean,
  isCorrect: boolean,
): object {
  if (!showResults) {
    return isSelected
      ? { backgroundColor: 'rgba(108,99,255,0.2)', borderColor: '#6C63FF' }
      : {};
  }
  if (isCorrect) return { backgroundColor: 'rgba(78,205,196,0.2)', borderColor: '#4ECDC4' };
  if (isSelected) return { backgroundColor: 'rgba(255,107,107,0.2)', borderColor: '#FF6B6B' };
  return {};
}

// ─────────────────────────────────────────────────────────────
// Bileşen
// ─────────────────────────────────────────────────────────────

export default function QuestionCard({
  question: q,
  index,
  userAnswerKey,
  showResults,
  onAnswer,
  onAskAi,
  onReport,
}: QuestionCardProps) {
  // Şıkları bir kez karıştır, soru değişince yenile
  const [shuffledOptions, setShuffledOptions] = React.useState<
    { key: string; value: string }[]
  >([]);

  React.useEffect(() => {
    const parsed = parseAndRepair(q.options);
    setShuffledOptions(shuffleArray(parsed));
  }, [q.id]);

  // Güvenli soru metni
  const rawText = q.content ?? q.question ?? '';

  // Render için aktif şık listesi
  const options =
    shuffledOptions.length > 0 ? shuffledOptions : parseAndRepair(q.options);

  // Doğruluk kontrolü: hem key eşleşmesi hem value eşleşmesi dene
  const isUserCorrect =
    !!userAnswerKey &&
    (q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() ||
      options.find((o) => o.key === userAnswerKey)?.value === q.correctAnswer);

  // Ders etiket rengi
  const lessonLabel = q.lesson?.toUpperCase() ?? '';

  return (
    <View style={styles.card}>
      {/* ── Üst başlık ── */}
      <View style={styles.questionHeader}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={styles.questionTitle}>Soru {index + 1}</Text>

          {!!lessonLabel && (
            <View
              style={{
                backgroundColor: 'rgba(108,99,255,0.12)',
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
              }}
            >
              <Text style={{ color: '#6C63FF', fontSize: 10, fontWeight: 'bold' }}>
                {lessonLabel}
              </Text>
            </View>
          )}

          {!!q.year && (
            <Text style={{ color: '#666', fontSize: 10 }}>{q.year}</Text>
          )}
        </View>

        {!showResults && !!onReport && (
          <TouchableOpacity
            onPress={() => onReport(q)}
            style={{ padding: 6, opacity: 0.7 }}
            activeOpacity={0.6}
          >
            <Ionicons name="flag-outline" size={16} color="#FF6B6B" />
          </TouchableOpacity>
        )}

        {showResults && (
          <Ionicons
            name={isUserCorrect ? 'checkmark-circle' : 'close-circle'}
            size={20}
            color={isUserCorrect ? '#4ECDC4' : '#FF6B6B'}
          />
        )}
      </View>

      {/* ── AI çöz butonu (yanlış cevap, results ekranında) ── */}
      {showResults && !isUserCorrect && !!onAskAi && (
        <TouchableOpacity
          style={{
            marginBottom: 12,
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            backgroundColor: 'rgba(108,99,255,0.1)',
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 12,
          }}
          onPress={() => onAskAi(q)}
        >
          <Ionicons name="sparkles" size={14} color="#6C63FF" style={{ marginRight: 6 }} />
          <Text style={{ color: '#6C63FF', fontSize: 12, fontWeight: '700' }}>
            Bu soruyu AI ile çöz
          </Text>
        </TouchableOpacity>
      )}

      {/* ── Soru metni (öncüller otomatik dikey formatlanır) ── */}
      {formatQuestionText(rawText)}

      {/* ── Şıklar ── */}
      <View style={styles.options}>
        {options.map((opt, i) => {
          const label = String.fromCharCode(65 + i); // A, B, C, D, E
          const isSelected = userAnswerKey === opt.key;
          const isCorrect =
            q.correctAnswer?.toUpperCase() === opt.key?.toUpperCase() ||
            q.correctAnswer === opt.value;

          return (
            <TouchableOpacity
              key={opt.key + i}
              style={[
                styles.optionButton,
                getOptionStyle(showResults, isSelected, isCorrect),
              ]}
              onPress={() => onAnswer(q.id, opt.key)}
              disabled={showResults}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.optionText,
                  isSelected && { color: RedesignColors.accent, fontWeight: 'bold' },
                ]}
              >
                {label}) {safeRenderText(opt.value)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Şık yoksa uyarı ── */}
      {options.length === 0 && (
        <Text style={{ color: '#FF6B6B', fontSize: 12, marginTop: 8 }}>
          Bu sorunun şıkları yüklenemedi.
        </Text>
      )}
    </View>
  );
}
