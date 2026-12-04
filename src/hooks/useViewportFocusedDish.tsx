import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface RegisteredCard {
  el: HTMLElement;
  orderIndex: number;
}

interface ViewportFocusContextValue {
  focusedId: string | null;
  registerCard: (id: string, el: HTMLElement | null, orderIndex: number) => void;
}

const ViewportFocusContext = createContext<ViewportFocusContextValue>({
  focusedId: null,
  registerCard: () => undefined
});

export const ViewportFocusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const cardsRef = useRef<Map<string, RegisteredCard>>(new Map());
  const rafRef = useRef<number | null>(null);

  const evaluateCenterCard = useCallback(() => {
    rafRef.current = null;
    if (typeof window === 'undefined') return;
    const vh = window.innerHeight || 800;
    const focalY = vh * 0.48;

    let bestId: string | null = null;
    let bestDist = Infinity;

    cardsRef.current.forEach(({ el, orderIndex }, id) => {
      const rect = el.getBoundingClientRect();
      // Ignore cards outside the visible viewport
      if (rect.bottom < vh * 0.14 || rect.top > vh * 0.86) {
        return;
      }
      // Subtle vertical stagger between the 2 columns so each dish takes a turn in spotlight as you scroll
      const colStagger = orderIndex % 2 === 0 ? -28 : 28;
      const cardCenterY = rect.top + rect.height / 2 + colStagger;
      const dist = Math.abs(cardCenterY - focalY);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    });

    setFocusedId((prev) => (prev === bestId ? prev : bestId));
  }, []);

  const scheduleEval = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(evaluateCenterCard);
  }, [evaluateCenterCard]);

  const registerCard = useCallback(
    (id: string, el: HTMLElement | null, orderIndex: number) => {
      if (el) {
        cardsRef.current.set(id, { el, orderIndex });
      } else {
        cardsRef.current.delete(id);
      }
      scheduleEval();
    },
    [scheduleEval]
  );

  useEffect(() => {
    const onScrollOrResize = () => scheduleEval();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    scheduleEval();

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [scheduleEval]);

  return (
    <ViewportFocusContext.Provider value={{ focusedId, registerCard }}>
      {children}
    </ViewportFocusContext.Provider>
  );
};

export function useViewportCardFocus(id: string, orderIndex: number) {
  const { focusedId, registerCard } = useContext(ViewportFocusContext);
  const elRef = useRef<HTMLElement | null>(null);

  const setCardRef = useCallback(
    (node: HTMLElement | null) => {
      elRef.current = node;
      registerCard(id, node, orderIndex);
    },
    [id, orderIndex, registerCard]
  );

  useEffect(() => {
    return () => {
      registerCard(id, null, orderIndex);
    };
  }, [id, orderIndex, registerCard]);

  return {
    setCardRef,
    isCenteredInView: focusedId === id
  };
}
