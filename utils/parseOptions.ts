export const parseAndRepair = (rawOptions: any): { key: string; value: string }[] => {
  const cleanup = (val: any) => {
    if (val == null) return '';
    const markers = [
      '. soruları aşağıdaki bilgilere',
      '. soruyu aşağıdaki bilgilere',
      'soruları yukarıdaki bilgilere',
    ];
    let cleaned = String(val);
    for (const m of markers) {
      const idx = cleaned.indexOf(m);
      if (idx !== -1) {
        const beforeText = cleaned.substring(0, idx);
        const match = beforeText.match(/(\s+\d+.+)$/);
        if (match) {
          cleaned = beforeText.substring(0, beforeText.length - match[0].length);
        } else {
          cleaned = beforeText;
        }
      }
    }
    return cleaned.trim();
  };

  if (Array.isArray(rawOptions)) {
    return rawOptions
      .map((o: any) => {
        if (typeof o === 'object' && o !== null) {
          // New backend structure: { label, content }
          // Fallback legacy structure: { key, value } or { id, text }
          const k = o.label || o.key || o.id || '';
          const v = o.content || o.value || o.text || '';
          if (k || v) {
            return { key: String(k || v), value: cleanup(v || k) };
          }
        }
        return { key: String(o), value: cleanup(o) };
      })
      .filter((opt) => opt.value !== '');
  }

  if (typeof rawOptions === 'object' && rawOptions !== null && !Array.isArray(rawOptions)) {
    return Object.entries(rawOptions)
      .map(([key, value]) => ({
        key,
        value: cleanup(value),
      }))
      .filter((opt) => opt.value !== '');
  }

  if (typeof rawOptions === 'string') {
    try {
      const parsed = JSON.parse(rawOptions);
      return parseAndRepair(parsed);
    } catch {
      const pattern = /([A-E][\)|\s\-])/g;
      if (pattern.test(rawOptions)) {
        const parts = rawOptions.split(pattern).filter((p) => p !== undefined && p !== '');
        const result = [];
        let currentKey = '';
        for (const p of parts) {
          const clean = p.trim();
          if (/^[A-E][\)|\s\-]$/.test(clean)) {
            currentKey = clean.replace(/[\)|\s\-]/g, '');
          } else if (currentKey && clean) {
            result.push({ key: currentKey, value: cleanup(clean) });
            currentKey = '';
          }
        }
        if (result.length > 0) return result;
      }
      return [{ key: rawOptions.substring(0, 1).toUpperCase(), value: cleanup(rawOptions) }];
    }
  }

  return [];
};

export const shuffleArray = <T>(array: T[]): T[] => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};
