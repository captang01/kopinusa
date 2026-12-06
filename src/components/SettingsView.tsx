import { CheckCircle2, Coffee, Eye, Globe, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { EmployeeAccessLevel, EmployeeAccount, ShopSettings } from '../types/database';
import { readImageAsDataUrl } from '../utils/format';

interface SettingsViewProps {
  settings: ShopSettings;
  onSaveSettings: (next: ShopSettings) => void;
  employees: EmployeeAccount[];
  onAddEmployee: (emp: Omit<EmployeeAccount, 'id' | 'createdAt' | 'presenceStatus' | 'lastActiveAt'>) => void;
  onToggleEmployeeActive: (id: string) => void;
  onDeleteEmployee: (id: string) => void;
  onImpersonateEmployee: (emp: EmployeeAccount) => void;
}

const ACCESS_LABELS: Record<EmployeeAccessLevel, string> = {
  kasir: 'Kasir (Catat Menu, Client & Status)',
  barista: 'Barista (POS & Update Status Pesanan)',
  inventory: 'Admin Stok (POS & Inventori)',
  full: 'Akses Penuh (Semua Fitur)',
};

export function SettingsView({
  settings,
  onSaveSettings,
  employees,
  onAddEmployee,
  onToggleEmployeeActive,
  onDeleteEmployee,
  onImpersonateEmployee,
}: SettingsViewProps) {
  const [form, setForm] = useState<ShopSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [empForm, setEmpForm] = useState({
    name: '',
    username: '',
    password: '',
    jobTitle: 'Kasir',
    accessLevel: 'kasir' as EmployeeAccessLevel,
  });
  const [empError, setEmpError] = useState('');

  const handleAddEmp = (e: React.FormEvent) => {
    e.preventDefault();
    const uname = empForm.username.trim().toLowerCase();
    if (!empForm.name.trim() || !uname || !empForm.password) return;
    if (uname === 'owner' || employees.some((emp) => emp.username.toLowerCase() === uname)) {
      setEmpError('Username sudah digunakan. Pilih username lain.');
      return;
    }
    setEmpError('');
    onAddEmployee({
      name: empForm.name.trim(),
      username: uname,
      password: empForm.password,
      jobTitle: empForm.jobTitle.trim() || 'Kasir',
      accessLevel: empForm.accessLevel,
      active: true,
    });
    setEmpForm({
      name: '',
      username: '',
      password: '',
      jobTitle: 'Kasir',
      accessLevel: 'kasir',
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 256);
      setForm((prev) => ({ ...prev, logoUrl: dataUrl }));
    } catch {
      // ignore invalid file
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      shopName: form.shopName.trim() || 'KopiNusa DB',
      tagline: form.tagline.trim() || 'Full-Stack Roastery Console',
      websiteUrl: form.websiteUrl.trim(),
      logoUrl: form.logoUrl.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-mono uppercase tracking-wider text-[#C26D3A] font-semibold">
          Konfigurasi Brand & Akses
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1916] mt-0.5">
          Pengaturan Toko, Logo & Website
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#E8DFD5] p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#F0E8DF]">
          <div className="w-20 h-20 rounded-2xl bg-[#C26D3A] flex items-center justify-center text-white overflow-hidden shrink-0 border border-[#E8DFD5]">
            {form.logoUrl ? (
              <img src={form.logoUrl} alt="Logo Toko" className="w-full h-full object-cover" />
            ) : (
              <Coffee className="w-9 h-9" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="text-sm font-semibold text-[#1F1916]">Logo Coffee Shop Sendiri</div>
            <p className="text-xs text-[#6B5E55]">
              Unggah logo Anda sendiri untuk menggantikan ikon kopi bawaan di sidebar, header HP, dan halaman login.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] text-xs font-medium text-[#1F1916] hover:bg-[#F3ECE4] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#C26D3A]" />
                Pilih File Logo
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogoUpload} className="hidden" />
              </label>
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoUrl: '' })}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200"
                >
                  Gunakan Logo Default
                </button>
              )}
            </div>
            <input
              type="url"
              value={form.logoUrl.startsWith('data:') ? '' : form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="Atau tempel URL logo (https://...)"
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD5] outline-none focus:border-[#C26D3A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#6B5E55] mb-1">Nama Coffee Shop</label>
            <input
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD5] outline-none focus:border-[#C26D3A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B5E55] mb-1">Tagline / Subjudul</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD5] outline-none focus:border-[#C26D3A]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B5E55] mb-1">
            Link Website Coffee Shop Asli
          </label>
          <div className="relative">
            <Globe className="w-4 h-4 text-[#8C7E74] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="url"
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              placeholder="https://kopinusa.id"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#E8DFD5] outline-none focus:border-[#C26D3A]"
            />
          </div>
          <p className="text-[11px] text-[#8C7E74] mt-1">
            Jika diisi, tombol menuju website resmi akan tampil di sidebar dan halaman login.
          </p>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedNotice ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Pengaturan toko berhasil disimpan
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#C26D3A] hover:bg-[#A95B2D] text-white text-sm font-medium transition-colors"
          >
            Simpan Pengaturan
          </button>
        </div>
      </form>

      {/* Manajemen Akun Karyawan & Akses Login */}
      <div className="bg-white rounded-2xl border border-[#E8DFD5] p-6 shadow-xs space-y-5">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#1F1916] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C26D3A]" />
            Manajemen Akun Karyawan & Job Pekerjaan
          </h3>
          <p className="text-xs text-[#6B5E55] mt-1">
            Tambahkan akun karyawan, tentukan job pekerjaan, dan atur hak akses login mereka ke portal.
          </p>
        </div>

        <form onSubmit={handleAddEmp} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5E55] mb-1">Nama Karyawan</label>
              <input
                required
                value={empForm.name}
                onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                placeholder="Misal: Rina Putri"
                className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD5] bg-white outline-none focus:border-[#C26D3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5E55] mb-1">Job / Posisi Pekerjaan</label>
              <input
                required
                value={empForm.jobTitle}
                onChange={(e) => setEmpForm({ ...empForm, jobTitle: e.target.value })}
                placeholder="Misal: Kasir, Barista, Admin Stok"
                className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD5] bg-white outline-none focus:border-[#C26D3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5E55] mb-1">Username Login</label>
              <input
                required
                value={empForm.username}
                onChange={(e) => setEmpForm({ ...empForm, username: e.target.value })}
                placeholder="Misal: rina.kasir"
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[#E8DFD5] bg-white outline-none focus:border-[#C26D3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5E55] mb-1">Password Login</label>
              <input
                required
                value={empForm.password}
                onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })}
                placeholder="Password akun karyawan"
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[#E8DFD5] bg-white outline-none focus:border-[#C26D3A]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-[#6B5E55] mb-1">Hak Akses Portal</label>
              <select
                value={empForm.accessLevel}
                onChange={(e) =>
                  setEmpForm({ ...empForm, accessLevel: e.target.value as EmployeeAccessLevel })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD5] bg-white outline-none focus:border-[#C26D3A]"
              >
                <option value="kasir">Kasir (Catat Menu, Nama Client & Status Pesanan)</option>
                <option value="barista">Barista (POS & Update Status Pesanan)</option>
                <option value="inventory">Admin Stok (POS & Kelola Inventori)</option>
                <option value="full">Akses Penuh (Semua Fitur Dashboard)</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F1916] hover:bg-[#332924] text-white text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Tambah Karyawan
            </button>
          </div>

          {empError && <p className="text-xs text-red-600">{empError}</p>}
        </form>

        <div className="divide-y divide-[#F0E8DF] border border-[#E8DFD5] rounded-xl overflow-hidden">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:bg-[#FAF7F2]/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-[#1F1916]">{emp.name}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#F3ECE4] text-[#5C4E45]">
                    {emp.jobTitle}
                  </span>
                </div>
                <div className="text-xs text-[#6B5E55] mt-0.5 font-mono">
                  @{emp.username} · {ACCESS_LABELS[emp.accessLevel]}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={() => onImpersonateEmployee(emp)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FAF7F2] text-[#C26D3A] border border-[#E8DFD5] hover:bg-[#F3ECE4] transition-colors"
                  title="Masuk langsung ke akun ini sebagai pratinjau Owner"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Akses Langsung
                </button>
                <button
                  type="button"
                  onClick={() => onToggleEmployeeActive(emp.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    emp.active
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-stone-100 text-stone-600 border-stone-200'
                  }`}
                >
                  {emp.active ? 'Akses Aktif' : 'Nonaktif'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteEmployee(emp.id)}
                  className="p-1.5 rounded-lg text-[#6B5E55] hover:text-red-600 hover:bg-red-50"
                  title="Hapus akun karyawan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
