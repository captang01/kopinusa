import { Coffee, ExternalLink, Globe, Lock } from 'lucide-react';
import { useState } from 'react';
import { AuthUser, EmployeeAccount, ShopSettings } from '../types/database';

interface LoginViewProps {
  settings: ShopSettings;
  employees: EmployeeAccount[];
  onLogin: (user: AuthUser) => void;
}

export function LoginView({ settings, employees, onLogin }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const uname = username.trim().toLowerCase();

    if (uname === 'owner' && password === 'owner123') {
      setError('');
      onLogin({
        username: 'owner',
        role: 'owner',
        displayName: 'Owner',
        jobTitle: 'Owner',
        accessLevel: 'full',
      });
      return;
    }

    const emp = employees.find(
      (item) => item.username.trim().toLowerCase() === uname && item.password === password,
    );

    if (!emp) {
      setError('Username atau password salah. Hubungi Owner jika Anda belum memiliki akses.');
      return;
    }

    if (!emp.active) {
      setError('Akses login akun ini sedang dinonaktifkan oleh Owner.');
      return;
    }

    setError('');
    onLogin({
      id: emp.id,
      username: emp.username,
      role: emp.accessLevel === 'full' ? 'owner' : 'kasir',
      displayName: emp.name,
      jobTitle: emp.jobTitle,
      accessLevel: emp.accessLevel,
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8DFD5] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[#C26D3A] flex items-center justify-center text-white shadow-sm overflow-hidden">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt={settings.shopName} className="w-full h-full object-cover" />
            ) : (
              <Coffee className="w-8 h-8" />
            )}
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#1F1916]">{settings.shopName}</h1>
            <p className="text-xs font-mono text-[#8C7E74] mt-0.5">Portal Kasir & Operasional Kedai</p>
          </div>
          {settings.websiteUrl && (
            <a
              href={settings.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C26D3A] hover:underline"
            >
              <Globe className="w-3.5 h-3.5" />
              Kunjungi Website Resmi
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6B5E55] mb-1">Username</label>
            <input
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username karyawan"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8DFD5] outline-none focus:border-[#C26D3A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B5E55] mb-1">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8DFD5] outline-none focus:border-[#C26D3A]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1F1916] hover:bg-[#332924] text-white text-sm font-medium transition-colors"
          >
            <Lock className="w-4 h-4" />
            Masuk ke Portal
          </button>
        </form>
      </div>
    </div>
  );
}
