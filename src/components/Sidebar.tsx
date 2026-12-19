import React from 'react';
import {
  Home,
  Search,
  Bot,
  GraduationCap,
  Gamepad2,
  UserCircle2,
  ShieldAlert,
  School,
  HeartHandshake,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { User } from '../types';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdminMode?: boolean;
  user?: User;
  onLogout?: () => void;
}

export const Sidebar: React.FC<Props> = ({ activeTab, setActiveTab, user, onLogout }) => {
  const navItems = [
    { id: 'feed', label: 'Bảng tin', icon: Home },
    { id: 'factcheck', label: 'AI Kiểm chứng', icon: Bot, badge: 'AI' },
    { id: 'search', label: 'Tra cứu nguồn', icon: Search },
    { id: 'academy', label: 'Học an toàn số', icon: GraduationCap },
    { id: 'scenarios', label: 'Tình huống mô phỏng', icon: Gamepad2, badge: 'Hot' },
    { id: 'support', label: 'Tư vấn tâm lý', icon: HeartHandshake },
    { id: 'school', label: 'Giới thiệu trường', icon: School },
    { id: 'profile', label: 'Hồ sơ cá nhân', icon: UserCircle2 },
  ];

  const roleLabel =
    user?.role === 'admin'
      ? 'QUẢN TRỊ VIÊN'
      : user?.role === 'moderator'
      ? 'KIỂM DUYỆT'
      : 'HỌC SINH';

  return (
    <aside className="tn-sidebar hidden md:flex flex-col w-64 lg:w-[264px] shrink-0 sticky top-0 h-screen bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-r border-slate-200/90 dark:border-slate-800 z-30">
      {/* Top Brand Logo Header (matches Top Navbar height h-16) */}
      <div className="h-16 px-5 border-b border-slate-200/80 dark:border-slate-800 flex items-center shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className="flex items-center gap-3 text-left cursor-pointer group focus-visible:outline-none rounded-xl"
          aria-label="Về trang chủ TrustNet"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] group-hover:scale-105 transition-transform duration-200">
            <ShieldCheck className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-yellow-400 border border-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black tracking-tight text-slate-900 dark:text-white uppercase">
                TRUSTNET AI
              </span>
            </div>
            <span className="block text-[10px] font-bold tracking-wider uppercase text-slate-600 dark:text-slate-400">
              THPT PLATFORM
            </span>
          </div>
        </button>
      </div>

      {/* Navigation List */}
      <nav
        className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5"
        aria-label="Điều hướng chính"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-bold text-sm motion-btn group cursor-pointer border ${
                isActive
                  ? 'bg-blue-600 dark:bg-gradient-to-r dark:from-orange-500 dark:to-amber-500 text-white border-slate-900 dark:border-orange-300/60 shadow-[3px_3px_0_0_#0f172a] dark:shadow-[0_0_22px_rgba(249,115,22,0.48)]'
                  : 'text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white bg-transparent hover:bg-mint-100/80 dark:hover:bg-white/[0.06] border-transparent dark:hover:border-white/15 hover:translate-x-0.5'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-cyan-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : item.badge === 'Hot'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'bg-blue-100 text-blue-700 dark:bg-cyan-500/20 dark:text-cyan-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Admin Dashboard Nav Item */}
        {user?.role === 'admin' && (
          <div className="pt-2 mt-2 border-t border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              aria-current={activeTab === 'admin' ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-bold text-sm transition-all duration-200 ease-in-out group cursor-pointer border ${
                activeTab === 'admin'
                  ? 'bg-rose-600 text-white border-slate-900 shadow-[3px_3px_0_0_#0f172a]'
                  : 'text-rose-800 dark:text-rose-300 hover:text-rose-950 dark:hover:text-white bg-rose-50/70 dark:bg-rose-950/20 hover:bg-rose-100 dark:hover:bg-rose-950/40 border-rose-200/80 dark:border-rose-900/40'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ShieldAlert
                  className={`w-[18px] h-[18px] shrink-0 ${
                    activeTab === 'admin' ? 'text-white' : 'text-rose-600 dark:text-rose-400'
                  }`}
                />
                <span className="truncate">Admin &amp; Kiểm duyệt</span>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase ${
                  activeTab === 'admin'
                    ? 'bg-white/20 text-white'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                }`}
              >
                Admin
              </span>
            </button>
          </div>
        )}
      </nav>

      {/* Bottom User Card + Footer Policy Note (clean workspace footer like reference) */}
      <div className="p-3.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5 shrink-0">
        {user && (
          <div className="p-2.5 rounded-2xl bg-mint-50/80 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2.5 min-w-0 text-left flex-1 rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
              aria-label={`Mở hồ sơ của ${user.name}`}
            >
              <div className="relative shrink-0">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-xl object-cover border border-slate-900/20 dark:border-slate-700"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-black text-slate-900 dark:text-white block truncate">
                  {user.name}
                </span>
                <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded-md bg-blue-100 dark:bg-indigo-950/70 text-blue-800 dark:text-cyan-300 text-[9px] font-black uppercase tracking-wider">
                  {roleLabel}
                </span>
              </div>
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Bạn có chắc chắn muốn đăng xuất tài khoản?')) {
                    onLogout();
                  }
                }}
                aria-label="Đăng xuất khỏi TrustNet"
                title="Đăng xuất"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <p className="text-[11px] text-center text-slate-600 dark:text-slate-400 font-medium leading-snug px-1">
          An toàn số học đường • TrustNet AI
        </p>
      </div>
    </aside>
  );
};
