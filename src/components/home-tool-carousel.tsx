"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

export function HomeToolCarousel({
  labels,
  children,
}: {
  labels: string[];
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const count = labels.length;

  const syncEdges = useCallback(() => {
    const root = scrollerRef.current;
    if (!root) return;
    const start = root.scrollLeft <= 4;
    const end = root.scrollLeft + root.clientWidth >= root.scrollWidth - 4;
    setEdges({ start, end });
    // 점: 왼쪽 맨 앞 카드 기준. 끝까지 오면 마지막 점.
    const slide = root.querySelector<HTMLElement>("[data-carousel-slide]");
    const width = slide?.getBoundingClientRect().width || root.clientWidth;
    setIndex(end ? count - 1 : Math.min(count - 1, Math.round(root.scrollLeft / width)));
  }, [count]);

  useEffect(() => {
    syncEdges();
    window.addEventListener("resize", syncEdges);
    return () => window.removeEventListener("resize", syncEdges);
  }, [syncEdges]);

  /** 화살표: 카드 한 장 너비만큼 옮긴다. PC에서는 두 장이 보여서 번호보다 너비로 움직이는 편이 자연스럽다. */
  const step = useCallback((direction: 1 | -1) => {
    const root = scrollerRef.current;
    const slide = root?.querySelector<HTMLElement>("[data-carousel-slide]");
    if (!root || !slide) return;
    root.scrollBy({ left: direction * slide.getBoundingClientRect().width, behavior: "smooth" });
  }, []);

  /** 마우스로 잡아 끌어 넘기기. 터치는 브라우저 기본 스크롤을 그대로 쓴다. */
  const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const root = scrollerRef.current;
    if (!root) return;
    drag.current = { x: event.clientX, left: root.scrollLeft, moved: false };
  }, []);

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const root = scrollerRef.current;
    const state = drag.current;
    if (!root || !state) return;
    const dx = event.clientX - state.x;
    if (!state.moved && Math.abs(dx) < 6) return;
    if (!state.moved) {
      state.moved = true;
      root.setPointerCapture(event.pointerId);
      root.style.scrollSnapType = "none";
      root.style.scrollBehavior = "auto";
      root.style.cursor = "grabbing";
    }
    root.scrollLeft = state.left - dx;
  }, []);

  const endDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const root = scrollerRef.current;
    const state = drag.current;
    drag.current = null;
    if (!root || !state?.moved) return;
    suppressClick.current = true;
    if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
    root.style.cursor = "";
    root.style.scrollBehavior = "";
    // 가장 가까운 카드에 맞춰 멈추도록 스냅을 다시 켠다.
    const slide = root.querySelector<HTMLElement>("[data-carousel-slide]");
    const width = slide?.getBoundingClientRect().width ?? root.clientWidth;
    const moved = root.scrollLeft - state.left;
    const target = state.left + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / width)) * width;
    root.style.scrollSnapType = "";
    root.scrollTo({ left: target, behavior: "smooth" });
  }, []);

  /** 끌기를 마친 순간의 클릭은 카드 링크로 넘어가지 않게 막는다. */
  const onClickCapture = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const goTo = useCallback((next: number) => {
    const root = scrollerRef.current;
    if (!root) return;
    const slides = root.querySelectorAll<HTMLElement>("[data-carousel-slide]");
    const slide = slides[next];
    if (!slide) return;
    const left = slide.getBoundingClientRect().left - root.getBoundingClientRect().left + root.scrollLeft;
    root.scrollTo({ left, behavior: "smooth" });
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(Math.min(count - 1, index + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(Math.max(0, index - 1));
      }
    },
    [count, goTo, index],
  );

  const arrow =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-[20px] font-bold text-[#121417] shadow-[0_6px_20px_rgba(18,20,23,0.16)] transition hover:bg-[#f4f7fb] disabled:pointer-events-none disabled:opacity-0 md:grid";

  return (
    <div>
      <div className="relative">
      <button type="button" aria-label="이전 추천 툴" onClick={() => step(-1)} disabled={edges.start} className={`${arrow} -left-4`}>
        ‹
      </button>
      <button type="button" aria-label="다음 추천 툴" onClick={() => step(1)} disabled={edges.end} className={`${arrow} -right-4`}>
        ›
      </button>
      <div
        ref={scrollerRef}
        onScroll={syncEdges}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="오늘의 추천 툴"
        onKeyDown={onKeyDown}
        className="flex snap-x snap-mandatory overflow-x-auto md:cursor-grab scroll-smooth overscroll-x-contain pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b8ec8] focus-visible:ring-offset-2 [&::-webkit-scrollbar]:hidden"
      >
        {children}
        <div aria-hidden="true" className="w-[1.15rem] shrink-0" />
      </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2" role="tablist" aria-label="추천 툴 페이지">
        {labels.map((label, i) => {
          const current = i === index;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-label={`${label} (${i + 1}/${count})`}
              aria-current={current ? "true" : undefined}
              onClick={() => goTo(i)}
              className={`h-2 rounded-full transition-all duration-200 ${
                current ? "w-5 bg-[#121417]" : "w-2 bg-[#cfd6df] hover:bg-[#aeb6c2]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
