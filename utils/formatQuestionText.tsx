/**
 * formatQuestionText.tsx
 * 
 * Öncüllü soruları (I., II., III. vb.) otomatik dikey formatlayan
 * paylaşımlı render fonksiyonu. Tüm soru kartlarında kullanılır.
 */

import React from 'react';
import { StyleSheet, Text, TextStyle, View } from 'react-native';
import { safeRenderText } from './parseOptions';

// ─────────────────────────────────────────────────────────────
// Öncüllü soru metnini akıllı formatlama
// "I. xxx II. yyy III. zzz" → her öncül kendi satırında
// ─────────────────────────────────────────────────────────────

export function formatQuestionText(
  rawText: string,
  baseTextStyle?: TextStyle | TextStyle[],
): React.ReactNode {
  const text = safeRenderText(rawText);

  const fallbackStyle: TextStyle = {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 12,
  };
  const textStyle = baseTextStyle || fallbackStyle;

  // Öncül tespiti: Romen (I-VI) veya Arap (1-6) rakamları. Örn: "I.", "1.", "III)", "2)"
  const itemMarkerPattern = /(?:^|\s)(?:I{1,3}|IV|V|VI{0,3}|[1-6])\s*[\.\)]/;
  const itemMarkerGlobalPattern = new RegExp(itemMarkerPattern.source, 'g');

  const markers = text.match(itemMarkerGlobalPattern);
  
  // Eğer hiç öncül yoksa veya sadece 1 tane varsa (başlık gibi duruyorsa) düz metin dön
  if (!markers || (markers.length < 2 && !text.includes('?'))) {
    return <Text style={textStyle}>{text}</Text>;
  }

  const parts: { type: 'text' | 'item'; label?: string; content: string }[] = [];
  let remaining = text;

  // İlk öncülün başladığı yeri bul
  const firstMarkerMatch = remaining.match(itemMarkerPattern);
  if (firstMarkerMatch && firstMarkerMatch.index !== undefined && firstMarkerMatch.index > 0) {
    const intro = remaining.substring(0, firstMarkerMatch.index).trim();
    if (intro) {
      parts.push({ type: 'text', content: intro });
    }
    remaining = remaining.substring(firstMarkerMatch.index).trim();
  }

  // Öncülleri ayır
  const itemRegex = /^([I{1,3}|IV|V|VI{0,3}|1-6])\s*[\.\)]\s*/;
  // Bölme regex'i: Bir öncül işaretinden hemen öncesi
  const splitRegex = /\s+(?=(?:I{1,3}|IV|V|VI{0,3}|[1-6])\s*[\.\)])/;

  const chunks = remaining.split(splitRegex);

  // Soru kökü olabilecek anahtar kelimeler
  const questionKeywords = [
    'hangiler', 'hangisi', 'söylenebi', 'ulaşılabilir', 'doğrudur', 
    'yanlıştır', 'verilebilir', 'ifadelerinden', 'yapılabilir', 
    'hangisidir', 'değildir', 'gösterir', 'olamaz', 'başlıca'
  ];

  for (const chunk of chunks) {
    const labelMatch = chunk.match(/^(I{1,3}|IV|V|VI{0,3}|[1-6])\s*[\.\)]/);
    if (labelMatch) {
      let content = chunk.substring(labelMatch[0].length).trim();
      
      // Bu öncülün içinde soru kökü saklı mı? (Örn: "... hangileri doğrudur?")
      // Genellikle son öncülde olur.
      let questionPart = '';
      
      // Cümle cümle bölüp soru ifadesi arayalım
      const sentences = content.split(/(?<=[.?!])\s+/);
      if (sentences.length > 1) {
        // Son cümlede soru işareti veya anahtar kelime var mı?
        const lastSentence = sentences[sentences.length - 1];
        const hasKeyword = questionKeywords.some(k => lastSentence.toLowerCase().includes(k));
        const hasQuestionMark = lastSentence.includes('?');

        if (hasKeyword || hasQuestionMark) {
          questionPart = lastSentence;
          content = sentences.slice(0, -1).join(' ').trim();
        }
      } else {
        // Tek cümle ama içinde "hangileri" vb. geçiyor mu?
        const keywordPattern = new RegExp(`\\s+(${questionKeywords.join('|')})`, 'i');
        const kwMatch = content.match(keywordPattern);
        if (kwMatch && kwMatch.index !== undefined) {
          questionPart = content.substring(kwMatch.index).trim();
          content = content.substring(0, kwMatch.index).trim();
        }
      }

      // Temizleme
      content = content.replace(/[,;]$/, '').trim();
      parts.push({ type: 'item', label: labelMatch[1], content });
      
      if (questionPart) {
        parts.push({ type: 'text', content: questionPart });
      }
    } else {
      if (chunk.trim()) {
        parts.push({ type: 'text', content: chunk.trim() });
      }
    }
  }

  return (
    <View style={{ marginBottom: 12 }}>
      {parts.map((part, idx) => {
        if (part.type === 'item') {
          return (
            <View key={idx} style={itemStyles.itemRow}>
              <Text style={itemStyles.itemLabel}>{part.label}.</Text>
              <Text style={itemStyles.itemContent}>{part.content}</Text>
            </View>
          );
        }
        return (
          <Text key={idx} style={[textStyle, idx > 0 && { marginTop: 8 }, part.content.includes('?') && { fontWeight: '600' }]}>
            {part.content}
          </Text>
        );
      })}
    </View>
  );
}

export const itemStyles = StyleSheet.create({
  itemRow: {
    flexDirection: 'row',
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
    marginVertical: 3,
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    borderLeftWidth: 3,
    borderLeftColor: '#6C63FF',
    borderRadius: 6,
  },
  itemLabel: {
    color: '#6C63FF',
    fontWeight: 'bold',
    fontSize: 16,
    width: 28,
  },
  itemContent: {
    color: '#F0F2FF',
    fontSize: 16,
    flex: 1,
    lineHeight: 24,
  },
});
