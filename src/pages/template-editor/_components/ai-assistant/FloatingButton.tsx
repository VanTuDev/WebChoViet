import { useRef } from 'react';
import {
  BUTTON_SIZE, BUTTON_LABEL_HEIGHT, BUTTON_LABEL_OVERHANG, DRAG_THRESHOLD, BOT_NAME, BOT_LOGO_SRC,
} from './constants';

interface Props {
  left: number;
  top: number;
  /** Gọi liên tục trong lúc kéo — vị trí đã clamp trong màn hình */
  onDrag: (pos: { left: number; top: number }) => void;
  /** Chỉ gọi khi nhả chuột/tay mà KHÔNG kéo (click thật để mở/đóng panel) */
  onClick: () => void;
}

/** Nút tròn nổi, kéo được đi bất kỳ đâu trên màn hình — vị trí do component cha quản lý (controlled) */
export default function FloatingButton({ left, top, onDrag, onClick }: Props) {
  const dragState = useRef<{ startX: number; startY: number; baseLeft: number; baseTop: number; moved: boolean } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragState.current = { startX: e.clientX, startY: e.clientY, baseLeft: left, baseTop: top, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragState.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    drag.moved = true;
    // Chừa chỗ cho nhãn tên bot nằm dưới nút (rộng hơn nút) để nhãn không bị kéo ra ngoài màn hình
    const newLeft = Math.max(
      4 + BUTTON_LABEL_OVERHANG,
      Math.min(drag.baseLeft + dx, window.innerWidth - BUTTON_SIZE - BUTTON_LABEL_OVERHANG - 4),
    );
    const newTop = Math.max(4, Math.min(drag.baseTop + dy, window.innerHeight - BUTTON_SIZE - BUTTON_LABEL_HEIGHT - 4));
    onDrag({ left: newLeft, top: newTop });
  };

  const handlePointerUp = () => {
    const wasDrag = dragState.current?.moved ?? false;
    dragState.current = null;
    if (!wasDrag) onClick();
  };

  return (
    <button
      type="button"
      data-tour="ai-assistant-widget"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      title={`${BOT_NAME} — Trợ lý AI`}
      aria-label={`${BOT_NAME} — Trợ lý AI`}
      className="group fixed z-9998 touch-none"
      style={{ left, top, width: BUTTON_SIZE, height: BUTTON_SIZE }}
    >
      <span className="flex w-full h-full items-center justify-center rounded-full bg-white ring-2 ring-violet-500 shadow-2xl transition-transform group-hover:scale-105">
        <img
          src={BOT_LOGO_SRC}
          alt=""
          width={36}
          height={26}
          draggable={false}
          className="w-9 h-auto object-contain pointer-events-none select-none"
        />
      </span>
      <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-bold leading-tight text-white shadow-md pointer-events-none">
        {BOT_NAME}
      </span>
    </button>
  );
}
