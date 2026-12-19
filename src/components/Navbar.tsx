import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Bell,
  Sun,
  Moon,
  Award,
  LogOut,
  ShieldAlert,
  Heart,
  MessageSquare,
  Share2,
  Search
} from 'lucide-react';
import { User, AppNotification } from '../types';
import { DatabaseService } from '../services/dbMock';
import { formatFacebookTime, formatFacebookFullTime } from '../utils/timeAgo';

interface Props {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
  onLogout?: () => void;
  onGlobalSearch?: (query: string) => void;
}

export const Navbar: React.FC<Props> = ({
  user,
  setActiveTab,
  isDark,
  setIsDark,
  onLogout,
  onGlobalSearch,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    DatabaseService.getNotifications(user.id)
  );
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [topSearch, setTopSearch] = useState('');

  // Lắng nghe cập nhật thông báo realtime khi có like, comment, share, fact-check
  useEffect(() => {
    const refresh = () => {
      setNotifications(DatabaseService.getNotifications(user.id));
    };
    refresh();
    window.addEventListener('trustnet_notification_event', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('trustnet_notification_event', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [user.id]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = DatabaseService.markAllNotificationsAsRead(user.id);
    setNotifications(updated);
  };

  const handleNotificationClick = (notif: AppNotification) => {
    DatabaseService.markNotificationAsRead(notif.id);
    setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
    setShowNotifications(false);
    if (notif.targetTab) {
      setActiveTab(notif.targetTab);
    } else {
      setActiveTab('feed');
    }
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onGlobalSearch) {
      onGlobalSearch(topSearch.trim());
    } else {
      setActiveTab('search');
    }
  };

  const filteredNotifications = notifFilter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications;

  const roleLabel =
    user.role === 'admin'
      ? 'QUẢN TRỊ VIÊN'
      : user.role === 'moderator'
      ? 'KIỂM DUYỆT'
      : 'HỌC SINH';

  return (
    <header className="tn-navbar sticky top-0 z-30 w-full h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-800 transition-colors">
      <div className="h-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3 sm:gap-4">

        {/* Left: Mobile Logo + Clean Global Search Bar */}
        <div className="flex items-center gap-3 flex-1 min-w-0 max-w-md">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="md:hidden flex items-center gap-2 shrink-0 min-h-[44px] cursor-pointer rounded-xl"
            aria-label="Về trang chủ TrustNet"
          >
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 border-2 border-slate-900 shadow-hard-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-black text-base tracking-tight text-slate-900 dark:text-white hidden xs:inline">
              TrustNet
            </span>
          </button>

          <form onSubmit={handleTopSearchSubmit} className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder="Tìm tin tức, nguồn kiểm chứng, bài học..."
              aria-label="Tìm kiếm thông tin trên TrustNet"
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-blue-600 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 font-medium transition-all"
            />
          </form>
        </div>

        {/* Right Utility Cluster */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">

          {/* Admin Quick Shortcut */}
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="hidden lg:inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] hover:-translate-y-0.5 transition-all cursor-pointer"
              title="Mở Bảng Quản Trị & Kiểm Duyệt"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Quản Trị</span>
            </button>
          )}

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label={`Thông báo hệ thống${unreadCount > 0 ? `, ${unreadCount} chưa đọc` : ''}`}
              aria-expanded={showNotifications}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-100/80 dark:bg-slate-900 hover:bg-mint-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 motion-btn cursor-pointer"
              title="Thông báo hệ thống"
            >
              <Bell className={`w-4 h-4 ${unreadCount > 0 ? 'motion-bell-ring text-blue-600 dark:text-cyan-400' : ''}`} />
              {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-[10px] font-black text-white flex items-center justify-center border border-white dark:border-slate-950 animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : (
                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-blue-600 rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-slate-700 shadow-hard p-4 z-50 motion-modal-panel">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-white">Thông báo</span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                        {unreadCount} mới
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-blue-700 dark:text-cyan-400 hover:underline font-bold cursor-pointer py-1"
                    >
                      Đánh dấu tất cả đã đọc
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setNotifFilter('all')}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-black transition-all border cursor-pointer ${
                      notifFilter === 'all'
                        ? 'bg-blue-600 text-white border-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:bg-mint-100'
                    }`}
                  >
                    Tất cả ({notifications.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifFilter('unread')}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-black transition-all border cursor-pointer ${
                      notifFilter === 'unread'
                        ? 'bg-blue-600 text-white border-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:bg-mint-100'
                    }`}
                  >
                    Chưa đọc ({unreadCount})
                  </button>
                </div>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-8 text-center space-y-2">
                      <Bell className="w-7 h-7 text-slate-400 mx-auto" />
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                        {notifFilter === 'unread' ? 'Bạn đã đọc hết mọi thông báo!' : 'Chưa có thông báo nào.'}
                      </p>
                    </div>
                  ) : (
                    filteredNotifications.map((n) => (
                      <div
                        key={n.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleNotificationClick(n)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleNotificationClick(n);
                          }
                        }}
                        className={`p-3 rounded-2xl text-xs transition-colors cursor-pointer flex items-start gap-3 border ${
                          n.read
                            ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:bg-mint-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                            : 'bg-blue-50 dark:bg-indigo-950/40 border-blue-300 dark:border-indigo-500/40 hover:bg-blue-100 dark:hover:bg-indigo-950/60 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <div className="relative shrink-0 mt-0.5">
                          <img
                            src={n.actor?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                            alt={n.actor?.name || 'User'}
                            className="w-9 h-9 rounded-xl object-cover border border-slate-300 dark:border-slate-700"
                          />
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] border border-white ${
                            n.type === 'like' ? 'bg-rose-500 text-white' :
                            n.type === 'comment' ? 'bg-blue-600 text-white' :
                            n.type === 'share' ? 'bg-cyan-500 text-slate-950' :
                            n.type === 'fact_check' ? 'bg-emerald-500 text-white' :
                            n.type === 'reward' ? 'bg-yellow-400 text-slate-950' :
                            'bg-slate-700 text-white'
                          }`}>
                            {n.type === 'like' && <Heart className="w-2.5 h-2.5 fill-current" />}
                            {n.type === 'comment' && <MessageSquare className="w-2.5 h-2.5 fill-current" />}
                            {n.type === 'share' && <Share2 className="w-2.5 h-2.5" />}
                            {n.type === 'fact_check' && <Sparkles className="w-2.5 h-2.5" />}
                            {n.type === 'reward' && <Award className="w-2.5 h-2.5" />}
                            {n.type === 'system' && <ShieldCheck className="w-2.5 h-2.5" />}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-bold flex items-start justify-between gap-1 leading-snug">
                            <span className={n.read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}>
                              {n.title}
                            </span>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />}
                          </div>
                          {n.content && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                              {n.content}
                            </p>
                          )}
                          <span
                            title={formatFacebookFullTime(n.createdAt)}
                            className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 block font-medium"
                          >
                            {formatFacebookTime(n.createdAt)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Clean XP Pill */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-1.5 rounded-2xl bg-yellow-300/90 hover:bg-yellow-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] text-xs font-black cursor-pointer motion-btn"
            aria-label={`Hồ sơ cá nhân, ${user.points} điểm XP`}
          >
            <Award className="w-4 h-4 text-orange-600" />
            <span>XP: <strong className="font-mono">{user.points}</strong></span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setIsDark(!isDark)}
            aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-900 hover:bg-mint-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 motion-btn cursor-pointer group"
          >
            {isDark ? <Sun className="w-4 h-4 text-yellow-400 transition-transform duration-300 group-hover:rotate-45" /> : <Moon className="w-4 h-4 text-blue-600 transition-transform duration-300 group-hover:-rotate-12" />}
          </button>

          {/* Primary Accent CTA: AI Kiểm chứng */}
          <button
            type="button"
            onClick={() => setActiveTab('factcheck')}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] motion-btn btn-shine cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kiểm chứng AI</span>
          </button>

          {/* User Name + Role + Avatar Chip (Desktop) */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="cursor-pointer flex items-center gap-2.5 min-h-[44px] pl-2 pr-1.5 py-1 rounded-2xl hover:bg-slate-100/80 dark:hover:bg-slate-900 transition-all text-right"
            title={`Xem hồ sơ của ${user.name}`}
            aria-label={`Hồ sơ của ${user.name}`}
          >
            <div className="hidden lg:block leading-tight">
              <span className="block text-xs font-black text-slate-900 dark:text-white max-w-[130px] truncate">
                {user.name}
              </span>
              <span className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                {roleLabel}
              </span>
            </div>
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover border-2 border-slate-900"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white dark:border-slate-950 rounded-full" />
            </div>
          </button>

          {/* Mobile Quick Logout */}
          {onLogout && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bạn có chắc chắn muốn đăng xuất tài khoản?')) {
                  onLogout();
                }
              }}
              aria-label="Đăng xuất khỏi TrustNet"
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl text-slate-700 dark:text-slate-300 hover:text-rose-600 bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
              title="Đăng xuất khỏi TrustNet"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
