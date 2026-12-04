"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export function HomeToolCarousel({
  labels,
  children,
}: {
  labels: string[];
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = labels.length;

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;
    const slides = Array.from(root.querySelectorAll<HTMLElement>("[data-carousel-slide]"));
    if (slides.length === 0) return;

    const sync = (entries: IntersectionObserverEntry[]) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const next = slides.indexOf(visible.target as HTMLElement);
      if (next >= 0) setIndex(next);
    };

    const observer = new IntersectionObserver(sync, {
      root,
      threshold: [0.35, 0.5, 0.65, 0.8, 1],
    });
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [count]);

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

  return (
    <div>
      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="오늘의 추천 툴"
        onKeyDown={onKeyDown}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth overscroll-x-contain pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b8ec8] focus-visible:ring-offset-2 [&::-webkit-scrollbar]:hidden"
      >
        {children}
        <div aria-hidden="true" className="w-[1.15rem] shrink-0" />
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
