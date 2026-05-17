export type MemberRole = 'OWNER' | 'MEMBER';
export type MessageType = 'TEXT' | 'SYSTEM' | 'VIDEO_CHANGE';
export type VideoState = 'PLAYING' | 'PAUSED';

export interface StudyRoom {
  id: string;
  name: string;
  topic: string;
  category: string;
  maxMembers: number;
  currentMembers: number;
  isPrivate: boolean;
  createdAt: string;
}

export interface RoomMember {
  userId: string;
  username: string;
  role: MemberRole;
  isOnline: boolean;
  joinedAt: string;
}

export interface RoomMessage {
  id: string;
  content: string;
  type: MessageType;
  senderId: string;
  senderUsername: string;
  createdAt: string;
}

export interface RoomVideoState {
  videoUrl: string | null;
  videoTitle: string | null;
  changedBy?: string;
  changedByUserId?: string;
  state: VideoState;
  timestamp: number;
  lastUpdated: string;
}

export interface StudyRoomDetail extends StudyRoom {
  members: RoomMember[];
  video?: RoomVideoState;
}
