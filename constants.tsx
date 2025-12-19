
import { Server, User } from './types';

export const INITIAL_USER: User = {
  id: 'u_dev',
  username: 'Saharock',
  discriminator: '2024',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Saharock',
  status: 'online',
  customStatus: 'Coding Disclon V2 ⚡',
  bio: 'Senior Fullstack Engineer | Lover of high-fidelity UI',
  bannerColor: '#5865f2',
  joinedDate: 'Oct 24, 2023',
};

export const MOCK_SERVERS: Server[] = [
  {
    id: 's_hq',
    name: 'Disclon HQ',
    icon: 'https://api.dicebear.com/7.x/initials/svg?seed=DH&backgroundColor=5865f2',
    ownerId: 'u_dev',
    categories: [
      { id: 'cat_gen', name: 'General' },
      { id: 'cat_tech', name: 'Dev & Engineering' }
    ],
    channels: [
      { id: 'c_gen', name: 'general', type: 'text', categoryId: 'cat_gen' },
      { id: 'c_ai', name: 'ai-lab-clyde', type: 'text', categoryId: 'cat_tech' },
      { id: 'v_voice', name: 'Voice Lounge', type: 'voice', categoryId: 'cat_gen' },
    ],
  }
];

export const MOCK_FRIENDS: User[] = [
  { 
    id: 'f1', 
    username: 'Clyde', 
    discriminator: '0000', 
    avatar: 'https://cdn.discordapp.com/avatars/1081004946872012951/51e239e704e67f8e3290b2005ca617c0.png', 
    status: 'online',
    bio: 'I am your friendly neighborhood AI assistant!',
    joinedDate: 'Jan 1, 2020'
  },
  { 
    id: 'f2', 
    username: 'Wiz', 
    discriminator: '1337', 
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wiz', 
    status: 'idle',
    bio: 'Frontend Architect',
    joinedDate: 'Mar 15, 2021'
  },
  { 
    id: 'f3', 
    username: 'Luna', 
    discriminator: '4444', 
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna', 
    status: 'dnd',
    bio: 'Design is thinking made visual.',
    joinedDate: 'Dec 2, 2022'
  },
];
