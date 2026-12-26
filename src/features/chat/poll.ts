import { useEffect, useRef } from "react";

const ACTIVE_MS = 2 * 60 * 1000;

// Hỏi tin mới lặp lại; lần sau chỉ hẹn giờ khi lần trước đã xong, nên mạng chậm không bị dồn.
export const startPolling = (poll: () => Promise<void>, delay: () => number) => {
  let timer: ReturnType<typeof setTimeout>;
  let stopped = false;
  const tick = async () => {
    await poll().catch(() => {});
    if (!stopped) timer = setTimeout(tick, delay());
  };
  const onVisible = () => { poll().catch(() => {}); };
  tick();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
};

// "Đang trò chuyện" = giá trị theo dõi (số tin, giờ tin cuối) vừa đổi trong 2 phút qua; không tính lần tải đầu.
export const useRecentChange = (value: string | number | undefined) => {
  const state = useRef<{ value?: string | number; at: number }>({ at: 0 });
  useEffect(() => {
    if (value === undefined) return;
    if (state.current.value !== undefined && state.current.value !== value) state.current.at = Date.now();
    state.current.value = value;
  }, [value]);
  return useRef(() => Date.now() - state.current.at < ACTIVE_MS);
};
