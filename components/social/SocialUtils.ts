export const getAvatarColor = (name: string): string => {
  const colors = ['#6C63FF', '#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9F43', '#A29BFE', '#FD79A8', '#00B894'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

export const getTimeAgo = (date: Date | string): string => {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Şimdi';
  if (minutes < 60) return `${minutes}dk`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}sa`;
  const days = Math.floor(hours / 24);
  return `${days}g`;
};

export const LEADERBOARD_DATA = [
  { id: 'l1', username: 'AyşeDemir', solvedCount: 1247, streak: 45, avatar: 'A' },
  { id: 'l2', username: 'MehmetKaya', solvedCount: 1189, streak: 38, avatar: 'M' },
  { id: 'l3', username: 'FatmaÖz', solvedCount: 1052, streak: 32, avatar: 'F' },
  { id: 'l4', username: 'AhmetYılmaz', solvedCount: 987, streak: 28, avatar: 'A' },
  { id: 'l5', username: 'ZeynepAk', solvedCount: 923, streak: 21, avatar: 'Z' },
  { id: 'l6', username: 'AliYıldız', solvedCount: 856, streak: 17, avatar: 'A' },
  { id: 'l7', username: 'EmreKurt', solvedCount: 812, streak: 15, avatar: 'E' },
  { id: 'l8', username: 'SedaCan', solvedCount: 745, streak: 12, avatar: 'S' },
];

export const EMOJI_LIST = [
  '😀', '😂', '🥰', '😍', '🤩', '😊', '😎', '🤗',
  '🥳', '😇', '🤔', '😏', '😢', '😤', '🤯', '🥺',
  '👍', '👏', '🎉', '💪', '🔥', '❤️', '💯', '⭐',
  '📚', '✏️', '📝', '🎯', '🏆', '🥇', '📈', '✅',
];
