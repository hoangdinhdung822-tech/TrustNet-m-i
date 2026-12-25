import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Sparkles,
  Flame,
  Target,
  Gamepad2,
  Award,
  Filter,
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  TrendingUp
} from 'lucide-react';
import { Post, User, Scenario } from '../types';
import { PostCard } from '../components/PostCard';
import { CreatePostModal } from '../components/CreatePostModal';
import { ReportModal } from '../components/ReportModal';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { TrustNetCompanionRobot } from '../components/TrustNetCompanionRobot';
import { DatabaseService } from '../services/dbMock';

interface Props {
  user: User;
  onUserUpdate: (u: User) => void;
  setActiveTab: (tab: string) => void;
  onQuickFactCheck?: (claim: string) => void;
}

export const HomeFeed: React.FC<Props> = ({
  user,
  onUserUpdate,
  setActiveTab,
  onQuickFactCheck
}) => {
  const [posts, setPosts] = useState<Post[]>(DatabaseService.getPosts());
  const [scenarios] = useState<Scenario[]>(DatabaseService.getScenarios());
  const [lessons] = useState(() => DatabaseService.getLessons());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [reportingPost, setReportingPost] = useState<Post | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [quickClaim, setQuickClaim] = useState('');
  const [, setTick] = useState(0);

  // Tự động làm mới thời gian tương đối mỗi 30s & đồng bộ tim/bình luận đa thiết bị mỗi 4s
  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 30000);

    const syncLive = async () => {
      const syncedPosts = await DatabaseService.syncSocialWithServer();
      setPosts(syncedPosts);
    };

    syncLive();

    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncLive();
      }
    }, 4000);

    const handleLocalRefresh = () => {
      setPosts(DatabaseService.getPosts());
    };

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        syncLive();
      }
    };

    window.addEventListener('trustnet_social_updated', handleLocalRefresh);
    window.addEventListener('storage', handleLocalRefresh);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('trustnet_social_channel');
      bc.onmessage = () => {
        setPosts(DatabaseService.getPosts());
      };
    } catch {}

    return () => {
      clearInterval(timer);
      window.clearInterval(pollTimer);
      window.removeEventListener('trustnet_social_updated', handleLocalRefresh);
      window.removeEventListener('storage', handleLocalRefresh);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      if (bc) bc.close();
    };
  }, []);

  // Featured Daily Scenario (Tình huống hôm nay)
  const todayScenario = scenarios.find(s => !s.isCompleted) || scenarios[0];
  const completedLessonsCount = lessons.filter(l => l.isCompleted).length;
  const completedScenariosCount = scenarios.filter(s => s.isCompleted).length;
  const nextTarget = user.points >= 1000 ? 2000 : user.points >= 500 ? 1000 : 500;
  const xpProgressPercent = Math.min(100, Math.round((user.points / nextTarget) * 100));

  const handleLikeToggle = (postId: string) => {
    const updated = DatabaseService.toggleLike(postId);
    setPosts(updated);
  };

  const handleSharePost = (_postId: string) => {
    const updated = DatabaseService.getPosts();
    setPosts(updated);
    onUserUpdate(DatabaseService.getCurrentUser());
  };

  const handleCommentAdded = (_postId: string) => {
    const updated = DatabaseService.getPosts();
    setPosts(updated);
    onUserUpdate(DatabaseService.getCurrentUser());
  };

  const handlePostCreated = (newPost: Post) => {
    setPosts([newPost, ...posts]);
    onUserUpdate(DatabaseService.getCurrentUser());
  };

  const handleQuickCheckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onQuickFactCheck) {
      onQuickFactCheck(quickClaim.trim());
    } else {
      setActiveTab('factcheck');
    }
  };

  const filteredPosts = posts.filter(p => {
    if (filterStatus === 'all') return true;
    return p.verificationStatus === filterStatus;
  });

  return (
    <div className="relative">
      {/* Interactive 2.5D Background AI Companion Robot (z-0, pointer-events: none, Mouse Parallax) */}
      <TrustNetCompanionRobot />

      <div className="relative z-10 space-y-6 md:space-y-7">

      {/* 1. Open Hero Greeting (Directly on canvas, spacious like reference) */}
      <section className="relative flex items-center justify-between gap-6 pt-1 motion-reveal">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl md:text-[34px] font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Chào bạn, {user.name}! 👋
          </h1>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            Chúc bạn một ngày lướt mạng tỉnh táo và kiểm chứng thật nhiều thông tin chuẩn xác hôm nay! 🚀
          </p>
        </div>
      </section>

      {/* 2. Sleek Horizontal Quick Fact-Check & Post Strip */}
      <section className="bg-white/95 dark:bg-slate-900 border-2 border-slate-900/15 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.08)] rounded-2xl p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 motion-reveal motion-stagger-1 motion-card">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-mint-100 dark:bg-cyan-950/60 border border-slate-900/15 dark:border-cyan-500/30 flex items-center justify-center text-blue-700 dark:text-cyan-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
              Kiểm chứng nhanh bằng AI
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium truncate">
              Dán phát ngôn, tin đồn hoặc đường link cần đối chiếu sự thật
            </p>
          </div>
        </div>

        <form onSubmit={handleQuickCheckSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:w-auto">
          <input
            type="text"
            value={quickClaim}
            onChange={(e) => setQuickClaim(e.target.value)}
            placeholder="VD: Nhập nội dung hoặc dán link..."
            aria-label="Nhập nội dung cần kiểm chứng nhanh"
            className="min-h-[44px] sm:w-60 md:w-72 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 font-medium focus:border-blue-600 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] motion-btn btn-shine cursor-pointer shrink-0 group"
            >
              <span>Kiểm tra</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-900 font-black text-xs border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] motion-btn btn-shine cursor-pointer shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Đăng bài</span>
            </button>
          </div>
        </form>
      </section>

      {/* 3. Spacious 4 KPI Metric Cards Row (Staggered Reveal + Animated Count-Up) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] motion-reveal motion-stagger-1 motion-card group space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-[2px_2px_0_0_#0f172a] border border-slate-900 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">
              <AnimatedNumber value={user.factChecksCount} />
            </div>
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mt-1">
              Bài đã kiểm tra
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
              Đang hoạt động
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] motion-reveal motion-stagger-2 motion-card group space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500 text-slate-950 flex items-center justify-center shadow-[2px_2px_0_0_#0f172a] border border-slate-900 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-blue-700 dark:text-cyan-400 font-mono">
              <AnimatedNumber value={user.quizAccuracy} suffix="%" />
            </div>
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mt-1">
              Độ chính xác quiz
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
              Số liệu tổng hợp
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] motion-reveal motion-stagger-3 motion-card group space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-[2px_2px_0_0_#0f172a] border border-slate-900 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400 font-mono">
              <AnimatedNumber value={user.scenariosCompletedCount} />
            </div>
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mt-1">
              Tình huống xong
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
              Phản xạ an toàn số
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] motion-reveal motion-stagger-4 motion-card group space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-[2px_2px_0_0_#0f172a] border border-slate-900 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-300 font-mono">
              <AnimatedNumber value={user.points} />
            </div>
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mt-1">
              Điểm kỹ năng số
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium truncate">
              {user.rankTitle}
            </p>
          </div>
        </div>
      </section>

      {/* 4. Spacious Two-Column Workspace: Feed Stream + Companion Progress Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

        {/* Left Main Feed Column (8 cols) */}
        <div className="xl:col-span-8 space-y-5 min-w-0">

          {/* Feed Filter Bar */}
          <div className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-3 border border-slate-200/90 dark:border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5 pl-1.5 pr-1 shrink-0">
              <Filter className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" /> Lọc:
            </span>
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'verified', label: '🟢 Đã kiểm chứng' },
              { id: 'suspicious', label: '🟠 Đáng ngờ' },
              { id: 'debunked', label: '🔴 Cảnh báo' },
              { id: 'unverified', label: '🟡 Chờ xác minh' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilterStatus(chip.id)}
                aria-pressed={filterStatus === chip.id}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap border transition-all duration-200 ease-in-out cursor-pointer ${
                  filterStatus === chip.id
                    ? 'bg-blue-600 text-white border-slate-900 shadow-[2px_2px_0_0_#0f172a]'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-mint-100 dark:hover:bg-slate-800'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Posts Stream & Empty State */}
          <div className="space-y-5">
            {filteredPosts.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] rounded-3xl p-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-mint-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-cyan-400">
                  <Filter className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                    Chưa có bài viết nào ở trạng thái này
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Thử chuyển bộ lọc sang trạng thái khác hoặc đăng một bài viết mới để AI TrustNet kiểm chứng ngay.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFilterStatus('all')}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] cursor-pointer"
                >
                  Xem tất cả bài viết
                </button>
              </div>
            ) : (
              filteredPosts.map((post, idx) => (
                <div
                  key={post.id}
                  className={`motion-reveal ${idx < 6 ? `motion-stagger-${idx + 1}` : ''}`}
                >
                  <PostCard
                    post={post}
                    onLikeToggle={handleLikeToggle}
                    onReportClick={(p) => setReportingPost(p)}
                    onSharePost={handleSharePost}
                    onCommentAdded={handleCommentAdded}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Companion Column (4 cols): Progress & Daily Challenge */}
        <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-24">

          {/* Tiến trình học tập & An toàn số (Matches lower card in reference) */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] motion-reveal motion-stagger-3 motion-card space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                  <span>Tiến trình an toàn số</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                  Thống kê rèn luyện kỹ năng của bạn
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-mint-100 dark:bg-slate-800 text-blue-800 dark:text-cyan-300 text-[11px] font-black shrink-0">
                {xpProgressPercent}% mốc XP
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">Mục tiêu kế tiếp</span>
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  {user.points} / {nextTarget} XP
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full motion-progress-bar"
                  style={{ width: `${xpProgressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-2xl bg-mint-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-lg font-black font-mono text-slate-900 dark:text-white block">
                  {completedLessonsCount}/{lessons.length}
                </span>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Bài học xong</span>
              </div>
              <div className="p-3 rounded-2xl bg-mint-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-lg font-black font-mono text-slate-900 dark:text-white block">
                  {completedScenariosCount}/{scenarios.length}
                </span>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Kịch bản xong</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('academy')}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-mint-100 hover:bg-mint-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-black border border-slate-300 dark:border-slate-700 motion-btn cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>Tiếp tục học An toàn số</span>
            </button>
          </section>

          {/* Tình huống hôm nay Card */}
          {todayScenario && (
            <section className="bg-amber-50/90 dark:bg-slate-900 rounded-3xl p-6 border-2 border-amber-300 dark:border-slate-800 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.07)] motion-reveal motion-stagger-4 motion-card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-400">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
                  Tình huống hôm nay
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white dark:bg-indigo-500/20 text-slate-900 dark:text-indigo-300 border border-amber-300 dark:border-indigo-500/30 font-black">
                  +{todayScenario.pointsReward} XP
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                  {todayScenario.title}
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-3 leading-relaxed font-medium">
                  {todayScenario.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('scenarios')}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs border-2 border-slate-900 shadow-[2px_2px_0_0_#0f172a] motion-btn btn-shine cursor-pointer group"
              >
                <span>Luyện tập ngay</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </section>
          )}

        </aside>
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        currentUser={user}
        onPostCreated={handlePostCreated}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={!!reportingPost}
        post={reportingPost}
        onClose={() => setReportingPost(null)}
        onReportSuccess={() => {
          onUserUpdate(DatabaseService.getCurrentUser());
        }}
      />

      </div>
    </div>
  );
};
