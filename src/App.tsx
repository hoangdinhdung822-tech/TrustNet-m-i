import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { HomeFeed } from './pages/HomeFeed';
import { FactCheckPage } from './pages/FactCheckPage';
import { SearchPage } from './pages/SearchPage';
import { AcademyPage } from './pages/AcademyPage';
import { ScenariosPage } from './pages/ScenariosPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { SchoolIntroPage } from './pages/SchoolIntroPage';
import { SupportPage } from './pages/SupportPage';
import { AuthPage } from './pages/AuthPage';
import { DatabaseService } from './services/dbMock';
import { User } from './types';
import { ShieldAlert } from 'lucide-react';
import { PageTransition } from './components/PageTransition';
import { CustomCursor } from './components/CustomCursor';

export function App() {
  const [currentUser, setCurrentUser] = useState<User>(DatabaseService.getCurrentUser());
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(DatabaseService.isLoggedIn());
  const [activeTab, setActiveTab] = useState<string>('feed');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [quickClaimText, setQuickClaimText] = useState<string>('');

  // Sync dark mode class with root html
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Luôn cuộn lên đầu trang khi chuyển sang bất kỳ thanh tác vụ nào hoặc đăng nhập/đăng xuất
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab, isLoggedIn]);

  const handleSelectTab = (tab: string) => {
    if (tab === activeTab) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleUserUpdate = (updated: User) => {
    setCurrentUser({ ...updated });
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    setActiveTab('feed');
  };

  const handleLogout = () => {
    DatabaseService.logout();
    setIsLoggedIn(false);
  };

  const handleGlobalSearch = (query: string) => {
    setGlobalSearchQuery(query);
    handleSelectTab('search');
  };

  const handleQuickFactCheck = (claim: string) => {
    setQuickClaimText(claim);
    handleSelectTab('factcheck');
  };

  // Nếu người dùng chưa đăng nhập, bắt buộc hiển thị màn hình Đăng nhập / Tạo tài khoản
  if (!isLoggedIn) {
    return (
      <>
        <CustomCursor />
        <AuthPage
          onLoginSuccess={handleLoginSuccess}
          isDark={isDark}
          setIsDark={setIsDark}
        />
      </>
    );
  }

  return (
    <div className={`min-h-screen flex transition-colors ${
      isDark ? 'bg-[#08080b] text-slate-100' : 'text-slate-900'
    }`} style={!isDark ? {
      backgroundColor: '#ccfbf1',
      backgroundImage: 'linear-gradient(rgba(37,99,235,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.06) 1px, transparent 1px)',
      backgroundSize: '32px 32px'
    } : {
      backgroundColor: '#08080b',
      backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
      backgroundSize: '36px 36px'
    }}>
      {/* Futuristic TrustNet AI Custom Cursor (Desktop fine pointer only) */}
      <CustomCursor />
      
      {/* Obsidian Luminous Ambient Glows & Cyber Micro-Glyphs (Dark Mode only) */}
      {isDark && (
        <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {/* Warm Amber/Orange Luminous Corner Glows (matching Obsidian Cyber aesthetic) */}
          <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-orange-600/[0.16] blur-[130px]" />
          <div className="absolute top-[18%] right-[-8%] w-[460px] h-[460px] rounded-full bg-cyan-500/[0.11] blur-[130px]" />
          <div className="absolute -bottom-36 left-[28%] w-[520px] h-[420px] rounded-full bg-amber-600/[0.12] blur-[140px]" />

          {/* Subtle Cyber Security Micro-Glyphs on the Obsidian Grid */}
          <span className="absolute top-[16%] right-[14%] font-mono text-xs font-bold tracking-widest text-amber-400/20 select-none">01</span>
          <span className="absolute top-[11%] right-[24%] font-mono text-[11px] font-bold tracking-widest text-orange-400/15 select-none">2FA</span>
          <span className="absolute bottom-[24%] right-[18%] font-mono text-xs font-bold tracking-widest text-cyan-400/15 select-none">AES-256</span>
          <span className="absolute top-[52%] left-[20%] font-mono text-xs font-bold tracking-widest text-amber-400/15 select-none">01</span>
          <span className="absolute bottom-[14%] left-[42%] font-mono text-[11px] font-bold tracking-widest text-orange-400/15 select-none">SSL/TLS</span>
        </div>
      )}

      {/* Left Fixed Full-Height Desktop Sidebar (Spacious Reference Architecture) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleSelectTab}
        isAdminMode={isAdminMode}
        user={currentUser}
        onLogout={handleLogout}
      />

      {/* Right Workspace Column: Sticky Topbar + Spacious Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Navbar
          user={currentUser}
          activeTab={activeTab}
          setActiveTab={handleSelectTab}
          isDark={isDark}
          setIsDark={setIsDark}
          isAdminMode={isAdminMode}
          setIsAdminMode={setIsAdminMode}
          onLogout={handleLogout}
          onGlobalSearch={handleGlobalSearch}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 md:py-8 pb-24 md:pb-12 min-w-0">
          <PageTransition pageKey={activeTab}>
          {activeTab === 'feed' && (
            <HomeFeed
              user={currentUser}
              onUserUpdate={handleUserUpdate}
              setActiveTab={handleSelectTab}
              onQuickFactCheck={handleQuickFactCheck}
            />
          )}

          {activeTab === 'school' && (
            <SchoolIntroPage
              setActiveTab={handleSelectTab}
            />
          )}

          {activeTab === 'factcheck' && (
            <FactCheckPage
              user={currentUser}
              onUserUpdate={handleUserUpdate}
              initialClaim={quickClaimText}
            />
          )}

          {activeTab === 'search' && (
            <SearchPage initialQuery={globalSearchQuery} />
          )}

          {activeTab === 'academy' && (
            <AcademyPage
              user={currentUser}
              onUserUpdate={handleUserUpdate}
            />
          )}

          {activeTab === 'scenarios' && (
            <ScenariosPage
              user={currentUser}
              onUserUpdate={handleUserUpdate}
            />
          )}

          {activeTab === 'support' && (
            <SupportPage />
          )}

          {activeTab === 'profile' && (
            <ProfilePage
              user={currentUser}
              onUserUpdate={handleUserUpdate}
              onLogout={handleLogout}
            />
          )}

          {activeTab === 'admin' && (
            currentUser.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto mt-8 border-2 border-slate-900 dark:border-rose-500/40 shadow-[4px_4px_0_0_#0f172a] text-slate-900 dark:text-slate-100">
                <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-500/20 border-2 border-slate-900 dark:border-rose-500/30 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Yêu cầu quyền Quản trị viên (Admin)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed prose-readable mx-auto">
                  Thanh tác vụ và khu vực kiểm duyệt này chỉ dành riêng cho tài khoản Quản trị viên của TrustNet. Vui lòng đăng nhập bằng tài khoản admin được cấp để truy cập.
                </p>
                <button
                  onClick={() => handleSelectTab('feed')}
                  className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 ease-in-out cursor-pointer"
                >
                  Quay lại Trang chủ
                </button>
              </div>
            )
          )}
          </PageTransition>
        </main>

      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={handleSelectTab}
      />

    </div>
  );
}

export default App;
