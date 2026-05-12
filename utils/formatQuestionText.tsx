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

  // Öncül sayısını kontrol et (en az 2 öncül olmalı)
  const romanMatches = text.match(/(?:^|\s)(?:I{1,3}|IV|V|VI{0,3})\s*[\.\)]/g);
  if (!romanMatches || romanMatches.length < 2) {
    return <Text style={textStyle}>{text}</Text>;
  }

  // Metni öncüllerden böl
  const parts: { type: 'text' | 'item'; label?: string; content: string }[] = [];
  let remaining = text;

  // Öncüllerin başladığı ilk konumu bul
  const firstRomanIdx = remaining.search(/(?:^|\s)(?:I{1,3}|IV|V|VI{0,3})\s*[\.\)]/);

  if (firstRomanIdx > 0) {
    parts.push({ type: 'text', content: remaining.substring(0, firstRomanIdx).trim() });
    remaining = remaining.substring(firstRomanIdx).trim();
  }

  // Her öncülü ayır
  const itemRegex = /^(I{1,3}|IV|V|VI{0,3})\s*[\.\)]\s*/;
  const splitRegex = /\s+(?=(?:I{1,3}|IV|V|VI{0,3})\s*[\.\)])/;

  const chunks = remaining.split(splitRegex);

  for (const chunk of chunks) {
    const match = chunk.match(itemRegex);
    if (match) {
      let content = chunk.substring(match[0].length).trim();
      // Sondaki virgül/noktalama temizle
      content = content.replace(/[,;]$/, '').trim();

      // Sonunda soru ifadesi varsa ayır
      const questionSuffixMatch = content.match(
        /\s+(hangiler(?:i|ine|inden)|hangisi|söylenebi\s*-?\s*lir|ulaşılabilir|doğrudur|yanlıştır|söylenebilir|verilebilir|ifadelerinden|yapılabilir)\s*\??\s*$/i
      );
      if (questionSuffixMatch) {
        const questionPart = content.substring(content.length - questionSuffixMatch[0].length).trim();
        content = content.substring(0, content.length - questionSuffixMatch[0].length).trim().replace(/[,;]$/, '').trim();
        parts.push({ type: 'item', label: match[1], content });
        parts.push({ type: 'text', content: questionPart });
      } else {
        parts.push({ type: 'item', label: match[1], content });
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
          <Text key={idx} style={[textStyle, idx > 0 && { marginTop: 8 }]}>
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
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 5,
    marginVertical: 2,
    backgroundColor: 'rgba(108, 99, 255, 0.06)',
    borderLeftWidth: 2,
    borderLeftColor: '#6C63FF',
    borderRadius: 4,
  },
  itemLabel: {
    color: '#6C63FF',
    fontWeight: 'bold',
    fontSize: 15,
    width: 30,
    marginRight: 4,
  },
  itemContent: {
    color: '#F0F2FF',
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },
});
