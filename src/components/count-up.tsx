"use client";

import { useEffect, useRef } from "react";

// Chạy số từ 0 khi cuộn tới. HTML gốc đã là số cuối nên tắt JS hay giảm chuyển động vẫn đọc đúng.
// Chỉ chạy với dạng "15+" hoặc "08"; giá trị khác (vd "1–2") giữ nguyên.
const CountUp = ({ value }: { value: string }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const match = /^(\d+)(\+?)$/.exec(value);
    if (!node || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, digits, suffix] = match;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(Math.max((now - start) / 1400, 0), 1);
        const current = Math.round(Number(digits) * (1 - (1 - progress) ** 3));
        node.textContent = progress < 1 ? String(current).padStart(digits.length, "0") + suffix : value;
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
};

export default CountUp;
