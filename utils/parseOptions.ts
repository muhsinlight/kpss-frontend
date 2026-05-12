/**
 * parseOptions.ts — Sıfırdan yeniden yazıldı
 *
 * Desteklenen formatlar:
 *  1. Option[]  → [{ label: 'a', content: '...' }, ...]  (normal soru entity)
 *  2. Object    → { A: '...', B: '...' }                 (math_questions entity)
 *  3. JSON str  → yukarıdakilerin string hali
 *  4. A)B)C)... → ham string içindeki şık işaretleri
 *
 * Otomatik filtreler:
 *  - Gemini / API hata metinleri içeren şıklar atılır
 *  - Boş şıklar atılır
 *  - Key büyük harfe normalize edilir (a → A)
 */

export interface ParsedOption {
  /** Şık harfi: "A", "B", "C", "D", "E" */
  key: string;
  /** Gösterilecek metin */
  value: string;
}

// ─────────────────────────────────────────────
// Hata metni tespiti
// ─────────────────────────────────────────────
const ERROR_FRAGMENTS = [
  'GoogleGenerativeAI',
  'generativelanguage.googleapis.com',
  'Too Many Requests',
  'quota exceeded',
  'Gemini Error',
  '[GoogleGenerativeAI',
  'Error fetching from',
  'Please retry in',
];

const containsError = (text: string): boolean =>
  ERROR_FRAGMENTS.some((f) => text.includes(f));

// ─────────────────────────────────────────────
// Metin temizleyici — Unicode escape, OCR artığı,
// bozuk Türkçe karakter vb. hataları düzeltir
// ─────────────────────────────────────────────
const sanitizeText = (text: string): string => {
  if (!text) return '';
  let s = text;

  // 1. Ham \uXXXX escape dizilerini gerçek karaktere çevir
  //    Örnek: "katılğ\u011gğında" → "katıldığında"
  s = s.replace(/\\u([0-9a-fA-F]{3,4})/g, (_match, hex) => {
    try {
      return String.fromCharCode(parseInt(hex, 16));
    } catch {
      return '';
    }
  });

  // 2. Yaygın bozuk Türkçe karakter kalıplarını düzelt
  //    OCR bazen ğ yerine ǧ, ı yerine ı̇ vb. üretir
  s = s.replace(/ğ\u011f/g, 'ğ');
  s = s.replace(/\u011fğ/g, 'ğ');
  s = s.replace(/ğğ+/g, 'ğ');
  s = s.replace(/ıı+/g, 'ı');
  s = s.replace(/şş+/g, 'ş');
  s = s.replace(/çç+/g, 'ç');
  s = s.replace(/öö+/g, 'ö');
  s = s.replace(/üü+/g, 'ü');

  // 3. Kontrol karakterlerini temizle (null, BEL, vb.)
  s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');

  // 4. Çoklu boşlukları tek boşluğa indir
  s = s.replace(/[ \t]{2,}/g, ' ');

  // 5. Satır başı/sonu boşluklarını temizle
  return s.trim();
};

// ─────────────────────────────────────────────
// Herhangi bir değerden güvenli string üret
// ─────────────────────────────────────────────
const toSafeString = (val: any): string => {
  if (val == null) return '';
  if (typeof val === 'string') return sanitizeText(val);
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) return val.map(toSafeString).join(' ');
  if (typeof val === 'object') {
    // Nested obje — bilinen text alanlarını dene
    const extracted =
      val.content ?? val.value ?? val.text ?? val.question ?? val.questionText ?? null;
    if (extracted != null) return toSafeString(extracted);
    return ''; // bilinmeyen objeyi boş döndür, [object Object] yazdırma
  }
  return sanitizeText(String(val));
};

// ─────────────────────────────────────────────
// Birleşik (compound) soru artığı temizliği
// ─────────────────────────────────────────────
const COMPOUND_MARKERS = [
  '. soruları aşağıdaki bilgilere',
  '. soruyu aşağıdaki bilgilere',
  'soruları yukarıdaki bilgilere',
];

