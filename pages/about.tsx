import styles from "@/styles/aboutPage.module.css";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { type MouseEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getImage } from "@/lib/getUrl";
import WaterSurfaceWebGL, { type WaterSurfaceHandle } from "@/components/about/WaterSurfaceWebGL";
import WaterEntrance from "@/components/about/WaterEntrance";

const ABOUT_IMAGE_SRC = getImage("assets", "about_img.jpg");
const LEE_ABOUT_BG_SRC = getImage("assets", "lee_about/bg.png");

const SLIDE_COUNT = 3;

const principles = [
  {
    title: "Subtle Serenity",
    subtitle: "은은한 평온",
    description: [
      "세상이 너무 빠르게 돌아간다고 느껴질 때, 언제든 이곳에 머무는 순간만큼은", 
      "당신의 시간이 평온하고 따스하게 흐르길 바랍니다."
    ],
  },
  {
    title: "Artistic Noise",
    subtitle: "소음의 예술화",
    description: [
      "소음은 지우는 것이 아니라, 새로운 가치를 부여하는 것입니다.", 
      "무심코 지나쳤던 생활의 소리 속에 숨겨진 리듬을 찾아내어 정교하게 빚어냅니다."
    ],
  },
  {
    title: "Emotional Rest",
    subtitle: "마음의 쉼표",
    description: [
      "긴 하루를 지나온 당신이 차분히 하루를 마무리할 수 있도록,",
      "우리의 영상은 하루 끝에 놓이는 작음 쉼표가 되고자 합니다."
    ],
  },
  {
    title: "Immersive Focus",
    subtitle: "몰입의 시간",
    description: [
      "공부할 때도, 일을 할 때도, 생각에 잠긴 순간에도",
      "당신의 시간이 흔들림 없이 이어지도록 곁에 머물겠습니다."
    ],
  },
  {
    title: "Sensory Link",
    subtitle: "감각의 연결",
    description: [
      "배경은 단순한 화면이 아닌, 소리를 시각적으로 완성하는 마지막 조각입니다.",
      "곡의 온도와 감정을 닮은 장면으로, 음악의 여운을 더욱 깊게 전합니다."
    ],
  },
];

type Principle = (typeof principles)[number];
type FocusOrigin = {
  x: number;
  y: number;
  centerX: number;
  centerY: number;
};

function clampIndex(index: number) {
  return (index + SLIDE_COUNT) % SLIDE_COUNT;
}

function AboutIntroSlide() {
  return (
    <section className="absolute inset-0">
      <div className="absolute inset-0">
        <Image
          src={ABOUT_IMAGE_SRC}
          alt="Calmato about background"
          fill
          priority
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-black/15" />

      <div className="absolute inset-0 overflow-y-auto overscroll-contain">
      <div className="grid min-h-full gap-8 page-gutter pb-28 pt-6 sm:gap-10 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:pt-12">
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-[560px]"
      >
        <div className="mb-5 flex items-center gap-4 sm:mb-8 text-[13px] uppercase tracking-[0.45em] text-white/46">
          <span>About</span>
          <span className="normal-case tracking-[0.08em] text-white/40">Calmato</span>
        </div>

        <h1 className="text-[clamp(34px,8vw,46px)] font-normal leading-[1.14] tracking-normal text-white sm:text-[54px] lg:text-[54px] xl:text-[68px]">
          May You End
          <br />
          Your Day
          <br />
          <span className="text-[#d07a45]">Calmly</span> <span>and</span>
          <br />
          Peacefully
        </h1>

        <div className="mt-8 h-px w-24 bg-white/35" />
        <p className="mt-7 text-[15px] leading-8 text-white/78">
          당신의 긴 하루, 그 끝이 고요하고 평온하길
        </p>
      </motion.div>

      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 min-w-0 w-fit max-w-full justify-self-end break-keep text-left lg:mt-28 lg:pl-6 xl:mt-44 xl:pl-16"
      >
        <div className="text-[56px] leading-none text-white/58">“</div>
        <p className="mt-1 text-[14px] leading-7 text-white/82">
          Calmato는 “조용히, 고요하게”라는 뜻의 이탈리아어입니다.
        </p>

        <div className="mt-7 h-px w-16 bg-white/32" />

        <div className="mt-7 space-y-6 text-[14px] leading-8 text-white/80">
          <p>
            하루의 끝, 소란이 천천히 잦아든 자리에서
            <br />
            비로소 들려오는 작은 고요를 따라,
            <br />
            말로 다 남기지 못한 감정과 하루의 잔향을
            <br />
            익숙한 소리들과 피아노의 흐름 안에 담아냈습니다.
          </p>

          <p>
            그렇게 완성된 음악이 당신의 하루에 잔잔히 스며들어,
            <br />
            당신 곁에 조용한 위로로 남기를 바랍니다.
          </p>
        </div>
      </motion.div>
      </div>
      </div>
    </section>
  );
}

