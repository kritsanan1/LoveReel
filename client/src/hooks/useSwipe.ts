import { useCallback, useRef, useState } from "react";

interface SwipeOptions {
  onSwipe: (direction: 'left' | 'right' | 'super') => void;
  onDrag?: (state: { x: number; isDragging: boolean }) => void;
  threshold?: number;
  superThreshold?: number;
}

interface SwipeState {
  isDragging: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export function useSwipe({
  onSwipe,
  onDrag,
  threshold = 100,
  superThreshold = 150,
}: SwipeOptions) {
  const [swipeState, setSwipeState] = useState<SwipeState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  });

  const animationFrameRef = useRef<number>();

  const getEventPosition = useCallback((event: TouchEvent | MouseEvent) => {
    if ('touches' in event) {
      return {
        x: event.touches[0]?.clientX || 0,
        y: event.touches[0]?.clientY || 0,
      };
    }
    return {
      x: event.clientX,
      y: event.clientY,
    };
  }, []);

  const handleStart = useCallback((event: TouchEvent | MouseEvent) => {
    const { x, y } = getEventPosition(event);
    
    setSwipeState({
      isDragging: true,
      startX: x,
      startY: y,
      currentX: x,
      currentY: y,
    });

    // Prevent default to avoid scrolling on mobile
    if ('touches' in event) {
      event.preventDefault();
    }
  }, [getEventPosition]);

  const handleMove = useCallback((event: TouchEvent | MouseEvent) => {
    if (!swipeState.isDragging) return;

    const { x, y } = getEventPosition(event);
    const deltaX = x - swipeState.startX;
    const deltaY = y - swipeState.startY;

    // Cancel animation frame if exists
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Update state and call onDrag in animation frame
    animationFrameRef.current = requestAnimationFrame(() => {
      setSwipeState(prev => ({
        ...prev,
        currentX: x,
        currentY: y,
      }));

      onDrag?.({
        x: deltaX,
        isDragging: true,
      });
    });

    // Prevent default to avoid scrolling
    if ('touches' in event) {
      event.preventDefault();
    }
  }, [swipeState.isDragging, swipeState.startX, swipeState.startY, onDrag, getEventPosition]);

  const handleEnd = useCallback((event: TouchEvent | MouseEvent) => {
    if (!swipeState.isDragging) return;

    const { x, y } = getEventPosition(event);
    const deltaX = x - swipeState.startX;
    const deltaY = y - swipeState.startY;

    // Reset dragging state
    setSwipeState(prev => ({
      ...prev,
      isDragging: false,
    }));

    // Clear drag state
    onDrag?.({
      x: 0,
      isDragging: false,
    });

    // Determine swipe type
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    // Check if this is a valid swipe (horizontal movement > vertical movement)
    if (absX > absY && absX > threshold) {
      if (deltaY < -superThreshold && absY > threshold) {
        // Super like (swipe up)
        onSwipe('super');
      } else if (deltaX > 0) {
        // Right swipe (like)
        onSwipe('right');
      } else {
        // Left swipe (reject)
        onSwipe('left');
      }
    } else if (deltaY < -superThreshold && absY > threshold) {
      // Super like (swipe up)
      onSwipe('super');
    }
  }, [swipeState.isDragging, swipeState.startX, swipeState.startY, threshold, superThreshold, onSwipe, onDrag, getEventPosition]);

  // Touch event handlers
  const onTouchStart = useCallback((event: TouchEvent) => {
    handleStart(event);
  }, [handleStart]);

  const onTouchMove = useCallback((event: TouchEvent) => {
    handleMove(event);
  }, [handleMove]);

  const onTouchEnd = useCallback((event: TouchEvent) => {
    handleEnd(event);
  }, [handleEnd]);

  // Mouse event handlers for desktop
  const onMouseDown = useCallback((event: MouseEvent) => {
    handleStart(event);
  }, [handleStart]);

  const onMouseMove = useCallback((event: MouseEvent) => {
    handleMove(event);
  }, [handleMove]);

  const onMouseUp = useCallback((event: MouseEvent) => {
    handleEnd(event);
  }, [handleEnd]);

  const onMouseLeave = useCallback((event: MouseEvent) => {
    if (swipeState.isDragging) {
      handleEnd(event);
    }
  }, [swipeState.isDragging, handleEnd]);

  // Bind object for easy spreading onto elements
  const bind = useCallback(() => ({
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave,
  }), [onTouchStart, onTouchMove, onTouchEnd, onMouseDown, onMouseMove, onMouseUp, onMouseLeave]);

  return {
    bind,
    isDragging: swipeState.isDragging,
  };
}
