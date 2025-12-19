
import React from 'react';
import { User } from '../types';
import { Avatar } from './Avatar';
import { ShieldCheck, Crown } from 'lucide-react';

interface UserProfilePopoutProps {
  user: User;
  onClose: () => void;
  position: { top: number; left: number };
}

export const UserProfilePopout: React.FC<UserProfilePopoutProps> = ({ user, onClose, position }) => {
  return (
    <div 
      className="fixed z-[300] w-[320px] bg-[#111214] rounded-2xl overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in duration-200 border border-white/5 ring-1 ring-white/10"
      style={{ top: position.top, left: position.left }}
    >
      {/* Banner */}
      <div className="h-20 relative overflow-hidden group">
        <div 
          className="absolute inset-0 z-0 transition-transform duration-700 group-hover:scale-110" 
          style={{ backgroundColor: user.bannerColor || '#5865f2' }} 
        />
        {user.bannerUrl && (
          <img 
            src={user.bannerUrl} 
            className="w-full h-full object-cover relative z-10 opacity-90 transition-opacity duration-300 group-hover:opacity-100" 
            alt="Banner" 
          />
        )}
      </div>
      
      <div className="relative px-4 pb-5 -mt-10">
        <div className="bg-[#111214] rounded-full p-2 inline-block shadow-[0_10px_20px_rgba(0,0,0,0.3)] ring-4 ring-[#111214] relative z-20">
          <Avatar src={user.avatar} size="lg" status={user.status} frameUrl={user.frameUrl} />
        </div>
        
        <div className="bg-[#1e1f22] mt-4 rounded-xl p-5 shadow-2xl border border-white/5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="font-black text-2xl text-white flex items-baseline gap-1 tracking-tighter">
              {user.username}
              <span className="text-[#b5bac1] font-bold text-sm ml-0.5 opacity-40">#{user.discriminator}</span>
            </div>
            <div className="flex gap-1.5">
              {user.isAdmin && <ShieldCheck size={18} className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />}
              {user.isPremium && <Crown size={18} className="text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" />}
            </div>
          </div>
          
          {user.customStatus && (
            <div className="text-[13px] text-[#dbdee1] font-bold mt-3 bg-[#0f1115] px-3 py-1.5 rounded-lg inline-flex items-center gap-2 border border-white/5">
              <span>{user.customStatus}</span>
            </div>
          )}
          
          <div className="w-full h-[1px] bg-white/5 my-5" />
          
          <div className="space-y-5">
            <div>
              <div className="text-[10px] font-black text-[#949ba4] uppercase mb-2 tracking-[0.2em] opacity-60">About Me</div>
              <div className="text-sm text-[#dbdee1] font-medium leading-relaxed max-h-[100px] overflow-y-auto no-scrollbar whitespace-pre-wrap">
                {user.bio || 'The user has not added a bio yet.'}
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[10px] font-black text-[#949ba4] uppercase mb-1 tracking-[0.2em] opacity-60">Joined</div>
                <div className="text-[13px] text-[#dbdee1] font-black">{user.joinedDate}</div>
              </div>
              {user.peerId && (
                <div>
                  <div className="text-[10px] font-black text-[#949ba4] uppercase mb-1 tracking-[0.2em] opacity-60">Sync ID</div>
                  <div className="text-[13px] text-indigo-400 font-black font-mono truncate max-w-[100px]">{user.peerId}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Interaction overlay to close */}
      <div className="fixed inset-0 -z-10 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
    </div>
  );
};
