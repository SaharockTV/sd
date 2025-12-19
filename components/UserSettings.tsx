
import React, { useState, useEffect } from 'react';
import { User, Account } from '../types';
import { X, LogOut, Shield, User as UserIcon, Bell, Palette, Crown, Check, AlertTriangle, Hammer, ShieldAlert, Share2, Server as ServerIcon, ShieldCheck, Volume2, Monitor, Keyboard, Mic } from 'lucide-react';
import { Avatar } from './Avatar';
import { db } from '../services/db';

interface UserSettingsProps {
  user: User;
  onUpdate: (updates: Partial<User>) => void;
  onClose: () => void;
}

const DECORATIONS = [
  { name: 'None', url: undefined },
  { name: 'Void', url: 'https://cdn.discordapp.com/avatar-decoration-presets/v2_a_8727e025f17154563a6e60b2d69f3458.png?size=96' },
  { name: 'Ender', url: 'https://cdn.discordapp.com/avatar-decoration-presets/v2_a_148c2c10b75487739506649887752e82.png?size=96' },
  { name: 'Obsidian', url: 'https://cdn.discordapp.com/avatar-decoration-presets/v2_a_b4481549e378c2e742e9e246944630a9.png?size=96' },
  { name: 'Aurora', url: 'https://cdn.discordapp.com/avatar-decoration-presets/v2_a_f461413a30c51086d6349c8f6154562a.png?size=96' },
  { name: 'Glitch', url: 'https://cdn.discordapp.com/avatar-decoration-presets/v2_a_3a9e223a558547a1924617c17b5262a.png?size=96' }
];

