export interface Post {
  id: string;
  content: string;
  type: 'TEXT' | 'EXAM_RESULT' | 'QUESTION';
  metadata?: any;
  likesCount: number;
  isLiked: boolean;
  commentsCount: number;
  comments: Comment[];
  author: {
    id: string;
    username: string;
  };
  createdAt: Date | string;
}

export interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
  };
  createdAt: Date | string;
}

export interface Friend {
  id: string;
  friendshipId: string;
  username: string;
  level?: number;
  isOnline?: boolean;
  since?: Date | string;
}

export interface FriendRequest {
  friendshipId: string;
  from: {
    id: string;
    username: string;
    level?: number;
  };
  sentAt: Date | string;
}

export interface SentFriendRequest {
  friendshipId: string;
  to: {
    id: string;
    username: string;
    level?: number;
  };
  sentAt: Date | string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName?: string;
  content: string;
  isRead: boolean;
  createdAt: Date | string;
}

export interface RecentChat {
  partnerId: string;
  partnerUsername: string;
  lastMessage: string;
  lastMessageAt: Date | string;
  unreadCount: number;
}

export interface SocialContextType {
  // Posts / Feed
  posts: Post[];
  isLoadingPosts: boolean;
  fetchPosts: () => Promise<void>;
  createPost: (content: string, type?: string, metadata?: any) => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  commentOnPost: (postId: string, text: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  editPost: (postId: string, content: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  editComment: (postId: string, commentId: string, content: string) => Promise<void>;

  // Friends
  friends: Friend[];
  friendRequests: FriendRequest[];
  sentFriendRequests: SentFriendRequest[];
  isLoadingFriends: boolean;
  fetchFriends: () => Promise<void>;
  fetchFriendRequests: () => Promise<void>;
  fetchSentFriendRequests: () => Promise<void>;
  searchUsers: (query: string) => Promise<any[]>;
  sendFriendRequest: (username: string) => Promise<void>;
  acceptFriendRequest: (friendshipId: string) => Promise<void>;
  rejectFriendRequest: (friendshipId: string) => Promise<void>;
  cancelFriendRequest: (friendshipId: string) => Promise<void>;

  // Chat / DM
  recentChats: RecentChat[];
  activeChat: string | null;
  setActiveChat: (partnerId: string | null) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (partnerId: string, text: string) => void;
  fetchRecentChats: () => Promise<void>;
  fetchConversation: (partnerId: string) => Promise<void>;
  markAsRead: (partnerId: string) => Promise<void>;

  // AI Chat
  aiRequestCount: number;
  maxFreeRequests: number;
  isAiLimited: boolean;
  lastAiMessageTime: number;
  canSendAiMessage: () => boolean;
  incrementAiRequest: () => boolean;
  showUpgradeModal: boolean;
  setShowUpgradeModal: (show: boolean) => void;
}
