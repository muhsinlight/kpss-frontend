import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { featureStyles as styles } from '../../styles/feature.styles';

interface ResultsCardProps {
  score: { correct: number; wrong: number; total: number };
  onRetry: () => void;
  onShare: () => void;
}

export default function ResultsCard({ score, onRetry, onShare }: ResultsCardProps) {
  return (
    <View style={styles.resultsCard}>
      <Text style={styles.resultsTitle}>Sınav Sonucu</Text>
      <View style={styles.resultsRow}>
        <View style={styles.resultItem}>
          <Text style={styles.resultValue}>{score.correct}</Text>
          <Text style={styles.resultLabel}>Doğru</Text>
        </View>
        <View style={styles.resultItem}>
          <Text style={styles.resultValue}>{score.wrong}</Text>
          <Text style={styles.resultLabel}>Yanlış</Text>
        </View>
        <View style={styles.resultItem}>
          <Text style={styles.resultValue}>{score.total - score.correct - score.wrong}</Text>
          <Text style={styles.resultLabel}>Boş</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
        <TouchableOpacity style={[styles.retryButton, { flex: 1 }]} onPress={onRetry}>
          <Text style={styles.retryButtonText}>Tekrar Çöz</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.retryButton, { flex: 1, backgroundColor: '#6C63FF' }]}
          onPress={onShare}
        >
          <Text style={styles.retryButtonText}>Sonucumu Paylaş</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
