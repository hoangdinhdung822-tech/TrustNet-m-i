import React, { useEffect, useRef } from 'react';

/**
 * TrustNet AI Companion — Interactive 2.5D Background Robot
 * - Đặt ở lớp nền phía sau Dashboard (z-0, pointer-events: none)
 * - Phản hồi chuyển động chuột mượt mà (Mouse Parallax: translate ±22px, rotate ±3deg, mắt LED liếc nhẹ theo chuột)
 * - Tối ưu hoàn toàn bằng requestAnimationFrame + DOM refs (0 React re-render khi rê chuột)
 * - Kết hợp Floating animation (5.2s), mắt chớp tự nhiên, vòng sáng công nghệ & hạt sáng ambient
 * - Tự động tắt Mouse Parallax trên mobile/tablet/cảm ứng và tôn trọng prefers-reduced-motion
 */
export const TrustNetCompanionRobot: React.FC = () => {
  const bodyLayerRef = useRef<HTMLDivElement | null>(null);
  const haloLayerRef = useRef<HTMLDivElement | null>(null);
  const eyesLayerRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!finePointer.matches || reducedMotion.matches || window.innerWidth < 768) {
      return;
    }

    const target = { x: 0, y: 0, rot: 0, eyeX: 0, eyeY: 0, haloX: 0, haloY: 0 };
    const current = { x: 0, y: 0, rot: 0, eyeX: 0, eyeY: 0, haloX: 0, haloY: 0 };

    let lastMoveTime = performance.now();
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 .. 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2; // -1 .. 1

      // Giới hạn phạm vi tinh tế (Translate max ~22px/18px, Rotate max ±3deg)
      target.x = Math.max(-22, Math.min(22, nx * 22));
      target.y = Math.max(-18, Math.min(18, ny * 18));
      target.rot = Math.max(-3, Math.min(3, nx * 3));

      // Mắt LED phản hồi hướng nhìn theo chuột (tạo chiều sâu 2.5D)
      target.eyeX = Math.max(-5.5, Math.min(5.5, nx * 5.5));
      target.eyeY = Math.max(-3.5, Math.min(3.5, ny * 3.5));

      // Vòng sáng & hạt nền dịch chuyển ngược nhẹ để tăng chiều sâu không gian
      target.haloX = -nx * 9;
      target.haloY = -ny * 7;

      lastMoveTime = performance.now();
    };

    const resetToCenter = () => {
      target.x = 0;
      target.y = 0;
      target.rot = 0;
      target.eyeX = 0;
      target.eyeY = 0;
      target.haloX = 0;
      target.haloY = 0;
    };

    const tick = (now: number) => {
      // Nếu chuột dừng quá 2.6 giây, robot nhẹ nhàng trở về trạng thái cân bằng
      if (now - lastMoveTime > 2600) {
        target.x *= 0.96;
        target.y *= 0.96;
        target.rot *= 0.96;
        target.eyeX *= 0.94;
        target.eyeY *= 0.94;
        target.haloX *= 0.96;
        target.haloY *= 0.96;
      }

      // Smooth follow (Lerp) tự nhiên, có quán tính nhẹ
      current.x += (target.x - current.x) * 0.065;
      current.y += (target.y - current.y) * 0.065;
      current.rot += (target.rot - current.rot) * 0.06;

      current.eyeX += (target.eyeX - current.eyeX) * 0.12;
      current.eyeY += (target.eyeY - current.eyeY) * 0.12;

      current.haloX += (target.haloX - current.haloX) * 0.045;
      current.haloY += (target.haloY - current.haloY) * 0.045;

      if (bodyLayerRef.current) {
        bodyLayerRef.current.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0) rotate(${current.rot.toFixed(2)}deg)`;
      }

      if (haloLayerRef.current) {
        haloLayerRef.current.style.transform = `translate3d(${current.haloX.toFixed(2)}px, ${current.haloY.toFixed(2)}px, 0)`;
      }

      if (eyesLayerRef.current) {
        eyesLayerRef.current.style.transform = `translate3d(${current.eyeX.toFixed(2)}px, ${current.eyeY.toFixed(2)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', resetToCenter);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', resetToCenter);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute -top-6 -right-6 sm:-right-4 md:-top-8 md:-right-4 lg:-right-8 z-0 pointer-events-none select-none overflow-visible tn-robot-enter"
    >
      {/* Container hòa quyện nền với độ trong suốt tinh tế (14-20%) & radial mask mềm */}
      <div className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-[370px] lg:h-[370px] opacity-[0.15] sm:opacity-[0.17] md:opacity-[0.20] dark:opacity-[0.17] tn-robot-mask">
        {/* Layer 1: Vòng sáng công nghệ & Hạt sáng Ambient (Counter-parallax) */}
        <div ref={haloLayerRef} className="absolute inset-0 will-change-transform">
          <svg viewBox="0 0 360 360" className="w-full h-full" fill="none">
            <defs>
              <radialGradient id="tn-robot-aura" cx="50%" cy="48%" r="50%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#2563eb" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Vầng hào quang cyan mềm */}
            <circle cx="180" cy="175" r="158" fill="url(#tn-robot-aura)" />

            {/* Vòng mạch công nghệ quay chậm */}
            <g className="tn-robot-orbit">
              <circle
                cx="180"
                cy="176"
                r="142"
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeDasharray="10 14 28 14"
                strokeOpacity="0.65"
              />
              <circle cx="322" cy="176" r="4" fill="#22d3ee" />
              <circle cx="38" cy="176" r="3" fill="#3b82f6" />
              <circle cx="180" cy="34" r="3.5" fill="#06b6d4" />
            </g>

            {/* Vòng quỹ đạo phụ */}
            <circle
              cx="180"
              cy="176"
              r="122"
              stroke="#2563eb"
              strokeWidth="1"
              strokeDasharray="4 10"
              strokeOpacity="0.45"
            />

            {/* Các hạt sáng nhỏ lơ lửng */}
            <circle cx="58" cy="86" r="4" fill="#22d3ee" className="tn-robot-particle-1" />
            <circle cx="308" cy="96" r="3.5" fill="#3b82f6" className="tn-robot-particle-2" />
            <circle cx="72" cy="272" r="3" fill="#06b6d4" className="tn-robot-particle-3" />
            <circle cx="296" cy="258" r="4.5" fill="#22d3ee" className="tn-robot-particle-1" />
          </svg>
        </div>

        {/* Layer 2: Thân Robot 2.5D (Mouse Parallax + Floating Levitation) */}
        <div ref={bodyLayerRef} className="absolute inset-0 will-change-transform">
          <div className="w-full h-full tn-robot-float">
            <svg viewBox="0 0 360 380" className="w-full h-full" fill="none">
              <defs>
                {/* 3D Ceramic White & Silver Body Gradient */}
                <linearGradient id="tn-shell-grad" x1="90" y1="60" x2="270" y2="300" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="55%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* Blue Tech Trim Gradient */}
                <linearGradient id="tn-blue-grad" x1="100" y1="80" x2="260" y2="290" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="50%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>

                {/* Cyan Energy Glow Gradient */}
                <linearGradient id="tn-cyan-grad" x1="120" y1="110" x2="240" y2="230" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#67e8f9" />
                  <stop offset="55%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>

                {/* Dark Glass Visor Gradient */}
                <linearGradient id="tn-visor-grad" x1="115" y1="105" x2="245" y2="190" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>

                {/* Soft Shadow below floating robot */}
                <radialGradient id="tn-shadow-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
                </radialGradient>

                {/* LED Glow Filter */}
                <filter id="tn-led-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Bóng đổ lơ lửng dưới chân robot */}
              <ellipse cx="180" cy="342" rx="64" ry="12" fill="url(#tn-shadow-grad)" className="tn-robot-shadow" />

              {/* Anten công nghệ phía trên đầu */}
              <line x1="180" y1="54" x2="180" y2="78" stroke="url(#tn-blue-grad)" strokeWidth="6" strokeLinecap="round" />
              <circle cx="180" cy="46" r="10" fill="url(#tn-cyan-grad)" filter="url(#tn-led-glow)" />
              <circle cx="177" cy="43" r="3" fill="#ffffff" fillOpacity="0.9" />

              {/* Cánh tay lơ lửng trái & phải (2.5D depth) */}
              <g>
                {/* Tay trái */}
                <rect x="64" y="212" width="32" height="66" rx="16" transform="rotate(14 80 245)" fill="url(#tn-shell-grad)" stroke="#1e3a8a" strokeWidth="3" />
                <rect x="72" y="226" width="8" height="24" rx="4" transform="rotate(14 80 245)" fill="url(#tn-cyan-grad)" />
                {/* Tay phải (vẫy nhẹ thân thiện) */}
                <rect x="264" y="202" width="32" height="66" rx="16" transform="rotate(-18 280 235)" fill="url(#tn-shell-grad)" stroke="#1e3a8a" strokeWidth="3" />
                <rect x="278" y="216" width="8" height="24" rx="4" transform="rotate(-18 280 235)" fill="url(#tn-cyan-grad)" />
              </g>

              {/* Thân Robot 2.5D */}
              <g>
                {/* Vòng năng lượng phản lực ở đáy thân */}
                <ellipse cx="180" cy="306" rx="34" ry="9" fill="url(#tn-cyan-grad)" filter="url(#tn-led-glow)" />

                {/* Khối thân chính bo tròn hiện đại */}
                <path
                  d="M112 208 C112 194, 126 186, 180 186 C234 186, 248 194, 248 208 L238 284 C235 302, 214 310, 180 310 C146 310, 125 302, 122 284 Z"
                  fill="url(#tn-shell-grad)"
                  stroke="#1e3a8a"
                  strokeWidth="3.5"
                />

                {/* Đường mạch công nghệ hai bên ngực */}
                <path d="M126 226 H142 L150 234" stroke="#06b6d4" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.8" />
                <path d="M234 226 H218 L210 234" stroke="#06b6d4" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.8" />

                {/* Khớp cổ ánh sáng xanh dương */}
                <rect x="150" y="180" width="60" height="14" rx="7" fill="url(#tn-blue-grad)" />

                {/* Biểu tượng Khiên Bảo Mật TrustNet ở giữa ngực */}
                <g filter="url(#tn-led-glow)">
                  <path
                    d="M180 218 L204 227 V248 C204 265 193 276 180 282 C167 276 156 265 156 248 V227 L180 218 Z"
                    fill="url(#tn-blue-grad)"
                    stroke="#67e8f9"
                    strokeWidth="2.5"
                  />
                  {/* Dấu tick xác thực phát sáng bên trong khiên */}
                  <path
                    d="M170 249 L177 256 L192 240"
                    stroke="#67e8f9"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </g>

              {/* Đầu Robot 2.5D */}
              <g>
                {/* Tai nghe công nghệ 2 bên đầu */}
                <rect x="78" y="114" width="18" height="44" rx="9" fill="url(#tn-blue-grad)" stroke="#0f172a" strokeWidth="2.5" />
                <rect x="83" y="124" width="5" height="24" rx="2.5" fill="#67e8f9" />

                <rect x="264" y="114" width="18" height="44" rx="9" fill="url(#tn-blue-grad)" stroke="#0f172a" strokeWidth="2.5" />
                <rect x="272" y="124" width="5" height="24" rx="2.5" fill="#67e8f9" />

                {/* Vỏ đầu tròn 2.5D có độ nổi */}
                <rect
                  x="92"
                  y="74"
                  width="176"
                  height="116"
                  rx="48"
                  fill="url(#tn-shell-grad)"
                  stroke="#1e3a8a"
                  strokeWidth="3.5"
                />

                {/* Vệt sáng bóng phía trên mũ robot (Specular highlight 3D) */}
                <path
                  d="M132 86 C158 79, 202 79, 228 86"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeOpacity="0.85"
                />

                {/* Màn hình khuôn mặt kính tối (Cyber Visor) */}
                <rect
                  x="110"
                  y="94"
                  width="140"
                  height="80"
                  rx="30"
                  fill="url(#tn-visor-grad)"
                  stroke="#06b6d4"
                  strokeWidth="2.5"
                />

                {/* Ánh phản chiếu chéo trên màn hình kính */}
                <path
                  d="M126 102 L150 102 L134 124 L120 124 Z"
                  fill="#ffffff"
                  fillOpacity="0.12"
                />

                {/* Layer 3: Khuôn mặt LED xanh Cyan (Micro-parallax nhìn theo chuột + Chớp mắt tự nhiên) */}
                <g ref={eyesLayerRef} style={{ transition: 'none' }} filter="url(#tn-led-glow)">
                  {/* Mắt trái LED */}
                  <g className="tn-robot-eye-left">
                    <rect x="140" y="118" width="22" height="26" rx="11" fill="#22d3ee" />
                    <circle cx="147" cy="126" r="4" fill="#ffffff" />
                  </g>

                  {/* Mắt phải LED */}
                  <g className="tn-robot-eye-right">
                    <rect x="198" y="118" width="22" height="26" rx="11" fill="#22d3ee" />
                    <circle cx="205" cy="126" r="4" fill="#ffffff" />
                  </g>

                  {/* Nụ cười LED thân thiện */}
                  <path
                    d="M167 153 Q180 163 193 153"
                    stroke="#67e8f9"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
