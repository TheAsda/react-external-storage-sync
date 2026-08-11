import { useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';

interface Offset {
  x: number;
  y: number;
}

interface DragStart {
  pointerX: number;
  pointerY: number;
  startOffsetX: number;
  startOffsetY: number;
}

const DRAG_THRESHOLD_PX = 5;

export function useDraggable() {
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const startRef = useRef<DragStart | null>(null);
  const draggedRef = useRef(false);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    startRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
    draggedRef.current = false;
    setActive(true);
  };

  useEffect(() => {
    if (!active) {
      return;
    }
    const handleMove = (event: PointerEvent) => {
      const start = startRef.current;
      if (!start) {
        return;
      }
      const dx = event.clientX - start.pointerX;
      const dy = event.clientY - start.pointerY;
      if (!draggedRef.current && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
        return;
      }
      draggedRef.current = true;
      setOffset({ x: start.startOffsetX + dx, y: start.startOffsetY + dy });
    };
    const handleUp = () => {
      startRef.current = null;
      setActive(false);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [active]);

  const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (draggedRef.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const style: CSSProperties = {
    transform: `translate(${offset.x}px, ${offset.y}px)`,
  };

  return {
    handlers: { onPointerDown, onClickCapture },
    style,
  };
}
