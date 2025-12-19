
import React, { useState } from 'react';
import { db } from '../services/db';
import { Account } from '../types';

interface AuthProps {
  onLogin: (user: Account) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = db.getUsers();

    if (isLogin) {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid email or password');
      }
    } else {
      if (users.find(u => u.email === email)) {
        setError('Email already exists');
        return;
      }
      const newUser: Account = {
        id: Math.random().toString(36).substr(2, 9),
        username,
        discriminator: Math.floor(1000 + Math.random() * 9000).toString(),
        email,
        password,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        status: 'online',
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      };
      db.saveUser(newUser);
      onLogin(newUser);
    }
  };

  return (
    <div className="fixed inset-0 bg-[url('https://cdn.discordapp.com/attachments/1081004946872012951/1081004947215949884/background.png')] bg-cover bg-center flex items-center justify-center p-4">
      <div className="bg-[#313338] p-8 rounded-lg shadow-2xl w-full max-w-[480px] animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">{isLogin ? 'Welcome back!' : 'Create an account'}</h2>
          <p className="text-[#b5bac1]">{isLogin ? "We're so excited to see you again!" : "Join the Disclon community today."}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-[#b5bac1] uppercase mb-2">Username</label>
              <input 
                required
                className="w-full bg-[#1e1f22] p-2.5 rounded text-white outline-none focus:ring-2 focus:ring-[#5865f2] transition-all"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-[#b5bac1] uppercase mb-2">Email</label>
            <input 
              type="email"
              required
              className="w-full bg-[#1e1f22] p-2.5 rounded text-white outline-none focus:ring-2 focus:ring-[#5865f2] transition-all"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#b5bac1] uppercase mb-2">Password</label>
            <input 
              type="password"
              required
              className="w-full bg-[#1e1f22] p-2.5 rounded text-white outline-none focus:ring-2 focus:ring-[#5865f2] transition-all"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button 
            type="submit"
            className="w-full bg-[#5865f2] hover:bg-[#4752c4] text-white py-2.5 rounded font-bold transition-colors mt-2"
          >
            {isLogin ? 'Log In' : 'Continue'}
          </button>

          <p className="text-sm text-[#b5bac1] mt-4">
            {isLogin ? "Need an account?" : "Already have an account?"}
            <button 
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-[#00a8fc] hover:underline ml-1"
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};
