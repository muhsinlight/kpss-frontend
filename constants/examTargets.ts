export type ExamTarget =
  | 'KPSS_A'
  | 'KPSS_B'
  | 'EKPSS'
  | 'ALES'
  | 'YDS'
  | 'DGS'
  | 'KPSS_LISANS'
  | 'OTHER';

export const EXAM_LABELS: Record<ExamTarget, string> = {
  KPSS_A: 'KPSS A Grubu',
  KPSS_B: 'KPSS B Grubu',
  EKPSS: 'EKPSS',
  ALES: 'ALES',
  YDS: 'YDS / YÖKDİL',
  DGS: 'DGS',
  KPSS_LISANS: 'KPSS Lisans',
  OTHER: 'Diğer',
};

export const AVATAR_OPTIONS = [
  '🦁', '🐺', '🦊', '🐻', '🐼', '🦄', '🐯', '🦅',
  '🎓', '📚', '🏆', '⚡', '🔥', '🌟', '💪', '🧠',
];
