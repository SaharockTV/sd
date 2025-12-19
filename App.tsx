
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Hash, Plus, Settings, Mic, MicOff, Headphones, Inbox, Search, HelpCircle,
  Video, Phone, UserPlus, Send, MoreVertical, Smile, Gift, FilePlus, AtSign, X, Check,
  Volume2, Users, Ghost, Radio, PhoneOff, Compass, Globe, Image as ImageIcon, FileText, Download, UserCheck, Crown, Share2, Link as LinkIcon, AlertCircle, ShieldCheck,
  MessageSquare, UserCircle, Bell, Zap, Shield, Trash2, ChevronDown, ChevronRight, LayoutGrid, Layers, UserMinus
} from 'lucide-react';
import { User, Server, Message, AppState, Account, Channel, ChannelType, Attachment, Category, FriendRequest } from './types';
import { MOCK_SERVERS, MOCK_FRIENDS } from './constants';
import { Avatar } from './components/Avatar';
import { getAiResponse } from './services/geminiService';
import { CallUI } from './components/CallUI';
import { UserProfilePopout } from './components/UserProfilePopout';
import { UserSettings } from './components/UserSettings';
import { Auth } from './components/Auth';
import { db } from './services/db';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    isLoggedIn: false,
    servers: [],
    dmChannels: [],
    activeServerId: 'home',
    activeChannelId: '',
    activeVoiceChannelId: null,
    messages: {},
    friends: MOCK_FRIENDS,
    pendingRequests: [],
    isCalling: false,
    callType: null,
    callSettings: { fps: 30, resolution: '720p' },
    isSettingsOpen: false,
    isMuted: false,
    isDeafened: false,
    view: 'chat',
  });

  const [messageInput, setMessageInput] = useState('');
  const [friendSearch, setFriendSearch] = useState('');
  const [friendTab, setFriendTab] = useState<'online' | 'all' | 'pending' | 'add'>('online');
  const [isTyping, setIsTyping] = useState(false);
  const [showServerCreate, setShowServerCreate] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMembers, setShowMembers] = useState(true);
  const [popoutData, setPopoutData] = useState<{ user: User, pos: { top: number, left: number } } | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageSoundRef = useRef<HTMLAudioElement>(null);

  // Sync Global Events
  useEffect(() => {
    db.onSync((data) => {
      if (!state.isLoggedIn) return;
      switch (data.type) {
        case 'NEW_MESSAGE':
          setState(prev => ({
            ...prev,
            messages: { ...prev.messages, [data.channelId]: [...(prev.messages[data.channelId] || []), data.payload] }
          }));
          if (data.payload.userId !== state.currentUser?.id) playSound(messageSoundRef);
          break;
        case 'FRIEND_REQUEST':
          if (data.payload.toId === state.currentUser?.id) {
             setState(prev => ({ ...prev, pendingRequests: [...prev.pendingRequests, data.payload] }));
          }
          break;
        case 'DMS_UPDATE':
          if (data.userId === state.currentUser?.id) setState(prev => ({ ...prev, dmChannels: data.payload }));
          break;
        case 'USER_UPDATE':
          if (data.payload.id === state.currentUser?.id) setState(prev => ({ ...prev, currentUser: data.payload }));
          break;
      }
    });
  }, [state.isLoggedIn, state.currentUser?.id]);

  // Initial Load
  useEffect(() => {
    if (state.currentUser && state.isLoggedIn) {
      const servers = db.getServers(state.currentUser.id);
      const dmChannels = db.getDMs(state.currentUser.id);
      const allReqs = db.getFriendRequests();
      const myReqs = allReqs.filter(r => r.toId === state.currentUser?.id || r.fromId === state.currentUser?.id);
      
      const savedMessages: Record<string, Message[]> = {};
      [...servers.flatMap(s => s.channels), ...dmChannels].forEach(ch => {
        savedMessages[ch.id] = db.getMessages(ch.id);
      });

      setState(prev => ({ 
        ...prev, 
        servers, 
        dmChannels,
        messages: savedMessages,
        pendingRequests: myReqs,
        activeServerId: 'home'
      }));
    }
  }, [state.isLoggedIn]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages[state.activeChannelId], isTyping]);

  const playSound = useCallback((ref: React.RefObject<HTMLAudioElement | null>) => {
    if (ref.current) {
      ref.current.currentTime = 0;
      ref.current.volume = 0.2;
      ref.current.play().catch(() => {});
    }
  }, []);

  const handleSendMessage = async (e?: React.FormEvent, attachments?: Attachment[]) => {
    e?.preventDefault();
    const trimmed = messageInput.trim();
    if (!trimmed && (!attachments || attachments.length === 0)) return;
    if (!state.currentUser || !state.activeChannelId) return;

    const newMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      userId: state.currentUser.id,
      content: trimmed,
      timestamp: new Date().toISOString(),
      attachments
    };

    db.saveMessage(state.activeChannelId, newMessage);
    setState(prev => ({
      ...prev,
      messages: { ...prev.messages, [state.activeChannelId]: [...(prev.messages[state.activeChannelId] || []), newMessage] }
    }));
    
    setMessageInput('');
    playSound(messageSoundRef);

    // AI logic (Simplified)
    if (trimmed.toLowerCase().includes('@clyde')) {
      setIsTyping(true);
      const response = await getAiResponse(trimmed);
      setTimeout(() => {
        const aiMsg: Message = { id: `ai_${Date.now()}`, userId: 'f1', content: response, timestamp: new Date().toISOString(), isAi: true };
        db.saveMessage(state.activeChannelId, aiMsg);
        setState(prev => ({ ...prev, messages: { ...prev.messages, [state.activeChannelId]: [...(prev.messages[state.activeChannelId] || []), aiMsg] } }));
        setIsTyping(false);
      }, 1000);
    }
  };

  const startDM = (user: User) => {
    if (!state.currentUser) return;
    // Check if DM exists
    const existing = state.dmChannels.find(ch => ch.recipientId === user.id);
    if (existing) {
      setState(prev => ({ ...prev, activeServerId: 'home', activeChannelId: existing.id, view: 'chat' }));
      return;
    }

    const newDm: Channel = {
      id: `dm_${[state.currentUser.id, user.id].sort().join('_')}`,
      name: user.username,
      type: 'dm',
      recipientId: user.id
    };

    const updatedDms = [...state.dmChannels, newDm];
    db.saveDMs(state.currentUser.id, updatedDms);
    setState(prev => ({ ...prev, dmChannels: updatedDms, activeServerId: 'home', activeChannelId: newDm.id, view: 'chat' }));
  };

  const handleFriendAction = (userId: string, action: 'add' | 'accept' | 'decline' | 'remove') => {
    if (!state.currentUser) return;

    if (action === 'add') {
      const users = db.getUsers();
      const target = users.find(u => `${u.username}#${u.discriminator}` === friendSearch || u.id === userId);
      if (target && target.id !== state.currentUser.id) {
        const newReq: FriendRequest = {
          id: `req_${Date.now()}`,
          fromId: state.currentUser.id,
          toId: target.id,
          status: 'pending',
          timestamp: new Date().toISOString()
        };
        db.saveFriendRequest(newReq);
        setState(prev => ({ ...prev, pendingRequests: [...prev.pendingRequests, newReq] }));
        setFriendSearch('');
        alert("Request Sent!");
      } else {
        alert("User not found");
      }
    } else if (action === 'accept') {
      const req = state.pendingRequests.find(r => r.fromId === userId && r.toId === state.currentUser?.id);
      if (req) {
        db.updateFriendRequest(req.id, 'accepted');
        const users = db.getUsers();
        const newFriend = users.find(u => u.id === userId);
        if (newFriend) {
          setState(prev => ({ 
            ...prev, 
            friends: [...prev.friends, newFriend],
            pendingRequests: prev.pendingRequests.filter(r => r.id !== req.id)
          }));
        }
      }
    }
  };

  const activeServer = state.servers.find(s => s.id === state.activeServerId) || { name: 'Home', id: 'home', channels: [], ownerId: '' };
  const activeChannel = [...(activeServer.channels || []), ...state.dmChannels].find(c => c.id === state.activeChannelId);

  return (
    <div className="flex h-screen w-full bg-[#1e1f22] text-[#dbdee1] overflow-hidden font-sans select-none">
      <audio ref={messageSoundRef} src="https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3" preload="auto" />
      
      {state.isSettingsOpen && state.currentUser && <UserSettings user={state.currentUser} onUpdate={(u) => setState(prev => ({ ...prev, currentUser: { ...prev.currentUser!, ...u } }))} onClose={() => setState(prev => ({ ...prev, isSettingsOpen: false }))} />}
      {popoutData && <UserProfilePopout user={popoutData.user} position={popoutData.pos} onClose={() => setPopoutData(null)} />}

      {/* LEFT: Server Bar */}
      <nav className="w-[72px] bg-[#1e1f22] flex flex-col items-center py-3 gap-2 shrink-0 border-r border-black/20 overflow-y-auto no-scrollbar">
        <div 
          onClick={() => setState(prev => ({ ...prev, activeServerId: 'home', view: 'friends' }))}
          className={`w-12 h-12 flex items-center justify-center transition-all cursor-pointer group hover:bg-[#5865f2] ${state.activeServerId === 'home' ? 'bg-[#5865f2] rounded-[16px]' : 'bg-[#313338] rounded-[24px] hover:rounded-[16px]'}`}
        >
          <img src="https://api.dicebear.com/7.x/initials/svg?seed=D&backgroundColor=5865f2" className="w-7 h-7" alt="Home" />
        </div>
        <div className="w-8 h-[2px] bg-[#35363c] rounded-full mx-auto" />
        {state.servers.map(server => (
          <div key={server.id} onClick={() => setState(prev => ({ ...prev, activeServerId: server.id, activeChannelId: server.channels[0].id, view: 'chat' }))} className="relative group flex items-center">
            <div className={`absolute -left-3 w-2 bg-white rounded-r-full transition-all ${state.activeServerId === server.id ? 'h-10' : 'h-2 opacity-0 group-hover:opacity-100 group-hover:h-5'}`} />
            <div className={`w-12 h-12 overflow-hidden transition-all cursor-pointer ${state.activeServerId === server.id ? 'rounded-[16px]' : 'rounded-[24px] hover:rounded-[16px]'}`}>
              <img src={server.icon} className="w-full h-full object-cover" />
            </div>
          </div>
        ))}
        <button onClick={() => setShowServerCreate(true)} className="w-12 h-12 bg-[#313338] rounded-[24px] hover:rounded-[16px] flex items-center justify-center transition-all text-[#23a559] hover:bg-[#23a559] hover:text-white"><Plus size={24} /></button>
      </nav>

      {/* MIDDLE: List Bar */}
      <aside className="w-60 bg-[#2b2d31] flex flex-col shrink-0">
        <header className="h-12 px-4 flex items-center shadow-sm border-b border-[#1e1f22] cursor-pointer hover:bg-[#35373c]">
          <h2 className="font-black truncate text-white text-[15px]">{activeServer.name}</h2>
          <ChevronDown size={16} className="ml-auto opacity-60" />
        </header>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar">
          {state.activeServerId === 'home' ? (
            <>
              <div onClick={() => setState(prev => ({ ...prev, view: 'friends' }))} className={`px-2 py-2 rounded-md flex items-center gap-3 font-bold text-[15px] cursor-pointer transition-all ${state.view === 'friends' ? 'bg-[#3f4147] text-white' : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}>
                <Users size={20} className="opacity-70" /> Friends
              </div>
              <div className="px-2 py-2 rounded-md text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1] flex items-center gap-3 font-bold text-[15px] cursor-pointer"><Zap size={20} className="text-pink-400" /> Nitro</div>
              
              <div className="mt-4 px-2 text-[12px] font-black text-[#949ba4] uppercase tracking-widest flex justify-between items-center opacity-60">Direct Messages <Plus size={14} className="hover:text-white cursor-pointer" /></div>
              {state.dmChannels.map(dm => {
                 const recipient = db.getUsers().find(u => u.id === dm.recipientId);
                 return (
                  <div 
                    key={dm.id} 
                    onClick={() => setState(prev => ({ ...prev, activeChannelId: dm.id, view: 'chat' }))}
                    className={`px-2 py-1.5 rounded-md flex items-center gap-3 cursor-pointer group transition-all ${state.activeChannelId === dm.id ? 'bg-[#3f4147] text-white' : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}
                  >
                    <Avatar src={recipient?.avatar || ''} size="sm" status={recipient?.status} />
                    <span className="truncate text-[15px] font-bold">{recipient?.username || dm.name}</span>
                    <X size={14} className="ml-auto opacity-0 group-hover:opacity-100 hover:text-red-400" />
                  </div>
                 )
              })}
            </>
          ) : (
            activeServer.channels?.map(ch => (
              <div 
                key={ch.id} 
                onClick={() => setState(prev => ({ ...prev, activeChannelId: ch.id }))}
                className={`px-2 py-1.5 rounded-md flex items-center gap-2 cursor-pointer transition-all ${state.activeChannelId === ch.id ? 'bg-[#3f4147] text-white' : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}
              >
                <Hash size={20} className="opacity-40" />
                <span className="font-bold truncate text-[15px]">{ch.name}</span>
              </div>
            ))
          )}
        </div>

        {/* BOTTOM: User Widget */}
        <div className="bg-[#232428] px-2 py-1.5 flex items-center gap-2">
          <div className="flex items-center p-1 rounded hover:bg-[#35373c] cursor-pointer flex-1 min-w-0" onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setPopoutData({ user: state.currentUser!, pos: { top: rect.top - 400, left: rect.left } });
          }}>
            <Avatar src={state.currentUser?.avatar || ''} status={state.currentUser?.status} size="sm" />
            <div className="ml-2 overflow-hidden">
              <div className="text-[13px] font-black text-white truncate">{state.currentUser?.username}</div>
              <div className="text-[11px] text-[#b5bac1] truncate opacity-60">#{state.currentUser?.discriminator}</div>
            </div>
          </div>
          <div className="flex items-center text-[#b5bac1]">
            <button onClick={() => setState(prev => ({ ...prev, isMuted: !prev.isMuted }))} className={`p-1.5 rounded hover:bg-[#35373c] ${state.isMuted ? 'text-red-500' : ''}`}><Mic size={18} /></button>
            <button onClick={() => setState(prev => ({ ...prev, isDeafened: !prev.isDeafened }))} className={`p-1.5 rounded hover:bg-[#35373c] ${state.isDeafened ? 'text-red-500' : ''}`}><Headphones size={18} /></button>
            <button onClick={() => setState(prev => ({ ...prev, isSettingsOpen: true }))} className="p-1.5 rounded hover:bg-[#35373c]"><Settings size={18} /></button>
          </div>
        </div>
      </aside>

      {/* RIGHT: Content View */}
      <main className="flex-1 flex flex-col bg-[#313338] min-w-0">
        {state.activeServerId === 'home' && state.view === 'friends' ? (
          <div className="flex-1 flex flex-col animate-in fade-in duration-300">
            <header className="h-12 border-b border-[#1e1f22] flex items-center px-4 gap-4 bg-[#313338]/80 backdrop-blur">
              <div className="flex items-center gap-2 text-[#b5bac1] border-r border-[#35363c] pr-4"><Users size={20} /> <span className="text-white font-black">Friends</span></div>
              <nav className="flex items-center gap-4 text-sm font-bold">
                 <button onClick={() => setFriendTab('online')} className={`px-2 py-1 rounded ${friendTab === 'online' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'}`}>Online</button>
                 <button onClick={() => setFriendTab('all')} className={`px-2 py-1 rounded ${friendTab === 'all' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'}`}>All</button>
                 <button onClick={() => setFriendTab('pending')} className={`px-2 py-1 rounded ${friendTab === 'pending' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'}`}>Pending</button>
                 <button onClick={() => setFriendTab('add')} className={`px-2 py-1 rounded font-black ${friendTab === 'add' ? 'text-[#248046]' : 'bg-[#248046] text-white hover:bg-[#1a6334]'}`}>Add Friend</button>
              </nav>
            </header>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {friendTab === 'add' ? (
                <div className="max-w-2xl">
                  <h2 className="text-white font-black text-lg mb-2">ADD FRIEND</h2>
                  <p className="text-[#b5bac1] text-sm mb-6">Enter a Disclon Tag like "Username#0000".</p>
                  <div className="bg-[#1e1f22] p-2 rounded-xl flex gap-3 border border-black/30 focus-within:border-[#00a8fc] transition-all">
                    <input className="bg-transparent flex-1 text-white outline-none px-4 font-black" placeholder="Search for friends" value={friendSearch} onChange={e => setFriendSearch(e.target.value)} />
                    <button onClick={() => handleFriendAction('', 'add')} className="bg-[#5865f2] text-white px-6 py-2 rounded-lg font-black hover:bg-[#4752c4]">Send Request</button>
                  </div>
                </div>
              ) : friendTab === 'pending' ? (
                <div className="space-y-4">
                  {state.pendingRequests.map(req => {
                    const fromUser = db.getUsers().find(u => u.id === req.fromId);
                    if (req.toId !== state.currentUser?.id) return null;
                    return (
                      <div key={req.id} className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-[#2b2d31]">
                        <div className="flex items-center gap-4">
                          <Avatar src={fromUser?.avatar || ''} size="md" />
                          <div><div className="text-white font-black">{fromUser?.username}</div><div className="text-xs text-[#b5bac1]">Incoming Friend Request</div></div>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={() => handleFriendAction(req.fromId, 'accept')} className="p-2 bg-[#248046] rounded-full text-white"><Check size={20} /></button>
                           <button className="p-2 bg-red-500/20 text-red-400 rounded-full"><X size={20} /></button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <h2 className="text-xs font-black text-[#949ba4] uppercase tracking-widest mb-4 opacity-50">Friends — {state.friends.length}</h2>
                  {state.friends.map(f => (
                    <div key={f.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-[#35373c] group transition-all">
                      <div className="flex items-center gap-4">
                        <Avatar src={f.avatar} status={f.status} size="md" />
                        <div><div className="text-white font-black">{f.username}</div><div className="text-xs text-[#b5bac1] opacity-60">#{f.discriminator}</div></div>
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => startDM(f)} className="p-2.5 bg-[#1e1f22] rounded-full text-[#b5bac1] hover:text-white hover:bg-[#5865f2]"><MessageSquare size={20} /></button>
                        <button className="p-2.5 bg-[#1e1f22] rounded-full text-[#b5bac1] hover:text-white"><MoreVertical size={20} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <header className="h-12 border-b border-[#1e1f22] flex items-center px-4 gap-4 bg-[#313338]/80 backdrop-blur z-10">
               {activeChannel?.type === 'dm' ? (
                  <AtSign size={24} className="text-[#80848e] opacity-60" />
               ) : (
                  <Hash size={24} className="text-[#80848e] opacity-60" />
               )}
               <h3 className="font-black text-white">{activeChannel?.name || 'Select a channel'}</h3>
               <div className="ml-auto flex items-center gap-4 text-[#b5bac1]">
                  <Phone size={20} className="hover:text-white cursor-pointer" />
                  <Video size={20} className="hover:text-white cursor-pointer" />
                  <Users size={20} onClick={() => setShowMembers(!showMembers)} className={`cursor-pointer hover:text-white ${showMembers ? 'text-white' : ''}`} />
                  <Inbox size={20} className="hover:text-white cursor-pointer" />
               </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
               <div className="flex-1 flex flex-col min-w-0">
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                    {!activeChannel && (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8">
                         <div className="w-40 h-40 bg-[#35373c] rounded-full flex items-center justify-center mb-6"><MessageSquare size={80} className="text-[#4f545c]" /></div>
                         <h2 className="text-2xl font-black text-white">No active conversation</h2>
                         <p className="text-[#b5bac1] mt-2">Pick a friend or a server channel to start chatting!</p>
                      </div>
                    )}
                    {(state.messages[state.activeChannelId] || []).map((msg, i, arr) => {
                      const prevMsg = arr[i-1];
                      const isSameUser = prevMsg && prevMsg.userId === msg.userId && (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime() < 300000);
                      const user = db.getUsers().find(u => u.id === msg.userId) || MOCK_FRIENDS.find(f => f.id === msg.userId);
                      
                      return (
                        <div key={msg.id} className={`group flex gap-4 px-4 -mx-4 hover:bg-[#2e3035] transition-colors ${isSameUser ? 'pt-0 pb-1' : 'pt-4'}`}>
                          {!isSameUser ? (
                             <Avatar src={user?.avatar || ''} size="md" className="mt-1" />
                          ) : (
                             <div className="w-10 shrink-0 flex justify-center opacity-0 group-hover:opacity-40 text-[10px] font-bold self-center">
                               {new Date(msg.timestamp).getHours()}:{new Date(msg.timestamp).getMinutes()}
                             </div>
                          )}
                          <div className="flex-1">
                            {!isSameUser && (
                              <div className="flex items-baseline gap-2 mb-1">
                                <span className="font-black text-white hover:underline cursor-pointer">{user?.username}</span>
                                <span className="text-[10px] text-[#949ba4] font-bold uppercase tracking-widest">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            )}
                            <div className="text-[#dbdee1] font-medium leading-relaxed">{msg.content}</div>
                          </div>
                        </div>
                      )
                    })}
                    {isTyping && <div className="text-xs text-[#b5bac1] font-bold animate-pulse italic">Clyde is typing...</div>}
                    <div ref={messagesEndRef} />
                  </div>

                  {activeChannel && (
                    <div className="px-6 pb-6">
                      <form onSubmit={handleSendMessage} className="bg-[#383a40] rounded-xl flex items-center px-4 py-3 gap-4 shadow-2xl">
                        <Plus size={24} className="bg-[#b5bac1] rounded-full text-[#383a40] p-1 cursor-pointer" />
                        <input 
                          value={messageInput} 
                          onChange={e => setMessageInput(e.target.value)} 
                          placeholder={`Message ${activeChannel?.type === 'dm' ? '@' : '#'}${activeChannel?.name}`} 
                          className="flex-1 bg-transparent border-none outline-none text-white font-medium" 
                        />
                        <div className="flex items-center gap-4 text-[#b5bac1]">
                          <Smile size={24} className="hover:text-white cursor-pointer transition-transform hover:scale-110" />
                          <button type="submit" className={messageInput.trim() ? 'text-[#5865f2]' : 'opacity-20'}><Send size={24} /></button>
                        </div>
                      </form>
                    </div>
                  )}
               </div>

               {showMembers && activeServer.id !== 'home' && (
                 <aside className="w-60 bg-[#2b2d31] border-l border-black/10 p-4 shrink-0 overflow-y-auto hidden md:block">
                   <div className="text-xs font-black text-[#949ba4] uppercase tracking-widest mb-4 opacity-50">Online — 1</div>
                   <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#35373c] cursor-pointer text-white font-bold">
                     <Avatar src={state.currentUser?.avatar || ''} status="online" size="sm" />
                     {state.currentUser?.username} <Shield size={14} className="text-yellow-500" />
                   </div>
                 </aside>
               )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default App;
