export interface Post {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  content: string;
  image?: string;
  likes: number;
  comments: Comment[];
  isLiked: boolean;
  createdAt: Date;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: Date;
}

export interface Friend {
  id: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: Date;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUsername: string;
  avatar?: string;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  image?: string;
  emoji?: string;
  createdAt: Date;
  isRead: boolean;
}

export interface ChatConversation {
  friendId: string;
  friendName: string;
  friendAvatar?: string;
  messages: ChatMessage[];
  lastMessage?: string;
  unreadCount: number;
}

export interface SocialContextType {
  posts: Post[];
  createPost: (content: string, image?: string) => void;
  likePost: (postId: string) => void;
  commentOnPost: (postId: string, text: string) => void;
  editPost: (postId: string, newContent: string) => void;
  editComment: (postId: string, commentId: string, newText: string) => void;
  friends: Friend[];
  friendRequests: FriendRequest[];
  searchUsers: (query: string) => Friend[];
  sendFriendRequest: (userId: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;
  conversations: ChatConversation[];
  activeChat: string | null;
  setActiveChat: (friendId: string | null) => void;
  sendChatMessage: (friendId: string, text: string, image?: string) => void;
  getConversation: (friendId: string) => ChatConversation | undefined;
  aiRequestCount: number;
  maxFreeRequests: number;
  isAiLimited: boolean;
  lastAiMessageTime: number;
  canSendAiMessage: () => boolean;
  incrementAiRequest: () => boolean;
  showUpgradeModal: boolean;
  setShowUpgradeModal: (show: boolean) => void;
}
