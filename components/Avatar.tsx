
import React from 'react';
import { UserStatus } from '../types';

interface AvatarProps {
  src: string;
  status?: UserStatus;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  frameUrl?: string;
  className?: string;
  // Fix: Added onClick prop to support interactivity on Avatar component
  onClick?: (e: React.MouseEvent) => void;
}

export const Avatar: React.FC<AvatarProps> = ({ src, status, size = 'md', frameUrl, className, onClick }) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-20 h-20',
    xl: 'w-24 h-24'
  };

  return (
    // Fix: Attached the onClick handler to the container div
    <div 
      onClick={onClick}
      className={`relative flex-shrink-0 transition-transform duration-300 hover:scale-110 active:scale-95 cursor-pointer ${sizeMap[size]} ${className}`}
    >
      {/* Decorative Frame */}
      {frameUrl && (
        <div className="absolute inset-0 z-10 pointer-events-none scale-125 animate-in fade-in zoom-in duration-500">
           <img 
            src={frameUrl} 
            alt="Frame" 
            className="w-full h-full object-contain"
          />
        </div>
      )}
      
      {/* Image Container */}
      <div className="w-full h-full rounded-full overflow-hidden relative z-0 shadow-lg ring-1 ring-white/10">
        <img 
          src={src} 
          alt="Avatar" 
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      
      {/* Status Ring */}
      {status && (
        <div className={`absolute bottom-0 right-0 w-[30%] h-[30%] min-w-[10px] min-h-[10px] rounded-full border-[3px] border-[#1e1f22] z-20 shadow-lg
          ${status === 'online' ? 'bg-[#23a559]' : 
            status === 'idle' ? 'bg-[#f0b232]' : 
            status === 'dnd' ? 'bg-[#f23f43]' : 'bg-[#80848e]'}`} 
        />
      )}
    </div>
  );
};
