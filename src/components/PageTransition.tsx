import React, { useEffect, useRef, useState } from 'react';

interface PageTransitionProps {
  /** Key định danh trang hiện tại (ví dụ: activeTab). Hiệu ứng chỉ chạy khi giá trị này thay đổi. */
  pageKey: string;
  children: React.ReactNode;
}

/**
 * TrustNet Cinematic Cyber-Sweep Page Transition
 * - Quét một dải ánh sáng xanh cyan/dương công nghệ ngang màn hình (380ms) khi chuyển trang
 * - Trang mới xuất hiện ngay (không nhấp nháy, không màn hình trắng) bằng Fade-In + Slide-Up nhẹ
 * - Các section/card con tự động xuất hiện lần lượt (Stagger Animation)
 * - Không phát lại khi chỉ cập nhật state bên trong cùng một trang
 * - Tự động tôn trọng prefers-reduced-motion
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ pageKey, children }) => {
  const prevKeyRef = useRef<string>(pageKey);
  const [sweepId, setSweepId] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  useEffect(() => {
    if (prevKeyRef.current === pageKey) {
      return;
    }
    prevKeyRef.current = pageKey;

    // Tôn trọng tùy chọn giảm chuyển động của hệ điều hành
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    setSweepId((id) => id + 1);
    setIsSweeping(true);

    const timer = window.setTimeout(() => {
      setIsSweeping(false);
    }, 440);

    return () => window.clearTimeout(timer);
  }, [pageKey]);

  return (
    <>
      {/* Dải ánh sáng Cyber-Sweep & Thanh scan mảnh khi chuyển trang (pointer-events: none) */}
      {isSweeping && (
        <div
          key={`sweep-${sweepId}`}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[60] overflow-hidden"
        >
          {/* Thanh scan ánh sáng 2.5px chạy dọc mép trên màn hình */}
          <div className="cyber-top-scan-bar" />
          {/* Dải sáng cyan/xanh dương lướt ngang qua giao diện */}
          <div className="cyber-wipe-beam" />
        </div>
      )}

      {/* Nội dung trang mới: Fade-in + Slide-up + Stagger tự động cho các khối con */}
      <div key={pageKey} className="cyber-page-enter cyber-page-stagger">
        {children}
      </div>
    </>
  );
};
