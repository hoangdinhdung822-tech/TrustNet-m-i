import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Bell, 
  Sun, 
  Moon, 
  Award, 
  CheckCircle, 
  LogOut, 
  ShieldAlert,
  Heart,
  MessageSquare,
  Share2,
  Check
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
}

export const Navbar: React.FC<Props> = ({
  user,
  setActiveTab,
  isDark,
  setIsDark,
  isAdminMode,
  setIsAdminMode,
  onLogout,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>(() => 
    DatabaseService.getNotifications(user.id)
  );
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');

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

  const filteredNotifications = notifFilter === 'unread' 
    ? notifications.filter(n => !n.read) 
    : notifications;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-950/90 backdrop-blur-xl border-b-2 border-slate-900 dark:border-slate-800 shadow-[0_2px_0_0_#0f172a] dark:shadow-none transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo & Motto */}
        <div className="flex items-center gap-3 select-none">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="flex items-center gap-3 cursor-pointer group text-left rounded-2xl focus-visible:outline-none min-h-[44px]"
            aria-label="Về trang chủ TrustNet"
          >
            <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 shadow-hard-sm group-hover:scale-105 transition-transform duration-200 ease-in-out border-2 border-slate-900">
              <ShieldCheck className="w-5 h-5 text-white" />
              <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-yellow-400 border border-slate-900"></span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  TrustNet
                </span>
                <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-blue-600 text-white border-2 border-slate-900 shadow-hard-sm">
                  AI
                </span>
              </div>
              <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Đừng chỉ tin. Hãy kiểm chứng!</span>
              </div>
            </div>
          </button>

          <span className="hidden md:inline text-slate-400 dark:text-slate-600 self-end pb-1">•</span>
          <button
            type="button"
            onClick={() => setActiveTab('school')}
            className="hidden md:inline-flex items-center self-end pb-1 text-xs text-blue-700 dark:text-cyan-400 hover:text-orange-600 dark:hover:text-orange-400 font-bold hover:underline transition-colors cursor-pointer"
            title="Xem giới thiệu Trường THPT"
          >
            Giới thiệu trường
          </button>
        </div>

        {/* Speech bubble mascot — desktop only */}
        <div className="hidden xl:flex items-center">
          <div className="relative bg-yellow-300 border-2 border-slate-900 rounded-2xl px-3 py-1.5 shadow-hard-sm text-[11px] font-bold text-slate-900 max-w-[240px] text-center">
            Đừng để lừa đảo làm bạn lo lắng — TrustNet đây! 🤖🛡️
            <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[7px] border-t-transparent border-b-[7px] border-b-transparent border-r-[10px] border-r-slate-900"></span>
            <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[9px] border-r-yellow-300"></span>
          </div>
        </div>

        {/* Right Action Icons & User Stats */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Admin Indicator */}
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full text-xs font-black bg-rose-600 hover:bg-rose-700 text-white border-2 border-slate-900 shadow-hard-sm hover:-translate-y-0.5 transition-all duration-200 ease-in-out neo-btn cursor-pointer"
              title="Mở Bảng Quản Trị & Kiểm Duyệt"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Quản Trị</span>
            </button>
          )}

          {/* XP & Level Badge */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="cursor-pointer flex items-center gap-2 min-h-[44px] px-3 py-1.5 rounded-2xl bg-yellow-300 hover:bg-yellow-200 border-2 border-slate-900 shadow-hard-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 ease-in-out group text-left"
            aria-label={`Hồ sơ cá nhân, ${user.points} điểm XP`}
          >
            <div className="w-6 h-6 rounded-lg bg-orange-600 flex items-center justify-center shrink-0">
              <Award className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-wider leading-tight">
                {user.rankTitle}
              </span>
              <span className="text-xs font-black text-slate-900 font-mono flex items-center gap-1 leading-tight">
                {user.points} <span className="text-[10px] text-slate-700">XP</span>
              </span>
            </div>
            <span className="sm:hidden text-xs font-black text-slate-900 font-mono">
              {user.points}
            </span>
          </button>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={() => setIsDark(!isDark)}
            aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-2xl text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-slate-700 shadow-hard-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 ease-in-out cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label={`Thông báo hệ thống${unreadCount > 0 ? `, ${unreadCount} chưa đọc` : ''}`}
              aria-expanded={showNotifications}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-2xl text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-slate-700 shadow-hard-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 ease-in-out cursor-pointer"
              title="Thông báo hệ thống"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-[10px] font-black text-white flex items-center justify-center border border-slate-900">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : (
                <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-slate-700 shadow-hard p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                
                {/* Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-slate-900 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      Thông báo
                    </span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white border border-slate-900 text-[10px] font-black">
                        {unreadCount} mới
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-blue-700 dark:text-cyan-400 hover:text-orange-600 font-bold cursor-pointer hover:underline py-1"
                    >
                      Đánh dấu tất cả đã đọc
                    </button>
                  )}
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setNotifFilter('all')}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-black transition-all border-2 border-slate-900 shadow-hard-sm cursor-pointer ${
                      notifFilter === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-mint-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    Tất cả ({notifications.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifFilter('unread')}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-black transition-all border-2 border-slate-900 shadow-hard-sm cursor-pointer ${
                      notifFilter === 'unread'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-mint-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    Chưa đọc ({unreadCount})
                  </button>
                </div>

                {/* Notifications list */}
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
                        className={`p-3 rounded-2xl text-xs transition-colors cursor-pointer flex items-start gap-3 border-2 ${
                          n.read 
                            ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:bg-mint-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300' 
                            : 'bg-blue-50 dark:bg-indigo-950/40 border-blue-400 dark:border-indigo-500/40 hover:bg-blue-100 dark:hover:bg-indigo-950/60 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {/* Actor Avatar with Icon Overlay */}
                        <div className="relative shrink-0 mt-0.5">
                          <img
                            src={n.actor?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                            alt={n.actor?.name || 'User'}
                            className="w-9 h-9 rounded-xl object-cover ring-2 ring-slate-900"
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

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="font-bold flex items-start justify-between gap-1 leading-snug">
                            <span className={n.read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}>
                              {n.title}
                            </span>
                            {!n.read && (
                              <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />
                            )}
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

          {/* User Profile Avatar */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="cursor-pointer relative min-w-[44px] min-h-[44px] flex items-center justify-center p-1 rounded-full border-2 border-slate-900 bg-white dark:bg-slate-900 shadow-hard-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 ease-in-out"
            title={`Xem hồ sơ của ${user.name}`}
            aria-label={`Hồ sơ của ${user.name}`}
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-900 rounded-full" />
          </button>

          {/* Quick Logout Button */}
          {onLogout && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bạn có chắc chắn muốn đăng xuất tài khoản?')) {
                  onLogout();
                }
              }}
              aria-label="Đăng xuất khỏi TrustNet"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-2xl text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-slate-700 shadow-hard-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 ease-in-out cursor-pointer"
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
