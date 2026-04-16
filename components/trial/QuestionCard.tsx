import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { parseAndRepair } from '../../utils/parseOptions';
import { featureStyles as styles } from '../../styles/feature.styles';
import MathText from '../ui/MathText';

export interface Question {
  id: string | number;
  content?: string;
  question?: string;
  options: any;
  correctAnswer: string;
}

interface QuestionCardProps {
  question: Question;
  index: number;
  userAnswerKey: string | undefined;
  showResults: boolean;
  onAnswer: (id: string | number, key: string) => void;
  onAskAi?: (question: Question) => void;
}

export default function QuestionCard({
  question: q,
  index,
  userAnswerKey,
  showResults,
  onAnswer,
  onAskAi,
}: QuestionCardProps) {
  const optionsList = parseAndRepair(q.options);
  const questionText = q.content || q.question || "";
  const isUserCorrect = q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() ||
                      q.correctAnswer === optionsList.find((opt) => opt.key === userAnswerKey)?.value;

  return (
    <View style={styles.card}>
      <View style={styles.questionHeader}>
        <View style={{ flex: 1 }}>
            <Text style={styles.questionTitle}>Soru {index + 1}</Text>
        </View>
        {showResults && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {!isUserCorrect && onAskAi && (
                <TouchableOpacity 
                    style={{ marginRight: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(108, 99, 255, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}
                    onPress={() => onAskAi(q)}
                >
                    <Ionicons name="sparkles" size={14} color="#6C63FF" style={{ marginRight: 4 }} />
                    <Text style={{ color: '#6C63FF', fontSize: 12, fontWeight: '700' }}>AI'ya Sor</Text>
                </TouchableOpacity>
            )}
            <Ionicons
                name={isUserCorrect ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={isUserCorrect ? '#4ECDC4' : '#FF6B6B'}
            />
          </View>
        )}
      </View>
      {/* Question Text with KaTeX */}
      <MathText content={questionText} style={styles.questionText} />
      <View style={styles.options}>
        {optionsList.map((opt, i) => {
          const isSelected = userAnswerKey === opt.key;
          const isCorrect = q.correctAnswer?.toUpperCase() === opt.key?.toUpperCase() || q.correctAnswer === opt.value;
          let buttonStyle = {};
          if (showResults) {
            if (isCorrect) buttonStyle = { backgroundColor: 'rgba(78, 205, 196, 0.2)', borderColor: '#4ECDC4' };
            else if (isSelected) buttonStyle = { backgroundColor: 'rgba(255, 107, 107, 0.2)', borderColor: '#FF6B6B' };
          } else if (isSelected) {
            buttonStyle = { backgroundColor: 'rgba(108, 99, 255, 0.2)', borderColor: '#6C63FF' };
          }
          return (
            <TouchableOpacity
              key={i}
              style={[styles.optionButton, buttonStyle]}
              onPress={() => onAnswer(q.id, opt.key)}
              disabled={showResults}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {opt.key.length === 1 && opt.key !== opt.value && (
                  <Text style={[styles.optionText, isSelected && { color: RedesignColors.accent, fontWeight: 'bold' }]}>
                    {opt.key}){' '}
                  </Text>
                )}
                <MathText content={opt.value || ""} style={[styles.optionText, { flex: 1 }, isSelected && { color: RedesignColors.accent, fontWeight: 'bold' }]} inline={true} />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
