import React from 'react';
import { Home, Bot, HeartHandshake, Gamepad2, GraduationCap, UserCircle2 } from 'lucide-react';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const MobileNav: React.FC<Props> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'feed', label: 'Trang chủ', icon: Home },
    { id: 'factcheck', label: 'Kiểm chứng', icon: Bot },
    { id: 'support', label: 'Tâm lý', icon: HeartHandshake },
    { id: 'scenarios', label: 'Tình huống', icon: Gamepad2 },
    { id: 'profile', label: 'Hồ sơ', icon: UserCircle2 },
  ];

  return (
    <nav
      aria-label="Điều hướng di động"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t-2 border-slate-900 dark:border-slate-800 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-3px_0_0_#0f172a] dark:shadow-none"
    >
      <div className="flex items-center justify-around gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] min-w-[56px] flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all duration-200 ease-in-out border-2 cursor-pointer ${
                isActive
                  ? 'text-white bg-blue-600 border-slate-900 shadow-hard-sm'
                  : 'text-slate-700 dark:text-slate-300 border-transparent hover:border-slate-300 dark:hover:border-slate-700 hover:bg-mint-100 dark:hover:bg-slate-900/60 active:scale-95'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5 font-bold leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