function KeywordRail({ children }: { children: ReactNode }) {
  const railRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; scrollLeft: number } | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    function onWheel(event: WheelEvent) {
      if (!rail || window.innerWidth < 1024 || event.ctrlKey || event.metaKey || event.deltaX !== 0) return;
      const max = rail.scrollWidth - rail.clientWidth;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1;
      const next = Math.max(0, Math.min(max, rail.scrollLeft + event.deltaY * unit));
      if (max <= 0 || Math.abs(next - rail.scrollLeft) < 0.5) return;
      event.preventDefault();
      rail.scrollLeft = next;
    }
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={railRef}
      className={styles.keywordRail}
      data-keyword-rail
      data-dragging={dragging}
      aria-label="Calmato의 다섯 가지 키워드"
      onPointerDown={(event) => {
        suppressClick.current = false;
        if (event.pointerType !== "mouse" || event.button !== 0 || window.innerWidth < 1024) return;
        const rail = event.currentTarget;
        if (rail.scrollWidth <= rail.clientWidth) return;
        pointer.current = { id: event.pointerId, x: event.clientX, scrollLeft: rail.scrollLeft };
      }}
      onPointerMove={(event) => {
        const start = pointer.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        if (!suppressClick.current && Math.abs(dx) <= 6) return;
        event.preventDefault();
        if (!suppressClick.current) {
          suppressClick.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }
        event.currentTarget.scrollLeft = start.scrollLeft - dx;
      }}
      onPointerUp={(event) => {
        pointer.current = null;
        setDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={() => { pointer.current = null; setDragging(false); suppressClick.current = false; }}
      onLostPointerCapture={() => { pointer.current = null; setDragging(false); }}
      onKeyDown={() => { suppressClick.current = false; }}
      onClickCapture={(event) => {
        if (suppressClick.current) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }
      }}
    >{children}</div>
  );
}

