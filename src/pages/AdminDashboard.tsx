import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShieldAlert,
  Users,
  FileText,
  Bot,
  Flag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Key,
  Download,
  RefreshCw,
  BarChart3,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Shield,
  Search,
  Award,
  Sparkles,
  UserPlus,
  GraduationCap,
  Calendar,
  Flame,
  Clock
} from 'lucide-react';
import { DatabaseService } from '../services/dbMock';
import { Post, ReportItem, User } from '../types';
import { AiStatusBadge } from '../components/AiStatusBadge';
import { formatFacebookTime, formatFacebookFullTime } from '../utils/timeAgo';

export const AdminDashboard: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>(() => DatabaseService.getPosts());
  const [reports, setReports] = useState<ReportItem[]>(() => DatabaseService.getReports());
  const [accounts, setAccounts] = useState<User[]>(() => DatabaseService.getAllAccounts());
  const [activeTab, setActiveTab] = useState<'moderation' | 'reports' | 'users' | 'stats'>('moderation');

  // Bộ lọc cho danh sách bài viết
  const [postFilter, setPostFilter] = useState<'all' | 'flagged' | 'verified'>('all');
  const [postSearch, setPostSearch] = useState('');

  // Quản lý và đồng bộ tài khoản người dùng
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'user' | 'moderator' | 'admin'>('all');
  const [isSyncingAccounts, setIsSyncingAccounts] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>(() =>
    new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  // Thông báo hành động
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Đồng bộ tài khoản từ bộ nhớ và server file
  const refreshAccountsFromStorage = useCallback(() => {
    setAccounts(DatabaseService.getAllAccounts());
  }, []);

  const handleSyncAccountsNow = useCallback(async (silent: boolean = false) => {
    if (!silent) setIsSyncingAccounts(true);
    try {
      const synced = await DatabaseService.syncAccountsWithServer();
      setAccounts(synced);
      setLastSyncedTime(
        new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      if (!silent) {
        const displayCount = DatabaseService.getDisplayTotalUsers(synced);
        showNotice(`Đã đồng bộ thành công — Tổng cộng ${displayCount} người dùng web!`);
      }
    } catch {
      if (!silent) showNotice('Đã làm mới danh sách tài khoản.');
    } finally {
      if (!silent) setIsSyncingAccounts(false);
    }
  }, []);

  // Lắng nghe sự kiện đăng ký & tự động đồng bộ liên tục mỗi 5 giây từ mọi thiết bị khác
  useEffect(() => {
    handleSyncAccountsNow(true);

    const handleUpdate = () => {
      refreshAccountsFromStorage();
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        handleSyncAccountsNow(true);
      }
    };

    const pollInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        handleSyncAccountsNow(true);
      }
    }, 5000);

    window.addEventListener('trustnet_accounts_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('trustnet_accounts_channel');
      bc.onmessage = () => {
        refreshAccountsFromStorage();
      };
    } catch { }

    return () => {
      window.clearInterval(pollInterval);
      window.removeEventListener('trustnet_accounts_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (bc) bc.close();
    };
  }, [handleSyncAccountsNow, refreshAccountsFromStorage]);

  // KPI Calculations dựa trên số liệu thực tế (khởi điểm 124 người dùng + mọi tài khoản đăng ký mới từ mọi thiết bị)
  const totalWebUsers = DatabaseService.getDisplayTotalUsers(accounts);
  const totalPostsCount = posts.length;
  const flaggedPostsCount = posts.filter(p => p.verificationStatus === 'suspicious' || p.verificationStatus === 'debunked').length;
  const pendingReportsCount = reports.filter(r => r.status === 'pending').length;

  // Thống kê tăng trưởng người dùng & mức độ thu hút
  const attractionStats = useMemo(() => {
    void accounts;
    return DatabaseService.getUserAttractionStats();
  }, [accounts]);

  // 1. Duyệt bài viết an toàn
  const handleApprovePost = (postId: string) => {
    const updated = DatabaseService.moderatePost(
      postId,
      'verified',
      95,
      'Đã được Quản trị viên TrustNet thẩm định và xác nhận nội dung an toàn.'
    );
    setPosts(updated);
    showNotice('Đã duyệt và dán nhãn AN TOÀN cho bài viết!');
  };

  // 2. Gỡ bỏ & dán nhãn Tin giả / Lừa đảo
  const handleMarkFakeNews = (postId: string) => {
    const updated = DatabaseService.moderatePost(
      postId,
      'debunked',
      10,
      'Cảnh báo từ Quản trị viên: Bài viết đã bị gỡ bỏ nhãn an toàn do chứa thông tin sai sự thật hoặc dấu hiệu lừa đảo.'
    );
    setPosts(updated);
    showNotice('Đã gắn nhãn CẢNH BÁO TIN GIẢ / LỪA ĐẢO cho bài viết!');
  };

  // 3. XÓA VĨNH VIỄN BÀI VIẾT KHỎI NỀN TẢNG
  const handleDeletePost = (postId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa vĩnh viễn bài đăng này khỏi hệ thống TrustNet?')) {
      const updated = DatabaseService.deletePost(postId);
      setPosts(updated);
      showNotice('Đã xóa vĩnh viễn bài đăng khỏi hệ thống thành công!');
    }
  };

  // 4. Xử lý báo cáo từ người dùng
  const handleResolveReport = (reportId: string) => {
    const updated = DatabaseService.updateReportStatus(reportId, 'resolved');
    setReports(updated);
    showNotice('Đã cập nhật trạng thái: ĐÃ XỬ LÝ báo cáo.');
  };

  // 5. Gỡ bài đăng trực tiếp từ báo cáo
  const handleDeleteFromReport = (postId: string, reportId: string) => {
    if (window.confirm('Xóa bài đăng bị báo cáo và hoàn tất xử lý vi phạm?')) {
      const updatedPosts = DatabaseService.deletePost(postId);
      const updatedReports = DatabaseService.updateReportStatus(reportId, 'resolved');
      setPosts(updatedPosts);
      setReports(updatedReports);
      showNotice('Đã xóa bài viết vi phạm và đóng báo cáo thành công!');
    }
  };

  // 6. Xóa tài khoản người dùng vi phạm
  const handleDeleteUser = (userId: string) => {
    const target = accounts.find(a => a.id === userId);
    if (!target) return;
    if (target.role === 'admin') {
      alert('Không thể xóa tài khoản Quản trị viên chính!');
      return;
    }
    if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản người dùng @${target.username} (${target.name})?`)) {
      const res = DatabaseService.deleteUserAccount(userId);
      if (res.success) {
        setAccounts(res.accounts);
        showNotice(`Đã xóa tài khoản @${target.username} khỏi hệ thống.`);
      } else {
        alert(res.error || 'Có lỗi xảy ra');
      }
    }
  };

  // 7. Bật / Tắt hiển thị mật khẩu tài khoản
  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  // 8. Đổi vai trò tài khoản (Admin <-> Moderator <-> User)
  const handleChangeRole = (userId: string, currentRole: string) => {
    const nextRole = currentRole === 'admin' ? 'user' : (currentRole === 'moderator' ? 'admin' : 'moderator');
    const roleName = nextRole === 'admin' ? 'Quản Trị Viên (Admin)' : (nextRole === 'moderator' ? 'Kiểm Duyệt Viên' : 'Học sinh / Thành viên');
    if (window.confirm(`Bạn muốn chuyển vai trò của tài khoản này thành "${roleName}"?`)) {
      const res = DatabaseService.updateUserRole(userId, nextRole as any);
      if (res.success) {
        setAccounts(res.accounts);
        showNotice(`Đã cập nhật vai trò thành công: ${roleName}`);
      } else {
        alert(res.error || 'Có lỗi xảy ra');
      }
    }
  };

  // 9. Đặt lại mật khẩu tài khoản
  const handleResetPassword = (userId: string, username: string) => {
    const newPass = window.prompt(`Nhập mật khẩu mới cho tài khoản @${username}:`, '123456');
    if (newPass === null) return;
    if (newPass.trim().length < 3) {
      alert('Mật khẩu phải từ 3 ký tự trở lên!');
      return;
    }
    const res = DatabaseService.resetUserPassword(userId, newPass.trim());
    if (res.success) {
      setAccounts(res.accounts);
      showNotice(`Đã đặt lại mật khẩu cho @${username} thành công!`);
    } else {
      alert(res.error || 'Có lỗi xảy ra');
    }
  };

  // 10. Xuất file sao lưu danh sách người dùng (JSON Backup)
  const handleExportAccounts = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(accounts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `trustnet_accounts_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showNotice(`Đã xuất file sao lưu ${accounts.length} tài khoản thành công!`);
  };

  // Lọc bài viết
  const filteredPosts = posts.filter(p => {
    const matchSearch = postSearch.trim() === '' ||
      p.content.toLowerCase().includes(postSearch.toLowerCase()) ||
      p.author.name.toLowerCase().includes(postSearch.toLowerCase()) ||
      p.author.username.toLowerCase().includes(postSearch.toLowerCase());

    if (!matchSearch) return false;

    if (postFilter === 'flagged') return p.verificationStatus === 'suspicious' || p.verificationStatus === 'debunked';
    if (postFilter === 'verified') return p.verificationStatus === 'verified';
    return true;
  });

  // Lọc người dùng với đa tầng tiêu chí
  const filteredAccounts = accounts.filter(a => {
    const matchSearch = userSearch.trim() === '' ||
      a.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      a.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      a.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      (a.school && a.school.toLowerCase().includes(userSearch.toLowerCase())) ||
      (a.className && a.className.toLowerCase().includes(userSearch.toLowerCase()));

    if (!matchSearch) return false;

    if (userRoleFilter === 'admin') return a.role === 'admin';
    if (userRoleFilter === 'moderator') return a.role === 'moderator';
    if (userRoleFilter === 'user') return a.role === 'user' || !a.role;
    return true;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">

      {/* Action Toast Notice */}
      {actionNotice && (
        <div className="fixed top-20 right-4 z-50 p-4 rounded-2xl bg-slate-900 border-2 border-slate-900 text-white text-xs md:text-sm font-black shadow-[4px_4px_0_0_#0f172a] flex items-center gap-2 animate-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Admin Header */}
      <section className="bg-white dark:bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] rounded-3xl p-6 relative overflow-hidden text-slate-900 dark:text-slate-100">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-rose-200/40 via-yellow-100/30 to-transparent dark:from-rose-500/15 dark:via-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] text-rose-900 dark:text-rose-400 text-xs font-black uppercase tracking-wider mb-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Admin & Moderation Command Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
              Bảng Quản Trị & Kiểm Duyệt Nội Dung
            </h1>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1 font-medium">
              Quyền hạn Quản trị viên: Toàn quyền rà soát, dán nhãn, gỡ bỏ và xóa vĩnh viễn bài đăng tin giả, lừa đảo; nắm bắt số lượng người dùng web.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 text-xs shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 border border-slate-900 animate-pulse" />
              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-black">Quyền hạn Quản trị: HOẠT ĐỘNG</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-bold">
              Đồng bộ thời gian thực đa thiết bị • {lastSyncedTime}
            </span>
          </div>
        </div>

        {/* 5 KPI Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 relative z-10">

          <div
            onClick={() => setActiveTab('users')}
            className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] hover:-translate-y-0.5 cursor-pointer transition-all"
          >
            <span className="text-xl md:text-2xl font-black text-blue-700 dark:text-indigo-400 font-mono">{totalWebUsers}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 mt-1 font-bold">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Người dùng web</span>
            </div>
          </div>

          <div
            onClick={() => setActiveTab('moderation')}
            className="p-3.5 rounded-2xl bg-cyan-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] hover:-translate-y-0.5 cursor-pointer transition-all"
          >
            <span className="text-xl md:text-2xl font-black text-cyan-700 dark:text-cyan-400 font-mono">{totalPostsCount}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 mt-1 font-bold">
              <FileText className="w-3.5 h-3.5 text-cyan-600" />
              <span>Bài đăng hệ thống</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a]">
            <span className="text-xl md:text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono">100%</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 mt-1 font-bold">
              <Bot className="w-3.5 h-3.5 text-emerald-600" />
              <span>AI quét tự động</span>
            </div>
          </div>

          <div
            onClick={() => {
              setActiveTab('moderation');
              setPostFilter('flagged');
            }}
            className="p-3.5 rounded-2xl bg-amber-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] hover:-translate-y-0.5 cursor-pointer transition-all"
          >
            <span className="text-xl md:text-2xl font-black text-amber-700 dark:text-amber-400 font-mono">{flaggedPostsCount}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 mt-1 font-bold">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>Tin giả / Nghi vấn</span>
            </div>
          </div>

          <div
            onClick={() => setActiveTab('reports')}
            className="p-3.5 rounded-2xl bg-rose-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] col-span-2 sm:col-span-1 hover:-translate-y-0.5 cursor-pointer transition-all"
          >
            <span className="text-xl md:text-2xl font-black text-rose-700 dark:text-rose-400 font-mono">{pendingReportsCount}</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 mt-1 font-bold">
              <Flag className="w-3.5 h-3.5 text-rose-600" />
              <span>Báo cáo chờ xử lý</span>
            </div>
          </div>

        </div>

      </section>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b-2 border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('moderation')}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs md:text-sm font-black whitespace-nowrap transition-all duration-200 ease-in-out border-2 border-slate-900 cursor-pointer ${activeTab === 'moderation'
              ? 'bg-rose-600 text-white shadow-[2px_2px_0_0_#0f172a]'
              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-[2px_2px_0_0_#0f172a]'
            }`}
        >
          Hàng Đợi Kiểm Duyệt Bài Viết ({posts.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs md:text-sm font-black whitespace-nowrap transition-all duration-200 ease-in-out border-2 border-slate-900 cursor-pointer ${activeTab === 'reports'
              ? 'bg-rose-600 text-white shadow-[2px_2px_0_0_#0f172a]'
              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-[2px_2px_0_0_#0f172a]'
            }`}
        >
          Báo Cáo Vi Phạm ({reports.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs md:text-sm font-black whitespace-nowrap transition-all duration-200 ease-in-out flex items-center gap-1.5 border-2 border-slate-900 cursor-pointer ${activeTab === 'users'
              ? 'bg-blue-600 text-white shadow-[2px_2px_0_0_#0f172a]'
              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-[2px_2px_0_0_#0f172a]'
            }`}
        >
          <Users className="w-4 h-4" />
          <span>Quản Lý Người Dùng Web ({totalWebUsers})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs md:text-sm font-black whitespace-nowrap transition-all duration-200 ease-in-out flex items-center gap-1.5 border-2 border-slate-900 cursor-pointer ${activeTab === 'stats'
              ? 'bg-blue-600 text-white shadow-[2px_2px_0_0_#0f172a]'
              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-[2px_2px_0_0_#0f172a]'
            }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Thống Kê Thu Hút & An Toàn Số</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: MODERATION QUEUE (Kiểm duyệt, Gỡ bỏ & Xóa bài đăng)*/}
      {/* ======================================================== */}
      {activeTab === 'moderation' && (
        <section className="bg-white dark:bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] rounded-3xl overflow-hidden text-slate-900 dark:text-slate-100 space-y-4 p-5">

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">Kiểm soát bài viết đang lưu hành trên TrustNet</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Admin có quyền xóa vĩnh viễn hoặc dán nhãn cảnh báo tin giả/lừa đảo</p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                  placeholder="Lọc bài viết theo từ khóa..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-900 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none font-bold"
                />
              </div>

              <select
                value={postFilter}
                onChange={(e: any) => setPostFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-900 text-xs text-slate-900 dark:text-slate-300 font-bold focus:outline-none"
              >
                <option value="all">Tất cả ({posts.length})</option>
                <option value="flagged">Tin nghi vấn/Tin giả ({flaggedPostsCount})</option>
                <option value="verified">Đã duyệt an toàn</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a]">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-black uppercase tracking-wider text-[11px] border-b-2 border-slate-900">
                <tr>
                  <th className="py-3.5 px-4">Nội dung bài viết</th>
                  <th className="py-3.5 px-4">Tác giả</th>
                  <th className="py-3.5 px-4">Đánh giá AI</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 text-xs font-bold">
                      Không có bài viết nào phù hợp với bộ lọc tìm kiếm.
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">

                      <td className="py-3.5 px-4 max-w-sm">
                        <p className="font-bold text-slate-900 dark:text-slate-200 line-clamp-2">{post.content}</p>
                        {post.sourceUrl && (
                          <span className="text-[10px] text-blue-600 dark:text-cyan-400 truncate block mt-0.5 font-semibold">
                            🔗 {post.sourceUrl}
                          </span>
                        )}
                        <span
                          title={formatFacebookFullTime(post.createdAt)}
                          className="text-[10px] text-slate-500 block mt-0.5 cursor-pointer hover:underline font-semibold"
                        >
                          {formatFacebookTime(post.createdAt)} • ❤️ {post.likesCount}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <img src={post.author.avatar} alt="" className="w-8 h-8 rounded-full object-cover border-2 border-slate-900" />
                          <div>
                            <span className="font-black text-slate-900 dark:text-white block">{post.author.name}</span>
                            <span className="text-[10px] text-slate-500 font-bold">@{post.author.username}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <AiStatusBadge status={post.verificationStatus} score={post.verificationScore} size="sm" />
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {post.verificationStatus === 'verified' && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-400 border-2 border-slate-900 text-[10px] font-black shadow-[1px_1px_0_0_#0f172a]">
                            ✓ Đã xác thực
                          </span>
                        )}
                        {post.verificationStatus === 'unverified' && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/10 text-amber-900 dark:text-amber-400 border-2 border-slate-900 text-[10px] font-black shadow-[1px_1px_0_0_#0f172a]">
                            Chờ kiểm chứng
                          </span>
                        )}
                        {(post.verificationStatus === 'suspicious' || post.verificationStatus === 'debunked') && (
                          <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-500/10 text-rose-900 dark:text-rose-400 border-2 border-slate-900 text-[10px] font-black shadow-[1px_1px_0_0_#0f172a]">
                            ⚠️ Tin giả / Lừa đảo
                          </span>
                        )}
                      </td>

                      {/* Admin Action Buttons */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right space-x-1.5">

                        {/* Duyệt an toàn */}
                        <button
                          onClick={() => handleApprovePost(post.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-200 dark:bg-emerald-900/60 hover:bg-emerald-300 text-emerald-950 dark:text-emerald-200 border-2 border-slate-900 shadow-[1px_1px_0_0_#0f172a] text-[11px] font-black transition-all cursor-pointer"
                          title="Xác nhận nội dung an toàn"
                        >
                          Duyệt an toàn
                        </button>

                        {/* Gỡ/Gắn nhãn lừa đảo */}
                        <button
                          onClick={() => handleMarkFakeNews(post.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-200 dark:bg-amber-900/60 hover:bg-amber-300 text-amber-950 dark:text-amber-200 border-2 border-slate-900 shadow-[1px_1px_0_0_#0f172a] text-[11px] font-black transition-all cursor-pointer"
                          title="Gắn nhãn cảnh báo tin giả / lừa đảo"
                        >
                          Gắn nhãn lừa đảo
                        </button>

                        {/* XOÁ VĨNH VIỄN */}
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-[11px] border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] transition-all inline-flex items-center gap-1 cursor-pointer"
                          title="Xóa vĩnh viễn bài đăng này khỏi hệ thống"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa bài</span>
                        </button>

                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </section>
      )}

      {/* ======================================================== */}
      {/* TAB 2: REPORTS QUEUE (Xử lý báo cáo vi phạm từ người dùng)*/}
      {/* ======================================================== */}
      {activeTab === 'reports' && (
        <section className="bg-white dark:bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] rounded-3xl p-6 space-y-4 text-slate-900 dark:text-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900 dark:text-white">Danh sách báo cáo vi phạm từ cộng đồng ({reports.length})</h2>
            <span className="text-xs text-rose-600 dark:text-rose-400 font-mono font-black">
              {pendingReportsCount} báo cáo đang chờ xử lý
            </span>
          </div>

          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] space-y-2.5 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-rose-600 dark:text-rose-400 flex items-center gap-1">
                      <Flag className="w-3.5 h-3.5" /> Người gửi báo cáo: {r.reporterName}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span
                      title={formatFacebookFullTime(r.createdAt)}
                      className="text-slate-500 cursor-pointer hover:underline font-semibold"
                    >
                      {formatFacebookTime(r.createdAt)}
                    </span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border-2 border-slate-900 shadow-[1px_1px_0_0_#0f172a] ${r.status === 'resolved'
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                    }`}>
                    {r.status === 'resolved' ? '✓ Đã xử lý xong' : '⚠️ Chờ xử lý'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-900 text-slate-800 dark:text-slate-300 font-medium">
                  <span className="text-blue-700 dark:text-indigo-400 font-black">Tác giả bị tố cáo:</span> {r.postAuthor}
                  <p className="italic text-slate-600 dark:text-slate-400 mt-1">"{r.postSnippet}"</p>
                </div>

                <p className="text-slate-900 dark:text-slate-200 font-semibold">
                  <span className="text-rose-600 font-black">Lý do báo cáo: </span>
                  {r.reason}
                </p>

                {r.status === 'pending' && (
                  <div className="flex justify-end gap-2 pt-2 border-t-2 border-slate-200 dark:border-slate-800">

                    {/* Gỡ bài đăng bị báo cáo ngay lập tức */}
                    <button
                      onClick={() => handleDeleteFromReport(r.postId, r.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Gỡ bài vi phạm & Đóng báo cáo</span>
                    </button>

                    {/* Chỉ xác nhận xử lý mà không xóa */}
                    <button
                      onClick={() => handleResolveReport(r.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-900 dark:text-slate-100 font-black text-xs border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Xác nhận đã xử lý</span>
                    </button>

                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* TAB 3: USER MANAGEMENT (Nắm chính xác số lượng người dùng)*/}
      {/* ======================================================== */}
      {activeTab === 'users' && (
        <section className="bg-white dark:bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] rounded-3xl p-6 space-y-5 text-slate-900 dark:text-slate-100">

          {/* Header & Quick Action Tools */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-4 border-b-2 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600 dark:text-indigo-400" />
                <span>Kiểm soát tài khoản toàn hệ thống ({accounts.length} người dùng)</span>
                {isSyncingAccounts && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 animate-pulse">
                    Đang đồng bộ...
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                Admin nắm toàn quyền kiểm soát, xem thông tin mật khẩu, cấp quyền và quản lý mọi tài khoản đăng ký trên TrustNet.
              </p>
            </div>

            {/* Sync & Backup Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleSyncAccountsNow(false)}
                disabled={isSyncingAccounts}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-200 border-2 border-slate-900 text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-[2px_2px_0_0_#0f172a] disabled:opacity-50"
                title="Đồng bộ danh sách tài khoản từ cơ sở dữ liệu server và các thiết bị"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAccounts ? 'animate-spin' : ''}`} />
                <span>{isSyncingAccounts ? 'Đang đồng bộ...' : 'Đồng bộ tài khoản'}</span>
              </button>

              <button
                onClick={handleExportAccounts}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:hover:bg-emerald-900 dark:text-emerald-200 border-2 border-slate-900 text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-[2px_2px_0_0_#0f172a]"
                title="Xuất file JSON sao lưu toàn bộ tài khoản người dùng"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Sao lưu JSON</span>
              </button>
            </div>
          </div>

          {/* Filter Pills & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setUserRoleFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-black border-2 border-slate-900 transition-all cursor-pointer ${userRoleFilter === 'all'
                    ? 'bg-blue-600 text-white shadow-[2px_2px_0_0_#0f172a]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
              >
                Tất cả ({accounts.length})
              </button>
              <button
                onClick={() => setUserRoleFilter('user')}
                className={`px-3 py-1 rounded-xl text-xs font-black border-2 border-slate-900 transition-all cursor-pointer ${userRoleFilter === 'user'
                    ? 'bg-blue-600 text-white shadow-[2px_2px_0_0_#0f172a]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
              >
                Học sinh / Thành viên ({accounts.filter(a => a.role === 'user' || !a.role).length})
              </button>
              <button
                onClick={() => setUserRoleFilter('moderator')}
                className={`px-3 py-1 rounded-xl text-xs font-black border-2 border-slate-900 transition-all cursor-pointer ${userRoleFilter === 'moderator'
                    ? 'bg-blue-600 text-white shadow-[2px_2px_0_0_#0f172a]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
              >
                Kiểm duyệt viên ({accounts.filter(a => a.role === 'moderator').length})
              </button>
              <button
                onClick={() => setUserRoleFilter('admin')}
                className={`px-3 py-1 rounded-xl text-xs font-black border-2 border-slate-900 transition-all cursor-pointer ${userRoleFilter === 'admin'
                    ? 'bg-rose-500 text-white shadow-[2px_2px_0_0_#0f172a]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
              >
                Quản trị viên ({accounts.filter(a => a.role === 'admin').length})
              </button>
            </div>

            <div className="relative sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Tìm tên, @username, email, trường..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-900 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none font-bold shadow-[2px_2px_0_0_#0f172a]"
              />
            </div>
          </div>

          {/* Accounts Table */}
          <div className="overflow-x-auto rounded-2xl border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a]">
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead className="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-black uppercase tracking-wider text-[11px] border-b-2 border-slate-900">
                <tr>
                  <th className="py-3.5 px-4">Tài khoản & Người dùng</th>
                  <th className="py-3.5 px-4">Đơn vị & Lớp</th>
                  <th className="py-3.5 px-4">Mật khẩu (Admin xem)</th>
                  <th className="py-3.5 px-4">Vai trò</th>
                  <th className="py-3.5 px-4">Cấp bậc / XP</th>
                  <th className="py-3.5 px-4">Ngày tạo</th>
                  <th className="py-3.5 px-4 text-right">Quản trị</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500 font-bold">
                      Không tìm thấy tài khoản nào phù hợp với từ khóa "{userSearch}".
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((acc) => {
                    const isPasswordVisible = !!visiblePasswords[acc.id];
                    const isSystemAdmin = acc.username === 'admin';
                    const isNewUser = acc.id.startsWith('u-') && !['u-dung-01', 'u-genz-01', 'u-admin-01'].includes(acc.id);

                    return (
                      <tr key={acc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">

                        {/* 1. Người dùng */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={acc.avatar}
                              alt=""
                              className="w-9 h-9 rounded-full object-cover border-2 border-slate-900 shadow-[1px_1px_0_0_#0f172a] shrink-0"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80';
                              }}
                            />
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-black text-slate-900 dark:text-white block">{acc.name}</span>
                                {isNewUser && (
                                  <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 border border-slate-900">
                                    Mới đăng ký
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-blue-600 dark:text-indigo-400 font-mono font-bold">@{acc.username}</span>
                            </div>
                          </div>
                        </td>

                        {/* 2. Đơn vị & Email */}
                        <td className="py-3.5 px-4">
                          <span className="text-slate-900 dark:text-slate-200 font-bold block truncate max-w-[180px]">{acc.email}</span>
                          <span className="text-[10px] text-slate-500 font-semibold block truncate max-w-[180px]">
                            {acc.className ? `${acc.className} • ` : ''}{acc.school || 'THPT Số 1 Phan Đình Phùng'}
                          </span>
                        </td>

                        {/* 3. Mật khẩu (Admin quyền xem và cấp lại) */}
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-900 shadow-[1px_1px_0_0_#0f172a]">
                            <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 select-all">
                              {isPasswordVisible ? (acc.password || '123456') : '••••••••'}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(acc.id)}
                              className="p-0.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                              title={isPasswordVisible ? 'Ẩn mật khẩu' : 'Xem mật khẩu tài khoản'}
                            >
                              {isPasswordVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => handleResetPassword(acc.id, acc.username)}
                              className="p-0.5 rounded text-amber-600 hover:text-amber-800 cursor-pointer"
                              title="Đặt lại mật khẩu cho người dùng này"
                            >
                              <Key className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        {/* 4. Vai trò */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {acc.role === 'admin' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-950 border-2 border-slate-900 text-[10px] font-black shadow-[1px_1px_0_0_#0f172a]">
                                <Shield className="w-3 h-3 text-rose-600" />
                                <span>Quản Trị Viên</span>
                              </span>
                            ) : acc.role === 'moderator' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border-2 border-slate-900 text-[10px] font-black shadow-[1px_1px_0_0_#0f172a]">
                                <ShieldCheck className="w-3 h-3 text-amber-600" />
                                <span>Kiểm Duyệt</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-2 border-slate-900 text-[10px] font-bold">
                                <span>Học sinh</span>
                              </span>
                            )}

                            {!isSystemAdmin && (
                              <button
                                onClick={() => handleChangeRole(acc.id, acc.role || 'user')}
                                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer border border-transparent hover:border-slate-900"
                                title="Đổi vai trò tài khoản (Admin / Moderator / User)"
                              >
                                <Sparkles className="w-3 h-3 text-indigo-500" />
                              </button>
                            )}
                          </div>
                        </td>

                        {/* 5. Cấp bậc / XP */}
                        <td className="py-3.5 px-4">
                          <span className="font-black text-amber-700 dark:text-amber-400 font-mono block">{acc.points || 0} XP</span>
                          <span className="text-[10px] text-slate-500 font-semibold">{acc.rankTitle || 'Tân binh khởi đầu'}</span>
                        </td>

                        {/* 6. Ngày tạo */}
                        <td className="py-3.5 px-4">
                          <span className="text-slate-600 dark:text-slate-400 font-semibold font-mono text-[11px]">
                            {acc.createdAt || '2026-08-01'}
                          </span>
                        </td>

                        {/* 7. Quản trị */}
                        <td className="py-3.5 px-4 text-right">
                          {isSystemAdmin ? (
                            <span className="text-[10px] text-slate-500 italic font-bold">Hệ thống bảo vệ</span>
                          ) : (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleDeleteUser(acc.id)}
                                className="px-2.5 py-1 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-950 border-2 border-slate-900 text-[11px] font-black transition-all cursor-pointer inline-flex items-center gap-1 shadow-[1px_1px_0_0_#0f172a]"
                                title="Xóa tài khoản người dùng vi phạm"
                              >
                                <UserX className="w-3.5 h-3.5 text-rose-600" />
                                <span>Xóa</span>
                              </button>
                            </div>
                          )}
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </section>
      )}

      {/* ======================================================== */}
      {/* TAB 4: STATS & USER ATTRACTION ANALYTICS                  */}
      {/* ======================================================== */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          
          {/* Section A: Thống kê Tăng trưởng & Mức độ Thu hút Người dùng */}
          <section className="bg-white dark:bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] rounded-3xl p-6 space-y-6 text-slate-900 dark:text-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-slate-200 dark:border-slate-800">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/60 border-2 border-slate-900 text-indigo-900 dark:text-indigo-300 text-[11px] font-black uppercase tracking-wider mb-2">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Chỉ Số Thu Hút & Tăng Trưởng Người Dùng</span>
                </div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Thống Kê Người Dùng Đăng Ký (Mới & Lâu Năm)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed prose-readable">
                  Tổng hợp toàn bộ tài khoản đã đăng ký trên TrustNet từ lúc khởi tạo đến hiện tại để đánh giá sức hút nền tảng.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleSyncAccountsNow(false)}
                disabled={isSyncingAccounts}
                className="min-h-[44px] self-start sm:self-center px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] inline-flex items-center gap-2 transition-all duration-200 ease-in-out cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncingAccounts ? 'animate-spin' : ''}`} />
                <span>{isSyncingAccounts ? 'Đang cập nhật...' : 'Cập nhật số liệu mới nhất'}</span>
              </button>
            </div>

            {/* 4 Attraction KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Tổng người đăng ký</span>
                  <Users className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                </div>
                <div className="text-2xl md:text-3xl font-black font-mono text-blue-700 dark:text-cyan-300">
                  {attractionStats.totalUsers}
                </div>
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  +{attractionStats.growthRatePercent}% tăng trưởng tích lũy
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Tài khoản mới (7 ngày)</span>
                  <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="text-2xl md:text-3xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                  {attractionStats.newUsersLast7Days}
                </div>
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Hôm nay: {attractionStats.todaySignupsCount} đăng ký mới
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Thành viên kỳ cựu</span>
                  <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="text-2xl md:text-3xl font-black font-mono text-amber-700 dark:text-amber-400">
                  {attractionStats.veteranUsers}
                </div>
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Tạo từ giai đoạn đầu (&gt;30 ngày)
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Tỷ lệ tương tác thực</span>
                  <Flame className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="text-2xl md:text-3xl font-black font-mono text-purple-700 dark:text-purple-400">
                  {attractionStats.engagementRate}%
                </div>
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {attractionStats.activeUsersCount}/{attractionStats.totalUsers} tài khoản hoạt động
                </p>
              </div>
            </div>

            {/* Growth Timeline + Schools Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly/Monthly Growth Timeline */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                  <span>Đà tăng trưởng người dùng theo mốc</span>
                </h3>
                <div className="space-y-3">
                  {attractionStats.weeklyGrowthTimeline.map((item) => (
                    <div key={item.period} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-800 dark:text-slate-200">{item.period}</span>
                        <span className="font-mono font-black text-blue-700 dark:text-cyan-400">
                          {item.count} tài khoản ({item.label})
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300"
                          style={{ width: `${item.growthPercent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Schools Breakdown */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Phân bổ theo trường học & đơn vị ({attractionStats.schoolsBreakdown.length})</span>
                </h3>
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {attractionStats.schoolsBreakdown.map((school) => (
                    <div key={school.name} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-slate-800 dark:text-slate-200 truncate">{school.name}</span>
                        <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 shrink-0">
                          {school.count} ({school.percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${Math.max(8, school.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Signups vs Veteran Accounts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-slate-950/70 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-emerald-600" />
                    <span>Tài khoản mới đăng ký gần đây ({attractionStats.recentSignups.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('users')}
                    className="text-xs font-black text-blue-700 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    Quản lý chi tiết →
                  </button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {attractionStats.recentSignups.map((acc) => (
                    <div key={acc.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-900 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={acc.avatar} alt={acc.name} className="w-8 h-8 rounded-full object-cover border border-slate-900 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-black text-slate-900 dark:text-white block truncate">{acc.name}</span>
                          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate block">@{acc.username}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                        {acc.createdAt || 'Mới'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-slate-950/70 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>Tài khoản tạo từ lâu / Gắn bó ({attractionStats.veteranSignups.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('users')}
                    className="text-xs font-black text-blue-700 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    Xem tất cả →
                  </button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {attractionStats.veteranSignups.map((acc) => (
                    <div key={acc.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-900 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={acc.avatar} alt={acc.name} className="w-8 h-8 rounded-full object-cover border border-slate-900 shrink-0" />
                        <div className="min-w-0">
                          <span className="font-black text-slate-900 dark:text-white block truncate">{acc.name}</span>
                          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate block">
                            @{acc.username} • {acc.points || 0} XP
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400 shrink-0">
                        {acc.createdAt || '2026-08-01'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section B: Báo Cáo An Toàn Số */}
          <section className="bg-white dark:bg-slate-900 border-2 border-slate-900 shadow-[4px_4px_0_0_#0f172a] rounded-3xl p-6 space-y-6 text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-indigo-400" />
                <span>Báo Cáo Phân Tích Tin Giả &amp; An Toàn Số Quốc Gia</span>
              </h2>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-bold">Cập nhật thời gian thực</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-300 font-bold">
                  <span>Số tin giả đã ngăn chặn:</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-black font-mono">100%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-900 overflow-hidden">
                  <div className="h-full bg-emerald-500 w-full" />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  Tất cả bài viết có link lạ đều được đối soát qua Google Search Grounding và cơ sở dữ liệu VAFC.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-300 font-bold">
                  <span>Tỷ lệ hoàn thành kịch bản mô phỏng:</span>
                  <span className="text-amber-700 dark:text-amber-400 font-black font-mono">78%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-900 overflow-hidden">
                  <div className="h-full bg-amber-400 w-[78%]" />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  Học sinh THPT Số 1 Phan Đình Phùng tích cực rèn luyện phản xạ với 12 kịch bản an toàn số.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-slate-950 border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-300 font-bold">
                  <span>Thời gian phản hồi báo cáo:</span>
                  <span className="text-cyan-700 dark:text-cyan-400 font-black font-mono">&lt; 15 phút</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-900 overflow-hidden">
                  <div className="h-full bg-cyan-500 w-[92%]" />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  Admin và hệ thống tự động xử lý các tin đồn độc hại ngay khi nhận báo cáo từ thành viên.
                </p>
              </div>

            </div>
          </section>
        </div>
      )}

    </div>
  );
};
