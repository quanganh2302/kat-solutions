"use client";

import { useState } from "react";

const CopyButton = ({ value, label, copied }: { value: string; label: string; copied: string }) => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {} // Trình duyệt chặn clipboard: chữ vẫn bôi đen chép tay được.
  };
  return <button type="button" onClick={copy} aria-label={`${label}: ${value}`} className="focus-ring cursor-pointer rounded border border-[#34405f] px-2 py-0.5 text-xs text-[#aab4d6] transition-colors duration-300 hover:border-[#fdda0d] hover:text-[#fdda0d]"><span aria-live="polite">{done ? copied : label}</span></button>;
};

export default CopyButton;