export const UserSettings: React.FC<UserSettingsProps> = ({ user, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState<'account' | 'privacy' | 'appearance' | 'premium' | 'admin' | 'sync' | 'voice' | 'notifications'>('account');
  const [formData, setFormData] = useState({
    username: user.username,
    bio: user.bio || '',
    avatar: user.avatar,
    bannerColor: user.bannerColor || '#5865f2',
    status: user.status,
    frameUrl: user.frameUrl,
    customStatus: user.customStatus || ''
  });

  const [voiceVolume, setVoiceVolume] = useState(80);
  const [inputSensitivity, setInputSensitivity] = useState(50);

  const isAdmin = user.isAdmin || formData.bio.includes('SaharockTV2');

  const handleSave = () => {
    onUpdate(formData);
  };

  const buyPremium = () => {
    if (confirm("Proceed to purchase Disclon Nitro ($9.99/mo)?")) {
      onUpdate({ isPremium: true });
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#313338] flex animate-in slide-in-from-right duration-300 overflow-hidden">
      <div className="w-[30%] bg-[#2b2d31] flex justify-end pt-16 pr-2 shrink-0">
        <div className="w-56 space-y-1">
          <div className="text-[12px] font-bold text-[#949ba4] uppercase px-2 mb-2 tracking-wide">User Settings</div>
          
          <button onClick={() => setActiveTab('account')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] ${activeTab === 'account' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><UserIcon size={16} /> My Account</button>
          <button onClick={() => setActiveTab('appearance')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] ${activeTab === 'appearance' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><Palette size={16} /> Profiles</button>
          <button onClick={() => setActiveTab('privacy')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] ${activeTab === 'privacy' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><Shield size={16} /> Privacy & Safety</button>

          <div className="text-[12px] font-bold text-[#949ba4] uppercase px-2 mt-6 mb-2 tracking-wide">Billing Settings</div>
          <button onClick={() => setActiveTab('premium')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] font-bold ${activeTab === 'premium' ? 'bg-[#5865f2] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><Crown size={16} /> Nitro</button>

          <div className="text-[12px] font-bold text-[#949ba4] uppercase px-2 mt-6 mb-2 tracking-wide">App Settings</div>
          <button onClick={() => setActiveTab('voice')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] ${activeTab === 'voice' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><Volume2 size={16} /> Voice & Video</button>
          <button onClick={() => setActiveTab('notifications')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] ${activeTab === 'notifications' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><Bell size={16} /> Notifications</button>
          <button onClick={() => setActiveTab('sync')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] ${activeTab === 'sync' ? 'bg-[#3f4147] text-white' : 'text-[#b5bac1] hover:bg-[#35373c] hover:text-[#dbdee1]'}`}><Monitor size={16} /> Connection Sync</button>

          {isAdmin && (
            <>
              <div className="text-[12px] font-bold text-[#f23f43] uppercase px-2 mt-6 mb-2 tracking-wide">Overlord</div>
              <button onClick={() => setActiveTab('admin')} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition-all text-[15px] font-black ${activeTab === 'admin' ? 'bg-[#f23f43] text-white' : 'text-[#f23f43] hover:bg-[#f23f43]/10'}`}><ShieldAlert size={16} /> Admin Console</button>
            </>
          )}

          <div className="w-full h-[1px] bg-[#3f4147] my-2" />
          <button onClick={() => window.location.reload()} className="w-full flex items-center gap-2 px-2 py-1.5 text-[#f23f43] hover:bg-[#f23f43]/10 rounded text-[15px] font-bold"><LogOut size={16} /> Log Out</button>
        </div>
      </div>

      <div className="flex-1 bg-[#313338] pt-16 px-10 relative overflow-y-auto pb-20 custom-scrollbar">
        <div className="max-w-[740px]">
          {activeTab === 'account' && (
            <div className="space-y-8">
              <h2 className="text-xl font-bold text-white mb-6">My Account</h2>
              <div className="bg-[#1e1f22] rounded-lg overflow-hidden border border-black/20 shadow-lg">
                <div className="h-24 relative" style={{ backgroundColor: formData.bannerColor }} />
                <div className="px-4 pb-4 -mt-10 flex items-end justify-between">
                  <div className="flex items-end gap-4">
                    <div className="bg-[#1e1f22] rounded-full p-2 ring-8 ring-[#1e1f22]">
                      <Avatar src={formData.avatar} size="xl" status={formData.status} frameUrl={formData.frameUrl} />
                    </div>
                    <div className="mb-2">
                      <div className="text-xl font-bold text-white flex items-center gap-2">
                        {formData.username}
                        <span className="text-[#b5bac1]">#{user.discriminator}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setActiveTab('appearance')} className="bg-[#5865f2] text-white text-sm px-4 py-1.5 rounded hover:bg-[#4752c4] transition-all">Edit User Profile</button>
                </div>
              </div>
              
              <div className="bg-[#2b2d31] p-4 rounded-lg space-y-6">
                 <div>
                    <label className="block text-[12px] font-bold text-[#b5bac1] uppercase mb-2">Display Name</label>
                    <input className="w-full bg-[#1e1f22] p-2 rounded text-white outline-none" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-[12px] font-bold text-[#b5bac1] uppercase mb-2">About Me</label>
                    <textarea className="w-full bg-[#1e1f22] p-2 rounded text-white outline-none h-24 resize-none" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} />
                 </div>
                 <button onClick={handleSave} className="bg-[#5865f2] hover:bg-[#4752c4] text-white px-6 py-2 rounded font-bold transition-all">Save Changes</button>
              </div>
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="space-y-8">
               <h2 className="text-xl font-bold text-white mb-6">Voice & Video</h2>
               <div>
                  <label className="block text-[12px] font-bold text-[#b5bac1] uppercase mb-4">Input Mode</label>
                  <div className="flex gap-4">
                     <button className="flex-1 bg-[#1e1f22] border-2 border-[#5865f2] p-4 rounded-lg text-white font-bold flex flex-col items-center gap-2"><Mic size={24} /> Voice Activity</button>
                     <button className="flex-1 bg-[#2b2d31] border-2 border-[#1e1f22] p-4 rounded-lg text-[#b5bac1] font-bold flex flex-col items-center gap-2"><Keyboard size={24} /> Push to Talk</button>
                  </div>
               </div>
               
               <div>
                  <label className="block text-[12px] font-bold text-[#b5bac1] uppercase mb-4">Output Volume</label>
                  <input type="range" className="w-full accent-[#5865f2]" value={voiceVolume} onChange={e => setVoiceVolume(parseInt(e.target.value))} />
                  <div className="flex justify-between text-xs text-[#b5bac1] mt-1"><span>0%</span><span>{voiceVolume}%</span><span>200%</span></div>
               </div>

               <div>
                  <label className="block text-[12px] font-bold text-[#b5bac1] uppercase mb-4">Input Sensitivity</label>
                  <div className="bg-[#1e1f22] p-4 rounded-lg">
                    <input type="range" className="w-full accent-[#23a559]" value={inputSensitivity} onChange={e => setInputSensitivity(parseInt(e.target.value))} />
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-8">
              <h2 className="text-xl font-bold text-white mb-6">Profile Themes</h2>
              <div className="grid grid-cols-2 gap-4">
                 {DECORATIONS.map(dec => (
                    <div 
                      key={dec.name} 
                      onClick={() => setFormData({...formData, frameUrl: dec.url})}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${formData.frameUrl === dec.url ? 'border-[#5865f2] bg-[#3f4147]' : 'border-transparent bg-[#2b2d31] hover:bg-[#35373c]'}`}
                    >
                      <div className="relative w-12 h-12 mx-auto mb-2">
                        <Avatar src={user.avatar} size="md" frameUrl={dec.url} />
                      </div>
                      <div className="text-center text-sm font-bold text-white">{dec.name}</div>
                    </div>
                 ))}
              </div>
              <button onClick={handleSave} className="bg-[#5865f2] hover:bg-[#4752c4] text-white px-6 py-2 rounded font-bold transition-all">Apply Changes</button>
            </div>
          )}

          {activeTab === 'premium' && (
            <div className="space-y-8">
               <div className="bg-gradient-to-r from-[#854eee] to-[#ff73fa] p-8 rounded-lg text-white shadow-xl">
                  <h1 className="text-4xl font-black mb-4">UNLEASH MORE FUN</h1>
                  <p className="text-lg font-bold mb-6">Upgrade your Disclon experience with Nitro! Unlock better quality, special perks and more.</p>
                  <button onClick={buyPremium} className="bg-white text-[#854eee] px-8 py-3 rounded-full font-black text-lg shadow-lg hover:scale-105 transition-all">Get Nitro</button>
               </div>
               
               <div className="grid grid-cols-2 gap-6">
                  <div className="bg-[#2b2d31] p-6 rounded-lg border border-white/5">
                     <div className="text-[#ff73fa] font-black text-xl mb-2">High-Res Calls</div>
                     <p className="text-[#b5bac1] text-sm font-medium">Stream in 4K at 60 FPS. Make every frame crystal clear.</p>
                  </div>
                  <div className="bg-[#2b2d31] p-6 rounded-lg border border-white/5">
                     <div className="text-[#ff73fa] font-black text-xl mb-2">Special Profiles</div>
                     <p className="text-[#b5bac1] text-sm font-medium">Use animated avatars and custom banners everywhere.</p>
                  </div>
               </div>
            </div>
          )}
        </div>

        <button onClick={onClose} className="fixed top-12 right-[10%] group flex flex-col items-center">
          <div className="p-2 border-2 border-[#b5bac1] rounded-full group-hover:bg-[#3f4147] transition-all group-hover:rotate-90">
            <X className="text-[#b5bac1]" size={20} />
          </div>
          <span className="text-[#b5bac1] text-[12px] font-bold mt-2 group-hover:text-white">ESC</span>
        </button>
      </div>
    </div>
  );
};