const cleanValue = (raw: any): string => {
  let text = toSafeString(raw);
  for (const marker of COMPOUND_MARKERS) {
    const idx = text.indexOf(marker);
    if (idx !== -1) {
      const before = text.substring(0, idx);
      // Öncesinde soru numarası kalıntısı varsa onu da sil
      text = before.replace(/\s+\d+[^a-zA-ZğüşıöçĞÜŞİÖÇ]*$/, '').trim();
    }
  }

  // Şıkkın başında kalmış olabilecek "E: 1928", "E şıkkı: Almanya", "D) Yalnız I" gibi kalıntıları temizle
  let prev = '';
  while (text !== prev) {
    prev = text;
    text = text.replace(/^([A-Ea-e])\s*(?:şıkkı|seçeneği)?\s*[\)\.\-\/:]+\s*/i, '');
    text = text.replace(/^([A-Ea-e])\s+(?:şıkkı|seçeneği)\s+/i, '');
  }
  text = text.replace(/^([A-Ea-e])\s+(?=\S)/, (match, letter, offset, wholeString) => {
    // Şıkkın tamamı sadece "E" veya "A" gibi tek bir harf/kelime değilse baştaki harfi kalıntı kabul edip sil
    if (wholeString.trim().length <= 2) return match;
    return '';
  });

  return text.trim();
};

// ─────────────────────────────────────────────
// Ana parse fonksiyonu
// ─────────────────────────────────────────────
export const parseAndRepair = (rawOptions: any): ParsedOption[] => {
  //
  // 1. Array — backend'in döndürdüğü Option[] formatı
  //    Her eleman: { id, label, content, question? }
  //
  if (Array.isArray(rawOptions)) {
    const LABELS = ['A', 'B', 'C', 'D', 'E'];
    const result: ParsedOption[] = rawOptions
      .map((o: any, i: number) => {
        const key = toSafeString(o?.label ?? o?.key ?? LABELS[i] ?? String(i + 1)).toUpperCase();
        const value = cleanValue(o?.content ?? o?.value ?? o?.text ?? o);
        return { key, value };
      })
      .filter((opt) => opt.value.length > 0 && !containsError(opt.value));

    if (result.length > 0) return result;
  }

  //
  // 2. Plain object — math_questions entity'sinin formatı
  //    { A: '...', B: '...', C: '...', D: '...', E: '...' }
  //    veya küçük harf: { a: '...', b: '...' }
  //
  if (typeof rawOptions === 'object' && rawOptions !== null && !Array.isArray(rawOptions)) {
    const result: ParsedOption[] = Object.entries(rawOptions)
      .map(([k, v]) => ({
        key: k.toUpperCase(),
        value: cleanValue(v),
      }))
      .filter((opt) => opt.value.length > 0 && !containsError(opt.value))
      .sort((a, b) => a.key.localeCompare(b.key));

    if (result.length > 0) return result;
  }

  //
  // 3. JSON string — yukarıdakilerin stringe dönmüş hali
  //
  if (typeof rawOptions === 'string') {
    // 3a. Geçerli JSON mı?
    try {
      const parsed = JSON.parse(rawOptions);
      return parseAndRepair(parsed);
    } catch {
      // 3b. "A) metin" veya "A. metin" formatı var mı?
      const chunks = rawOptions.split(/\b([A-E])\s*[).]\s*/);
      if (chunks.length > 2) {
        const result: ParsedOption[] = [];
        for (let i = 1; i < chunks.length - 1; i += 2) {
          const key = chunks[i].toUpperCase();
          const value = cleanValue(chunks[i + 1]);
          if (value && !containsError(value)) {
            result.push({ key, value });
          }
        }
        if (result.length > 0) return result;
      }
    }
  }

  return [];
};

// ─────────────────────────────────────────────
// Fisher-Yates shuffle
// ─────────────────────────────────────────────
export const shuffleArray = <T>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// ─────────────────────────────────────────────
// Herhangi bir değeri güvenle Text içine koy
// ─────────────────────────────────────────────
export const safeRenderText = (val: any): string => toSafeString(val);

// Dışarıdan da kullanılabilir (MathQuestionCard vb.)
export { sanitizeText };
