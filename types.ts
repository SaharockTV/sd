
export type UserStatus = 'online' | 'idle' | 'dnd' | 'offline';

export interface User {
  id: string;
  username: string;
  discriminator: string;
  avatar: string;
  status: UserStatus;
  customStatus?: string;
  bio?: string;
  bannerColor?: string;
  bannerUrl?: string;
  frameUrl?: string;
  joinedDate: string;
  isPremium?: boolean;
  isAdmin?: boolean;
  peerId?: string;
}

export interface Account extends User {
  email: string;
  password?: string;
}

export interface Attachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Message {
  id: string;
  userId: string;
  content: string;
  timestamp: string;
  isAi?: boolean;
  isSystem?: boolean;
  attachments?: Attachment[];
}

export type ChannelType = 'text' | 'voice' | 'dm';

export interface Channel {
  id: string;
  name: string;
  type: ChannelType;
  categoryId?: string;
  recipientId?: string; // For DMs
}

export interface Category {
  id: string;
  name: string;
}

export interface Server {
  id: string;
  name: string;
  icon: string;
  ownerId: string;
  banner?: string;
  description?: string;
  isPublic?: boolean;
  memberCount?: number;
  categories: Category[];
  channels: Channel[];
}

export interface FriendRequest {
  id: string;
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'declined';
  timestamp: string;
}

export interface CallSettings {
  fps: number;
  resolution: '720p' | '1080p' | '1440p';
}

export interface AppState {
  currentUser: User | null;
  isLoggedIn: boolean;
  servers: Server[];
  dmChannels: Channel[];
  activeServerId: string; // 'home' or serverId
  activeChannelId: string;
  activeVoiceChannelId: string | null;
  messages: Record<string, Message[]>;
  friends: User[];
  pendingRequests: FriendRequest[];
  isCalling: boolean;
  callType: 'voice' | 'video' | null;
  callSettings: CallSettings;
  isSettingsOpen: boolean;
  isMuted: boolean;
  isDeafened: boolean;
  view: 'chat' | 'discovery' | 'friends';
}
