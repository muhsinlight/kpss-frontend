import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { RedesignColors } from '../../constants/theme';
import { parseAndRepair, sanitizeText, shuffleArray } from '../../utils/parseOptions';
import { formatQuestionText } from '../../utils/formatQuestionText';
import { featureStyles as baseStyles } from '../../styles/feature.styles';
import type { Question } from './QuestionCard';

// ─────────────────────────────────────────────────────────────
// Matematik / Geometri soruları için LaTeX destekli kart
// ─────────────────────────────────────────────────────────────

interface MathQuestionCardProps {
  question: Question;
  index: number;
  userAnswerKey: string | undefined;
  showResults: boolean;
  onAnswer: (id: string | number, key: string) => void;
  onAskAi?: (question: Question) => void;
  onReport?: (question: Question) => void;
}

// ─── Şık renk hesaplaması ────────────────────────────────────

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

// ─── LaTeX → clean text fallback (şıklar için) ──────────────

function stripLatex(text: string): string {
  if (!text) return '';
  return text
    // Remove LaTeX delimiters
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '')
    .replace(/\\\[/g, '')
    .replace(/\\\]/g, '')
    // Convert common LaTeX commands to readable text
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\cdot/g, '·')
    .replace(/\\circ/g, '°')
    .replace(/\\pi/g, 'π')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\infty/g, '∞')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\[a-zA-Z]+/g, '') // Remove remaining LaTeX commands
    .replace(/[{}]/g, '')
    .replace(/\^(\w)/g, '^$1')
    .replace(/_(\w)/g, '_$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// ─── Soru metnini temizle (Türkçe karakter + gereksiz boşluk) ─

function cleanQuestionText(raw: string): string {
  if (!raw) return '';
  // Önce merkezi sanitizer ile Unicode escape + OCR hatalarını temizle
  let text = sanitizeText(raw);
  return text
    .replace(/\r\n/g, '\n')
    // Fazla satır atlamaları
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

// ─── LaTeX mi? ────────────────────────────────────────────

function hasLatexContent(text: string): boolean {
  if (!text) return false;
  const hasDelimiters = /[\$]|\\\\?\(|\\\\?\[/.test(text);
  const hasCommands = /\\[a-zA-Z]{2,}/.test(text);
  const hasMathSymbols = /[\^_{}]/.test(text);
  return hasDelimiters || hasCommands || hasMathSymbols;
}

// ─── WebView ile LaTeX render ────────────────────────────

function MathWebView({ content, fontSize = 16 }: { content: string; fontSize?: number }) {
  const [height, setHeight] = useState(fontSize * 2);

  // Eğer LaTeX yoksa öncül formatlı text göster
  if (!hasLatexContent(content)) {
    return formatQuestionText(content, [mathStyles.plainText, { fontSize }]);
  }

  // LaTeX içerik için WebView
  let processedContent = cleanQuestionText(content);

  // Eğer $ işareti yoksa, LaTeX komutlarını otomatik wrap et
  if (!processedContent.includes('$') && !processedContent.includes('\\(')) {
    // Kısa ve tamamen math → tamamını wrap et
    if (processedContent.length < 40) {
      processedContent = `$${processedContent}$`;
    } else {
      // Sadece LaTeX komutlarını wrap et
      processedContent = processedContent.replace(/(\\[a-zA-Z]+(?:\{[^{}]*\})*)/g, '$$$1$$');
      processedContent = processedContent.replace(/([a-zA-Z0-9]+[\^_]\{[^{}]*\})/g, '$$$1$$');
      processedContent = processedContent.replace(/([a-zA-Z0-9]+[\^_][a-zA-Z0-9])/g, '$$$1$$');
    }
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { height: auto; background-color: transparent; }
        body { height: auto; margin: 0; padding: 0; background-color: transparent; overflow: hidden; }
        #container {
          font-family: -apple-system, system-ui, sans-serif;
          font-size: ${fontSize}px;
          color: #F0F2FF;
          line-height: 1.4;
          word-wrap: break-word;
          white-space: pre-wrap;
          padding: 0;
          margin: 0;
        }
        .katex { font-size: 1.05em !important; }
        .katex-display { margin: 0.2em 0 !important; overflow: hidden; }
      </style>
    </head>
    <body>
      <div id="container">${processedContent}</div>
      <script>
        document.addEventListener("DOMContentLoaded", function() {
          renderMathInElement(document.getElementById('container'), {
            delimiters: [
              {left: "$$", right: "$$", display: true},
              {left: "$", right: "$", display: false},
              {left: "\\\\(", right: "\\\\)", display: false},
              {left: "\\\\[", right: "\\\\]", display: true}
            ],
            throwOnError: false,
            errorColor: "#F0F2FF"
          });
          
          function sendHeight() {
            var container = document.getElementById('container');
            if (container && window.ReactNativeWebView) {
              var h = container.getBoundingClientRect().height;
              window.ReactNativeWebView.postMessage(Math.ceil(h).toString());
            }
          }

          sendHeight();
          setTimeout(sendHeight, 100);
          setTimeout(sendHeight, 500);

          if (window.ResizeObserver) {
            new ResizeObserver(sendHeight).observe(document.getElementById('container'));
          }
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={{ height: height + 4, overflow: 'hidden' }}>
      <WebView
        originWhitelist={['*']}
        onMessage={(event) => {
          const h = Math.ceil(Number(event.nativeEvent.data));
          if (h > 0 && Math.abs(h - height) > 2) {
            setHeight(h);
          }
        }}
        source={{ html }}
        style={{ backgroundColor: 'transparent' }}
        scrollEnabled={false}
        backgroundColor="transparent"
        showsVerticalScrollIndicator={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
}

// ─── Ana bileşen ─────────────────────────────────────────

export default function MathQuestionCard({
  question: q,
  index,
  userAnswerKey,
  showResults,
  onAnswer,
  onAskAi,
  onReport,
}: MathQuestionCardProps) {
  // Şıkları bir kez karıştır, soru değişince yenile
  const [shuffledOptions, setShuffledOptions] = React.useState<
    { key: string; value: string }[]
  >([]);

  React.useEffect(() => {
    const parsed = parseAndRepair(q.options);
    setShuffledOptions(shuffleArray(parsed));
  }, [q.id]);

  // Ham soru metni
  const rawText = q.content ?? q.question ?? '';

  // Render için aktif şık listesi
  const options =
    shuffledOptions.length > 0 ? shuffledOptions : parseAndRepair(q.options);

  // Doğruluk kontrolü
  const isUserCorrect =
    !!userAnswerKey &&
    (q.correctAnswer?.toUpperCase() === userAnswerKey?.toUpperCase() ||
      options.find((o) => o.key === userAnswerKey)?.value === q.correctAnswer);

  // Ders etiketi
  const lessonLabel = q.lesson?.toUpperCase() ?? '';
  const isMath = lessonLabel === 'MATEMATIK';
  const isGeo = lessonLabel === 'GEOMETRI';
  const lessonColor = isGeo ? '#FF9F43' : '#6C63FF';
  const lessonName = isMath ? 'MATEMATİK' : isGeo ? 'GEOMETRİ' : lessonLabel;

  return (
    <View style={baseStyles.card}>
      {/* ── Üst başlık ── */}
      <View style={baseStyles.questionHeader}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={baseStyles.questionTitle}>Soru {index + 1}</Text>

          {!!lessonName && (
            <View
              style={{
                backgroundColor: `${lessonColor}20`,
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 4,
              }}
            >
              <Text style={{ color: lessonColor, fontSize: 10, fontWeight: 'bold' }}>
                {lessonName}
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

      {/* ── AI çöz butonu ── */}
      {showResults && !isUserCorrect && !!onAskAi && (
        <TouchableOpacity
          style={mathStyles.aiButton}
          onPress={() => onAskAi(q)}
        >
          <Ionicons name="sparkles" size={14} color="#6C63FF" style={{ marginRight: 6 }} />
          <Text style={mathStyles.aiButtonText}>Bu soruyu AI ile çöz</Text>
        </TouchableOpacity>
      )}

      {/* ── Soru metni (LaTeX destekli) ── */}
      <View style={mathStyles.questionContainer}>
        <MathWebView content={rawText} fontSize={16} />
      </View>

      {/* ── Şıklar (düz text — LaTeX yok) ── */}
      <View style={baseStyles.options}>
        {options.map((opt, i) => {
          const label = String.fromCharCode(65 + i);
          const isSelected = userAnswerKey === opt.key;
          const isCorrect =
            q.correctAnswer?.toUpperCase() === opt.key?.toUpperCase() ||
            q.correctAnswer === opt.value;

          // Şık metnini LaTeX'ten arındır
          const optionText = stripLatex(opt.value);

          return (
            <TouchableOpacity
              key={opt.key + i}
              style={[
                baseStyles.optionButton,
                getOptionStyle(showResults, isSelected, isCorrect),
              ]}
              onPress={() => onAnswer(q.id, opt.key)}
              disabled={showResults}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  baseStyles.optionText,
                  isSelected && { color: RedesignColors.accent, fontWeight: 'bold' },
                ]}
              >
                {label}) {optionText}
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

// ─── Stiller ──────────────────────────────────────────────

const mathStyles = StyleSheet.create({
  questionContainer: {
    marginBottom: 6,
    minHeight: 24,
  },
  plainText: {
    color: '#F0F2FF',
    lineHeight: 24,
  },
  aiButton: {
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(108,99,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  aiButtonText: {
    color: '#6C63FF',
    fontSize: 12,
    fontWeight: '700',
  },
});
