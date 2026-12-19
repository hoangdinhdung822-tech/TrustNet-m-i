import React, { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'pointer' | 'cta' | 'text';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
  isCta: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], label, summary, [data-cursor="pointer"], .motion-card, .neo-card, .glass-card-hover';
const CTA_SELECTOR =
  '[data-cursor="cta"], .btn-shine';
const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]';

/**
 * TrustNet AI Futuristic Custom Cursor
 * - Chấm trung tâm xanh cyan/dương sắc nét (theo sát chuột không độ trễ)
 * - Vòng tròn mảnh phát sáng (Glow) di chuyển mượt có độ trễ spring/lerp bằng requestAnimationFrame
 * - Vầng sáng ambient siêu nhẹ không dùng blur nặng, tối ưu GPU 60-120fps
 * - Tự động nhận diện phần tử tương tác (button, card, menu), nút CTA quan trọng (HUD reticle) và ô nhập liệu (text caret)
 * - Tạo hiệu ứng Ripple / Pulse nhẹ khi click
 * - Tự động tắt trên thiết bị cảm ứng, màn hình nhỏ hoặc khi bật prefers-reduced-motion
 * - Toàn bộ sử dụng pointer-events: none, không cản trở bất kỳ thao tác nào
 */
export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const auraPos = useRef({ x: -100, y: -100 });
  const isVisible = useRef(false);
  const isPressed = useRef(false);
  const variantRef = useRef<CursorVariant>('default');
  const rippleCounter = useRef(0);

  // Kiểm tra khả năng hỗ trợ chuột chính xác & prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const canUseCustomCursor =
        finePointerQuery.matches &&
        !reducedMotionQuery.matches &&
        window.innerWidth >= 768;
      setEnabled(canUseCustomCursor);
    };

    evaluate();
    finePointerQuery.addEventListener?.('change', evaluate);
    reducedMotionQuery.addEventListener?.('change', evaluate);
    window.addEventListener('resize', evaluate, { passive: true });

    return () => {
      finePointerQuery.removeEventListener?.('change', evaluate);
      reducedMotionQuery.removeEventListener?.('change', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('trustnet-custom-cursor');
      return;
    }

    const root = document.documentElement;
    let rafId = 0;
    let hasActivatedCursorClass = false;

    const applyVisualState = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const aura = auraRef.current;
      if (!dot || !ring || !aura) return;

      const v = variantRef.current;
      const pressed = isPressed.current;
      const visible = isVisible.current;

      dot.dataset.state = v;
      dot.dataset.pressed = pressed ? 'true' : 'false';
      ring.dataset.state = v;
      ring.dataset.pressed = pressed ? 'true' : 'false';
      aura.dataset.state = v;

      dot.style.opacity = visible ? '1' : '0';
      ring.style.opacity = visible ? (v === 'text' ? '0' : '1') : '0';
      aura.style.opacity = visible ? (v === 'text' ? '0' : '1') : '0';
    };

    const detectVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest(TEXT_INPUT_SELECTOR)) return 'text';
      if (target.closest(CTA_SELECTOR)) return 'cta';
      if (target.closest(INTERACTIVE_SELECTOR)) return 'pointer';
      return 'default';
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Nếu người dùng dùng cảm ứng (touch/pen trên laptop 2-in-1), tạm ẩn custom cursor
      if (e.pointerType !== 'mouse') {
        isVisible.current = false;
        root.classList.remove('trustnet-custom-cursor');
        hasActivatedCursorClass = false;
        applyVisualState();
        return;
      }

      if (!hasActivatedCursorClass) {
        root.classList.add('trustnet-custom-cursor');
        hasActivatedCursorClass = true;
        // Khởi tạo vị trí ngay lập tức tại con trỏ để không bay từ góc màn hình
        ringPos.current.x = e.clientX;
        ringPos.current.y = e.clientY;
        auraPos.current.x = e.clientX;
        auraPos.current.y = e.clientY;
      }

      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;
      isVisible.current = true;

      const nextVariant = detectVariant(e.target);
      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
      }
      applyVisualState();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      isPressed.current = true;
      applyVisualState();

      // Tạo hiệu ứng ripple nhẹ tại vị trí click
      const id = ++rippleCounter.current;
      const isCta = variantRef.current === 'cta';
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, isCta }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 460);
    };

    const handlePointerUp = () => {
      isPressed.current = false;
      applyVisualState();
    };

    const handleMouseLeave = () => {
      isVisible.current = false;
      applyVisualState();
    };

    const handleMouseEnter = () => {
      if (hasActivatedCursorClass) {
        isVisible.current = true;
        applyVisualState();
      }
    };

    const tick = () => {
      const targetX = mousePos.current.x;
      const targetY = mousePos.current.y;

      // Lerp mượt cho vòng ngoài (0.18) và vầng sáng ambient (0.10)
      ringPos.current.x += (targetX - ringPos.current.x) * 0.18;
      ringPos.current.y += (targetY - ringPos.current.y) * 0.18;

      auraPos.current.x += (targetX - auraPos.current.x) * 0.10;
      auraPos.current.y += (targetY - auraPos.current.y) * 0.10;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraPos.current.x}px, ${auraPos.current.y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      root.classList.remove('trustnet-custom-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {/* 1. Vầng sáng ambient mềm theo sau chuột (pure radial-gradient, không tốn GPU blur) */}
      <div ref={auraRef} className="tn-cursor-aura" style={{ opacity: 0 }} />

      {/* 2. Vòng tròn mảnh có hiệu ứng Glow & HUD reticle cho nút CTA */}
      <div ref={ringRef} className="tn-cursor-ring" style={{ opacity: 0 }}>
        <span className="tn-cursor-ring-inner" />
      </div>

      {/* 3. Chấm trung tâm cyan/blue sắc nét (biến thành thanh caret mảnh khi ở ô nhập liệu) */}
      <div ref={dotRef} className="tn-cursor-dot" style={{ opacity: 0 }}>
        <span className="tn-cursor-dot-inner" />
      </div>

      {/* 4. Hiệu ứng Ripple / Pulse nhỏ khi click chuột */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className={`tn-cursor-ripple ${r.isCta ? 'tn-cursor-ripple-cta' : ''}`}
          style={{
            transform: `translate3d(${r.x}px, ${r.y}px, 0)`
          }}
        />
      ))}
    </div>
  );
};
