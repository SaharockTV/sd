
import React, { useEffect, useRef, useState } from 'react';
import { Video, Mic, MicOff, PhoneOff, Monitor, Camera, CameraOff, Settings, X, Maximize2, Users, Volume2, Crown, AlertCircle } from 'lucide-react';
import { CallSettings } from '../types';

interface CallUIProps {
  onEndCall: () => void;
  isInitialVideo?: boolean;
  settings: CallSettings;
  onUpdateSettings: (s: CallSettings) => void;
  isPremium: boolean;
}

export const CallUI: React.FC<CallUIProps> = ({ onEndCall, isInitialVideo = false, settings, onUpdateSettings, isPremium }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const ringtoneRef = useRef<HTMLAudioElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(isInitialVideo);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resMap = {
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
    '1440p': { width: 2560, height: 1440 }
  };

  useEffect(() => {
    // Play ringing sound on start if it's an outgoing call simulation
    if (ringtoneRef.current) {
      ringtoneRef.current.volume = 0.3;
      ringtoneRef.current.play().catch(() => {
        // Autoplay might be blocked until user interacts
      });
    }

    if (isVideoOn) {
      startCamera();
    } else {
      stopCamera();
    }
    
    return () => {
      stopCamera();
      stopScreenShare();
      if (ringtoneRef.current) {
        ringtoneRef.current.pause();
      }
    };
  }, [isVideoOn, settings.resolution, settings.fps]);

  const startCamera = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          ...resMap[settings.resolution], 
          frameRate: { ideal: settings.fps } 
        }, 
        audio: true 
      });
      setStream(media);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = media;
        localVideoRef.current.play().catch(console.error);
      }
      setError(null);
    } catch (err) {
      console.error("Camera error:", err);
      setIsVideoOn(false);
      setError("Camera access denied or unavailable.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      stopScreenShare();
    } else {
      setError(null);
      try {
        const screen = await navigator.mediaDevices.getDisplayMedia({ 
          video: { 
            frameRate: { ideal: isPremium ? 60 : 30 },
            width: { ideal: isPremium ? 2560 : 1920 }
          },
          audio: true 
        });
        
        setScreenStream(screen);
        setIsScreenSharing(true);
        
        requestAnimationFrame(() => {
          if (screenVideoRef.current) {
            screenVideoRef.current.srcObject = screen;
            screenVideoRef.current.play().catch(console.error);
          }
        });
        
        screen.getVideoTracks()[0].onended = () => stopScreenShare();
      } catch (err: any) {
        console.warn("Screen share error:", err);
        setIsScreenSharing(false);
        if (err.name === 'NotAllowedError') {
          setError("Screen sharing cancelled or permission denied.");
        } else {
          setError("An error occurred while starting screen share.");
        }
      }
    }
  };

  const stopScreenShare = () => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
    setIsScreenSharing(false);
  };

  return (
    <div className="absolute inset-0 z-[100] bg-[#0b0c0d] flex flex-col p-4 overflow-hidden animate-in fade-in duration-500 glass">
      <audio ref={ringtoneRef} src="https://assets.mixkit.co/active_storage/sfx/1359/1359-preview.mp3" loop />
      
      <div className="flex justify-between items-center mb-4 px-4 h-12">
        <div className="flex items-center space-x-3">
          <div className="bg-[#23a559] text-white text-[10px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-lg shadow-green-500/20">Active Call</div>
          <div className="flex flex-col">
            <span className="text-white font-bold text-sm leading-none">Voice & Video Room</span>
            <span className="text-[#b5bac1] text-[10px] uppercase font-bold mt-1 tracking-tight">{settings.resolution} @ {settings.fps} FPS</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           {error && (
             <div className="flex items-center gap-2 bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-bold animate-pulse">
               <AlertCircle size={14} /> {error}
             </div>
           )}
           <button onClick={() => setShowSettings(true)} className="p-2.5 hover:bg-white/10 rounded-full text-[#b5bac1] hover:text-white transition-all">
             <Settings size={20} />
           </button>
        </div>
      </div>

      {showSettings && (
        <div className="absolute inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#313338] w-full max-w-sm rounded-2xl p-8 shadow-2xl relative border border-white/5">
            <button onClick={() => setShowSettings(false)} className="absolute top-6 right-6 text-[#b5bac1] hover:text-white transition-colors">
              <X size={24} />
            </button>
            <h3 className="text-2xl font-black text-white mb-8 tracking-tight">Call Settings</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-[#949ba4] uppercase mb-4 tracking-widest">Resolution</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['720p', '1080p', '1440p'] as const).map(res => {
                    const disabled = res === '1440p' && !isPremium;
                    return (
                      <button 
                        key={res}
                        disabled={disabled}
                        onClick={() => onUpdateSettings({ ...settings, resolution: res })}
                        className={`py-3 rounded-xl font-bold text-sm transition-all relative ${settings.resolution === res ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-[#1e1f22] text-[#b5bac1] hover:bg-[#3f4147]'} ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        {res}
                        {res === '1440p' && !isPremium && <Crown size={12} className="absolute -top-1 -right-1 text-yellow-500" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black text-[#949ba4] uppercase mb-4 tracking-widest">FPS</label>
                <div className="grid grid-cols-3 gap-3">
                  {[15, 30, 60].map(fps => {
                    const disabled = fps === 60 && !isPremium;
                    return (
                      <button 
                        key={fps}
                        disabled={disabled}
                        onClick={() => onUpdateSettings({ ...settings, fps })}
                        className={`py-3 rounded-xl font-bold text-sm transition-all relative ${settings.fps === fps ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-[#1e1f22] text-[#b5bac1] hover:bg-[#3f4147]'} ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        {fps}
                        {fps === 60 && !isPremium && <Crown size={12} className="absolute -top-1 -right-1 text-yellow-500" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`flex-1 flex flex-col md:flex-row gap-4 h-full overflow-hidden ${isScreenSharing ? 'md:flex-col' : ''}`}>
        <div className={`flex-1 grid gap-4 ${isScreenSharing ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2'} h-full`}>
          <div className={`relative bg-black rounded-3xl overflow-hidden border-2 transition-all duration-500 ${isMicOn ? 'border-[#23a559]' : 'border-white/5'}`}>
            {isVideoOn ? (
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#111214]">
                <Camera size={44} className="text-[#4f545c]" />
              </div>
            )}
            <div className="absolute bottom-6 left-6 flex items-center bg-black/70 px-4 py-2 rounded-2xl text-xs text-white backdrop-blur-md border border-white/5">
              <span className="font-black uppercase">You</span>
              {!isMicOn && <MicOff size={14} className="ml-3 text-red-500" />}
            </div>
          </div>

          <div className="relative bg-black rounded-3xl overflow-hidden border-2 border-white/5 shadow-2xl">
             <div className="w-full h-full flex flex-col items-center justify-center bg-[#111214]">
                <div className="w-28 h-28 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(79,70,229,0.3)] animate-pulse">
                  <img src="https://api.dicebear.com/7.x/initials/svg?seed=Clyde" alt="Clyde" className="w-full h-full p-2" />
                </div>
              </div>
            <div className="absolute bottom-6 left-6 flex items-center bg-black/70 px-4 py-2 rounded-2xl text-xs text-white backdrop-blur-md border border-white/5">
              <span className="font-black uppercase tracking-wider">Clyde AI</span>
            </div>
          </div>
        </div>

        {isScreenSharing && (
          <div className="flex-[2] relative bg-black rounded-3xl overflow-hidden border-2 border-indigo-600 animate-in slide-in-from-bottom duration-500 shadow-2xl shadow-indigo-500/20">
            <video 
              ref={screenVideoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-contain bg-[#000]"
            />
            <div className="absolute top-6 left-6 bg-indigo-600 px-4 py-2 rounded-2xl text-[10px] font-black uppercase text-white shadow-lg">
              Presenting Screen
            </div>
          </div>
        )}
      </div>

      <div className="h-28 flex items-center justify-center shrink-0">
        <div className="flex items-center space-x-6 bg-[#111214]/90 backdrop-blur-xl px-10 py-5 rounded-[2.5rem] border border-white/10 shadow-2xl">
          <button onClick={() => setIsMicOn(!isMicOn)} className={`p-4 rounded-full transition-all hover:scale-110 active:scale-95 ${isMicOn ? 'bg-[#2b2d31] text-white hover:bg-[#3f4147]' : 'bg-red-500 text-white hover:bg-red-600'}`}>
            {isMicOn ? <Mic size={24} /> : <MicOff size={24} />}
          </button>
          <button onClick={() => setIsVideoOn(!isVideoOn)} className={`p-4 rounded-full transition-all hover:scale-110 active:scale-95 ${isVideoOn ? 'bg-[#2b2d31] text-white hover:bg-[#3f4147]' : 'bg-red-500 text-white hover:bg-red-600'}`}>
            {isVideoOn ? <Camera size={24} /> : <CameraOff size={24} />}
          </button>
          <button onClick={toggleScreenShare} className={`p-4 rounded-full transition-all hover:scale-110 active:scale-95 ${isScreenSharing ? 'bg-[#23a559] text-white hover:bg-[#22c55e]/80 shadow-lg shadow-green-500/20' : 'bg-[#2b2d31] text-white hover:bg-[#3f4147]'}`}>
            <Monitor size={24} />
          </button>
          <div className="w-[1px] h-10 bg-white/10 mx-2" />
          <button onClick={onEndCall} className="p-5 rounded-full bg-red-500 text-white shadow-2xl shadow-red-500/40 hover:bg-red-600 transition-all hover:scale-110 active:scale-95">
            <PhoneOff size={28} />
          </button>
        </div>
      </div>
    </div>
  );
};