function AboutPrinciplesSlide({
  onDetailChange,
}: {
  onDetailChange?: (isDetail: boolean) => void;
}) {
  const [selectedPrinciple, setSelectedPrinciple] = useState<Principle | null>(null);
  const [phase, setPhase] = useState<"overview" | "focus" | "detail">("overview");
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [focusOrigin, setFocusOrigin] = useState<FocusOrigin | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    onDetailChange?.(phase === "detail");
  }, [onDetailChange, phase]);

  useEffect(() => {
    if (phase !== "focus") return;

    const timer = window.setTimeout(() => {
      setPhase("detail");
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [phase, selectedPrinciple]);

  function selectPrinciple(
    principle: Principle,
    event?: MouseEvent<HTMLButtonElement>
  ) {
    const sectionRect = sectionRef.current?.getBoundingClientRect();

    if (sectionRect && event?.currentTarget) {
      const targetRect = event.currentTarget.getBoundingClientRect();
      setFocusOrigin({
        x: targetRect.left - sectionRect.left + targetRect.width / 2,
        y: targetRect.top - sectionRect.top + targetRect.height / 2,
        centerX: window.innerWidth / 2 - sectionRect.left,
        centerY: window.innerHeight / 2 - sectionRect.top,
      });
    } else if (sectionRect) {
      setFocusOrigin({
        x: window.innerWidth / 2 - sectionRect.left,
        y: window.innerHeight / 2 - sectionRect.top,
        centerX: window.innerWidth / 2 - sectionRect.left,
        centerY: window.innerHeight / 2 - sectionRect.top,
      });
    }

    setSelectedPrinciple(principle);
    setSoundBlocked(false);
    setPhase("focus");
  }

  function getVideoUrl(principle: Principle) {
    return getImage("assets", `kim_about/${principle.title}.mp4`);
  }

  useEffect(() => {
    if (phase !== "detail" || !selectedPrinciple) return;

    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = 1;

    void video.play().catch(() => {
      video.muted = true;
      setSoundBlocked(true);
      void video.play().catch(() => {
        // Leave the native video state alone if playback is blocked entirely.
      });
    });
  }, [phase, selectedPrinciple]);

  function renderPrinciples() {
    return (
      <KeywordRail>
        {principles.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={(event) => selectPrinciple(item, event)}
            className={styles.keywordButton}
          >
            <div
              className={[
                styles.keywordTitle,
                selectedPrinciple?.title === item.title
                  ? "text-white/30"
                  : "text-white",
              ].join(" ")}
            >
              {item.title}
            </div>
            <div className="mt-1 text-[12px] text-white/30">
              {item.subtitle}
            </div>
          </button>
        ))}
      </KeywordRail>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="absolute inset-0 overflow-x-hidden overflow-y-auto text-center"
    >
      <div className="absolute inset-0" />

      <AnimatePresence>
        {phase !== "detail" && (
          <motion.div
            key="principle-overview"
            initial={false}
            animate={{
              opacity: phase === "focus" ? 0 : 1,
              y: phase === "focus" ? -10 : 0,
            }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            className="relative z-10 gap-6 flex min-h-full flex-col items-center justify-center page-gutter pb-24 pt-6 sm:pt-8"
          >
            <div className="w-full min-w-0 max-w-3xl">
              <p className="text-[24px] leading-8 text-white/92">
                <span className="inline-block max-w-full">Crafting space with sound,</span>{" "}
                <span className="inline-block max-w-full">enhancing depth with scenes</span>
              </p>
              <p className="mt-3 break-keep text-[13px] leading-6 text-white/55 sm:mt-4 sm:text-[15px] lg:text-[16px]">
                소리로 공간을 창조하고, 장면으로 깊이를 더하다
              </p>
            </div>

            <div className="mt-8 w-full min-w-0 sm:mt-12 lg:mt-16">
              {renderPrinciples()}
            </div>

            <div className="mt-8 text-[12px] leading-6 subtext sm:mt-12 sm:text-[13px] lg:mt-20 lg:text-[14px]">
              <p className={styles.scrollHint}>좌우로 넘겨 키워드를 선택해 보세요.</p>
              <p>해당 페이지는 음향이 재생됩니다.</p>
            </div>
          </motion.div>
        )}

        {phase === "focus" && selectedPrinciple && (
          <motion.div
            key={`principle-focus-${selectedPrinciple.title}`}
            initial={{
              opacity: 1,
              x: focusOrigin?.x ?? 0,
              y: focusOrigin?.y ?? 0,
            }}
            animate={{
              opacity: 1,
              x: focusOrigin?.centerX ?? 0,
              y: focusOrigin?.centerY ?? 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, ease: [0.4, 0, 0.2, 1] }}
            className="absolute left-0 top-0 z-30"
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: 2.18 }}
                transition={{ duration: 1.05, ease: [0.4, 0, 0.2, 1] }}
                className="text-center"
              >
                <div className="whitespace-nowrap text-[clamp(14px,2.5vw,22px)] leading-none text-white">
                  {selectedPrinciple.title}
                </div>
                <div className="mt-1 text-[12px] text-white/30">
                  {selectedPrinciple.subtitle}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {phase === "detail" && selectedPrinciple && (
          <motion.div
            key={`principle-detail-${selectedPrinciple.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="absolute inset-0 z-10 flex min-h-full w-full flex-col overflow-y-auto page-gutter pb-6"
          >
            <div className="flex shrink-0 flex-col items-center">
              <video
                ref={videoRef}
                key={selectedPrinciple.title}
                src={getVideoUrl(selectedPrinciple)}
                className="aspect-[21/12] max-h-[45svh] w-full rounded-md object-contain sm:max-h-[50svh]"
                autoPlay
                muted={false}
                playsInline
              />

              <div className="mt-5 max-w-[620px] text-center sm:mt-8">
                <h2 className="text-[22px] font-semibold text-white">
                  {selectedPrinciple.title}
                </h2>
                <p className="mt-2 text-[12px] text-white/20">
                  {selectedPrinciple.subtitle}
                </p>
                <div className="mt-6 text-[14px] leading-6 text-white/78">
                  {selectedPrinciple.description.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                {soundBlocked && (
                  <p className="mt-3 text-[11px] text-white/32">
                    브라우저 정책으로 음향이 자동 재생되지 않아 무음으로 재생됩니다.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 w-full min-w-0 shrink-0 pb-6 sm:mt-12">
              {renderPrinciples()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function AboutLeeSlide({ entered, onEntered }: { entered: boolean; onEntered: () => void }) {
  const waterRef = useRef<WaterSurfaceHandle>(null);
  return (
    <section className="absolute inset-0">
      <Image
        src={LEE_ABOUT_BG_SRC}
        alt="Lee personal about background"
        fill
        priority
        className="object-cover"
      />
      <WaterSurfaceWebGL ref={waterRef} backgroundSrc={LEE_ABOUT_BG_SRC} interactive={entered} />
      {!entered && <WaterEntrance onImpact={(x, y) => waterRef.current?.drop(x, y) ?? null} onComplete={onEntered} />}
    </section>
  );
}

export default function About() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(1);
  const mainRef = useRef<HTMLElement>(null);
  const [introBounds, setIntroBounds] = useState<{ top: number; height: number } | null>(null);
  const [leeEntered, setLeeEntered] = useState(false);
  const [direction, setDirection] = useState(1);
  const [allowDrag, setAllowDrag] = useState(false);
  const principleSwipeStart = useRef<{ x: number; y: number } | null>(null);
  const [isPrincipleDetailOpen, setIsPrincipleDetailOpen] = useState(false);

  function goTo(nextIndex: number) {
    setDirection(nextIndex > index ? 1 : -1);
    setIndex(clampIndex(nextIndex));
  }

  function goNext() {
    setDirection(1);
    setIndex((current) => clampIndex(current + 1));
  }

  function goPrev() {
    setDirection(-1);
    setIndex((current) => clampIndex(current - 1));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, video, [contenteditable=true], [data-keyword-rail]")) return;
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrev();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");

    function syncAllowDrag() {
      setAllowDrag(media.matches);
    }

    syncAllowDrag();
    media.addEventListener("change", syncAllowDrag);
    return () => media.removeEventListener("change", syncAllowDrag);
  }, []);

  useLayoutEffect(() => {
    if (index !== 1 || !mainRef.current) return;
    const main = mainRef.current;
    const measure = () => {
      const rect = main.getBoundingClientRect();
      setIntroBounds((previous) => previous?.top === rect.top && previous.height === rect.height
        ? previous : { top: rect.top, height: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [index]);

  const slides = [
    <AboutPrinciplesSlide
      key="principles"
      onDetailChange={setIsPrincipleDetailOpen}
    />,
    <AboutIntroSlide key="intro" />,
    <AboutLeeSlide key="lee-about" entered={leeEntered} onEntered={() => setLeeEntered(true)} />,
  ];
  const exhibitionMode = index !== 1;
  const isFullBleedSlide = index === 2;
  const showSlideDots = !(index === 0 && isPrincipleDetailOpen);

  useEffect(() => {
    if (!exhibitionMode) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [exhibitionMode]);

  return (
    <>
      <Head>
        <title>About | Calmato</title>
      </Head>

      <main
        ref={mainRef}
        className={[
          "overflow-hidden text-white",
          exhibitionMode
            ? "fixed inset-0 z-[60] h-dvh bg-[#0a0a0a]"
            : "relative h-[calc(100svh-120px)] min-h-[420px] md:h-[calc(100svh-144px)]",
        ].join(" ")}
      >
        {exhibitionMode && (
          <div className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between page-gutter py-4 sm:py-6 lg:py-8">
            <Link
              href="/"
              className="relative h-[64px] w-[128px] transition sm:h-[64px] sm:w-[144px] lg:h-[80px] lg:w-[160px] hover:opacity-80"
              aria-label="Calmato Home"
            >
              <Image
                src="/calmato_w_logo@4x.png"
                alt="Calmato Logo"
                fill
                priority
                className="object-contain"
              />
            </Link>

            <button
              type="button"
              onClick={() => goTo(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.035] text-white/62 transition hover:border-white/28 hover:bg-white/[0.08] hover:text-white"
              aria-label="About 메인 페이지로 돌아가기"
            >
              <X size={19} strokeWidth={1.7} />
            </button>
          </div>
        )}

        <div
          className={[
            "absolute inset-x-0 bottom-0 overflow-x-hidden",
            exhibitionMode && !isFullBleedSlide
              ? "top-24 overflow-y-auto sm:top-28 lg:top-36"
              : "top-0 overflow-hidden",
          ].join(" ")}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              style={index === 1 && introBounds ? { top: introBounds.top, height: introBounds.height, bottom: "auto" } : undefined}
              variants={{
                enter: (slideDirection: number) => ({ x: reducedMotion ? 0 : `${slideDirection * 100}%`, opacity: reducedMotion ? 1 : 0 }),
                center: { x: 0, opacity: 1 },
                exit: (slideDirection: number) => ({ x: reducedMotion ? 0 : `${slideDirection * -100}%`, opacity: reducedMotion ? 1 : 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { duration: reducedMotion ? 0 : 0.62, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: reducedMotion ? 0 : 0.55, ease: "easeInOut" },
              }}
              onTouchStart={(event) => {
                principleSwipeStart.current = null;
                if (!allowDrag || index !== 0 || event.touches.length !== 1) return;
                if (event.target instanceof HTMLElement && event.target.closest("[data-keyword-rail], video, button, a")) return;
                const touch = event.touches[0];
                principleSwipeStart.current = { x: touch.clientX, y: touch.clientY };
              }}
              onTouchCancel={() => { principleSwipeStart.current = null; }}
              onTouchEnd={(event) => {
                const start = principleSwipeStart.current;
                principleSwipeStart.current = null;
                if (!start || event.touches.length || !event.changedTouches[0]) return;
                const touch = event.changedTouches[0];
                const dx = touch.clientX - start.x;
                const dy = touch.clientY - start.y;
                if (Math.abs(dx) <= 80 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
                if (dx < 0) goNext();
                else goPrev();
              }}
              drag={allowDrag && index !== 0 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.08}
              dragMomentum={false}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) goNext();
                if (info.offset.x > 80) goPrev();
              }}
              className={[
                "fixed inset-x-0 bottom-0",
                index === 1 ? "top-[120px] md:top-[144px]" : index === 0 ? "top-24 sm:top-28 lg:top-36" : "top-0",
                index === 0 ? "touch-auto" : "touch-pan-y",
                allowDrag && index !== 0 ? "cursor-grab active:cursor-grabbing" : "",
              ].join(" ")}
            >
              {slides[index]}
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={goPrev}
          className={[
            "group absolute left-0 z-20 hidden w-28 items-center justify-start pl-5 lg:flex",
            exhibitionMode && !isFullBleedSlide
              ? "bottom-0 top-24 sm:top-28 lg:top-36"
              : "bottom-0 top-0",
          ].join(" ")}
          aria-label="이전 About 슬라이드"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/20 text-white/0 opacity-0 backdrop-blur-sm transition duration-200 group-hover:text-white/58 group-hover:opacity-100 hover:border-white/24 hover:text-white">
            <ChevronLeft size={22} strokeWidth={1.6} />
          </span>
        </button>
        <button
          type="button"
          onClick={goNext}
          className={[
            "group absolute right-0 z-20 hidden w-28 items-center justify-end pr-5 lg:flex",
            exhibitionMode && !isFullBleedSlide
              ? "bottom-0 top-24 sm:top-28 lg:top-36"
              : "bottom-0 top-0",
          ].join(" ")}
          aria-label="다음 About 슬라이드"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/20 text-white/0 opacity-0 backdrop-blur-sm transition duration-200 group-hover:text-white/58 group-hover:opacity-100 hover:border-white/24 hover:text-white">
            <ChevronRight size={22} strokeWidth={1.6} />
          </span>
        </button>

        {showSlideDots && (
          <nav
            className="absolute bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-40 sm:bottom-6 lg:bottom-8 flex -translate-x-1/2 items-center gap-1"
            aria-label="About 슬라이드 탐색"
          >
            {Array.from({ length: SLIDE_COUNT }).map((_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                onClick={() => goTo(dotIndex)}
                className="group flex h-11 min-w-11 touch-manipulation items-center justify-center px-2"
                aria-label={`About ${dotIndex + 1}번째 슬라이드로 이동`}
                aria-current={dotIndex === index}
              >
                <span
                  className={[
                    "block h-2 rounded-full transition-all",
                    dotIndex === index
                      ? "w-8 bg-white/86"
                      : "w-2 bg-white/28 group-hover:bg-white/48",
                  ].join(" ")}
                />
              </button>
            ))}
          </nav>
        )}
      </main>
    </>
  );
}
