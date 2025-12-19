
import { Account, Server, Message, Channel, FriendRequest } from '../types';
import { MOCK_SERVERS } from '../constants';

const USERS_KEY = 'disclon_users';
const SERVERS_PREFIX = 'disclon_servers_';
const MESSAGES_PREFIX = 'disclon_messages_';
const DMS_PREFIX = 'disclon_dms_';
const REQUESTS_KEY = 'disclon_friend_requests';

const syncChannel = new BroadcastChannel('disclon_global_sync');

export const db = {
  // --- USER METHODS ---
  getUsers: (): Account[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveUser: (user: Account) => {
    const users = db.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index !== -1) users[index] = user; else users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    syncChannel.postMessage({ type: 'USER_UPDATE', payload: user });
  },

  // --- SERVER METHODS ---
  getServers: (userId: string): Server[] => {
    const data = localStorage.getItem(`${SERVERS_PREFIX}${userId}`);
    if (data) return JSON.parse(data);
    const initial = MOCK_SERVERS.map(s => ({ ...s, ownerId: userId }));
    db.saveServers(userId, initial);
    return initial;
  },

  saveServers: (userId: string, servers: Server[]) => {
    localStorage.setItem(`${SERVERS_PREFIX}${userId}`, JSON.stringify(servers));
    syncChannel.postMessage({ type: 'SERVERS_UPDATE', userId, payload: servers });
  },

  getPublicServers: (): Server[] => {
    const data = localStorage.getItem('disclon_public_servers');
    return data ? JSON.parse(data) : [];
  },

  // --- DM METHODS ---
  getDMs: (userId: string): Channel[] => {
    const data = localStorage.getItem(`${DMS_PREFIX}${userId}`);
    return data ? JSON.parse(data) : [];
  },

  saveDMs: (userId: string, dms: Channel[]) => {
    localStorage.setItem(`${DMS_PREFIX}${userId}`, JSON.stringify(dms));
    syncChannel.postMessage({ type: 'DMS_UPDATE', userId, payload: dms });
  },

  // --- MESSAGE METHODS ---
  getMessages: (channelId: string): Message[] => {
    const data = localStorage.getItem(`${MESSAGES_PREFIX}${channelId}`);
    return data ? JSON.parse(data) : [];
  },

  saveMessage: (channelId: string, message: Message) => {
    const msgs = db.getMessages(channelId);
    msgs.push(message);
    localStorage.setItem(`${MESSAGES_PREFIX}${channelId}`, JSON.stringify(msgs));
    syncChannel.postMessage({ type: 'NEW_MESSAGE', channelId, payload: message });
  },

  // --- FRIEND REQUEST METHODS ---
  getFriendRequests: (): FriendRequest[] => {
    const data = localStorage.getItem(REQUESTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveFriendRequest: (req: FriendRequest) => {
    const reqs = db.getFriendRequests();
    reqs.push(req);
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(reqs));
    syncChannel.postMessage({ type: 'FRIEND_REQUEST', payload: req });
  },

  updateFriendRequest: (reqId: string, status: 'accepted' | 'declined') => {
    const reqs = db.getFriendRequests();
    const index = reqs.findIndex(r => r.id === reqId);
    if (index !== -1) {
      reqs[index].status = status;
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(reqs));
      syncChannel.postMessage({ type: 'FRIEND_REQUEST_UPDATE', payload: reqs[index] });
    }
  },

  onSync: (callback: (data: any) => void) => {
    syncChannel.onmessage = (event) => callback(event.data);
  }
};
