import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { RedesignColors } from '../../constants/theme';
import { parseAndRepair } from '../../utils/parseOptions';
import { featureStyles as styles } from '../../styles/feature.styles';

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
}

export default function QuestionCard({
  question: q,
  index,
  userAnswerKey,
  showResults,
  onAnswer,
}: QuestionCardProps) {
  const optionsList = parseAndRepair(q.options);
  const questionText = q.content || q.question;

  return (
    <View style={styles.card}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionTitle}>Soru {index + 1}</Text>
        {showResults && (
          <Ionicons
            name={
              q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() ||
              q.correctAnswer === optionsList.find((opt) => opt.key === userAnswerKey)?.value
                ? 'checkmark-circle'
                : 'close-circle'
            }
            size={20}
            color={
              q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() ||
              q.correctAnswer === optionsList.find((opt) => opt.key === userAnswerKey)?.value
                ? '#4ECDC4'
                : '#FF6B6B'
            }
          />
        )}
      </View>
      <Text style={styles.questionText}>{questionText}</Text>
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
              <Text style={[styles.optionText, isSelected && { color: RedesignColors.accent, fontWeight: 'bold' }]}>
                {opt.key.length === 1 && opt.key !== opt.value ? `${opt.key}) ` : ''}{opt.value}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
