import { ArrowLeft, ChevronLeft, ChevronRight, Download, ImageIcon, Info, Search, X } from "lucide-react";
import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import detailStyles from "@/styles/wallpaperDetail.module.css";

type Wallpaper = {
  id?: number | string;
  image_path?: string | null;
  imagePath?: string | null;
  path?: string | null;
  storage_path?: string | null;
  title?: string | null;
  name?: string | null;
  subtitle?: string | null;
  description?: string | null;
  [key: string]: unknown;
};

type FolderFilter = "all" | "created" | "taken";

const WALLPAPERS_BUCKET = "wallpapers";
const folderFilters: { value: FolderFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "created", label: "제작 이미지" },
  { value: "taken", label: "직접 촬영" },
];

const labelMap: Record<string, string> = {
  id: "ID",
  title: "제목",
  name: "이름",
  subtitle: "부제",
  description: "설명",
  image_path: "이미지 경로",
  imagePath: "이미지 경로",
  path: "이미지 경로",
  storage_path: "이미지 경로",
  resolution: "해상도",
  type: "형식",
  file_format: "파일 형식",
  format: "파일 형식",
  color_mode: "색상 모드",
  color_profile: "색상 프로필",
  production_method: "제작 방식",
  method: "제작 방식",
  created_at: "등록일",
  updated_at: "수정일",
};

const hiddenDetailKeys = new Set([
  "id",
  "title",
  "name",
  "subtitle",
  "description",
  "image_path",
  "imagePath",
  "path",
  "storage_path",
  "created_at",
  "width",
  "height",
]);

function getWallpaperUrl(path?: string | null) {
  if (!path) return "";

  const { data } = supabase.storage.from(WALLPAPERS_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

function getWallpaperPath(wallpaper: Wallpaper | null) {
  return wallpaper?.image_path ?? wallpaper?.imagePath ?? wallpaper?.path ?? wallpaper?.storage_path ?? null;
}

function getWallpaperTitle(wallpaper: Wallpaper | null) {
  if (!wallpaper) return "Wallpaper";
  const path = getWallpaperPath(wallpaper);

  return String(
    wallpaper.title ??
      wallpaper.name ??
      wallpaper.subtitle ??
      path?.split("/").pop()?.replace(/\.[^.]+$/, "") ??
      "Wallpaper"
  );
}

function getFolder(path?: string | null): FolderFilter {
  if (path?.startsWith("created/")) return "created";
  if (path?.startsWith("taken/")) return "taken";
  return "all";
}

function formatValue(value: unknown) {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(value));
  }

  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);

  return String(value);
}

function formatLabel(key: string) {
  return labelMap[key] ?? key.replace(/_/g, " ");
}

function getDownloadName(path: string) {
  return path.split("/").pop() ?? "calmato-wallpaper.jpg";
}

function getOriginText(path?: string | null) {
  const folder = getFolder(path);

  if (folder === "created") {
    return 'Calmato에서 AI를 활용하여 제작한 이미지입니다.';
  }

  if (folder === "taken") {
    return 'Calmato에서 직접 촬영한 이미지입니다.';
  }

  return "Calmato에서 제작한 이미지입니다.";
}

function matchesSearch(wallpaper: Wallpaper, query: string) {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return true;

  const title = String(wallpaper.title ?? wallpaper.name ?? "").toLowerCase();
  const subtitle = String(wallpaper.subtitle ?? "").toLowerCase();

  return title.includes(keyword) || subtitle.includes(keyword);
}

function WallpaperDetail({ wallpapers, initialWallpaper, onClose }: { wallpapers: Wallpaper[]; initialWallpaper: Wallpaper; onClose: () => void }) {
  const [index, setIndex] = useState(() => Math.max(0, wallpapers.findIndex((item) => getWallpaperPath(item) === getWallpaperPath(initialWallpaper))));
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const wallpaper = wallpapers[index];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const infoId = useId();
  const infoRef = useRef<HTMLDivElement>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [stage, setStage] = useState<"preview" | "consent" | "saved">("preview");
  const [accepted, setAccepted] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const busyRef = useRef(false);
  const path = getWallpaperPath(wallpaper);
  const [imageSize, setImageSize] = useState<{ path: string | null; ratio: number } | null>(null);
  const imageRatio = imageSize?.path === path ? imageSize.ratio : 16 / 9;
  const title = getWallpaperTitle(wallpaper);
  const resolution = formatValue(wallpaper.resolution) ??
    (wallpaper.width && wallpaper.height ? `${wallpaper.width} × ${wallpaper.height}` : null);
  const details = Object.entries(wallpaper).filter(([key, value]) =>
    key !== "resolution" && !hiddenDetailKeys.has(key) && formatValue(value) !== null
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, [stage]);

  useEffect(() => {
    if (!infoOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !infoRef.current?.contains(event.target)) setInfoOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [infoOpen]);

  function navigate(offset: number) {
    const next = index + offset;
    if (stage !== "preview" || busyRef.current || next < 0 || next >= wallpapers.length) return;
    setDirection(offset);
    setIndex(next);
    setImageFailed(false);
    setInfoOpen(false);
    setAccepted(false);
    setError(null);
  }

  async function download() {
    if (!path || !accepted || busyRef.current || stage !== "consent") return;
    busyRef.current = true;
    setDownloading(true);
    setError(null);
    try {
      const { data, error: downloadError } = await supabase.storage.from(WALLPAPERS_BUCKET).download(path);
      if (downloadError || !data) throw downloadError;
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = getDownloadName(path);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStage("saved");
      setAccepted(false);
    } catch {
      setError("다운로드하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      busyRef.current = false;
      setDownloading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (stage !== "preview" || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable=true]")) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          navigate(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onCancel={(event) => { event.preventDefault(); if (infoOpen) setInfoOpen(false); else if (!busyRef.current) onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget && !busyRef.current) onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none overflow-y-auto border-0 bg-black p-0 text-white backdrop:bg-black"
    >
      <div className="mx-auto flex min-h-full w-full flex-col" aria-busy={downloading}>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-black/95 px-4 py-3 backdrop-blur sm:px-6">
          <h2 aria-live="polite" id={titleId} ref={headingRef} tabIndex={-1} className={stage === "preview" ? "sr-only" : "min-w-0 break-words text-base font-medium outline-none"}>
            {stage === "consent" ? "다운로드 안내" : stage === "saved" ? "다운로드 시작" : title}
          </h2>
          {stage === "preview" && <p aria-live="polite" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[11px] tracking-[0.16em] tabular-nums text-white/40">{String(index + 1).padStart(2, "0")} <span className="px-2 text-white/20">/</span> {String(wallpapers.length).padStart(2, "0")}</p>}
          <button type="button" onClick={onClose} disabled={downloading} aria-label="상세 보기 닫기" className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/65 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40"><X size={20} /></button>
        </header>

        {stage === "preview" ? (
          <div className={detailStyles.preview}>
            <figure className={detailStyles.artwork} style={{ "--artwork-ratio": imageRatio } as CSSProperties}>
            <div className={detailStyles.viewer}>
              <AnimatePresence initial={false} mode="wait" custom={direction}>
                <motion.div
                  key={path}
                  custom={direction}
                  variants={{
                    enter: (value: number) => ({ opacity: reduceMotion ? 1 : 0, x: reduceMotion ? 0 : value * 18 }),
                    center: { opacity: 1, x: 0 },
                    exit: (value: number) => ({ opacity: reduceMotion ? 1 : 0, x: reduceMotion ? 0 : value * -18 }),
                  }}
                  initial="enter" animate="center" exit="exit"
                  transition={{ duration: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
                  className="flex w-full items-center justify-center"
                >
                  {imageFailed ? <p role="status" className="p-8 text-sm text-white/60">미리보기를 불러오지 못했습니다. 다운로드는 이용할 수 있습니다.</p> : (
                    <img src={getWallpaperUrl(path)} alt={title} onLoad={(event) => { const image = event.currentTarget; if (image.naturalWidth && image.naturalHeight) setImageSize({ path, ratio: image.naturalWidth / image.naturalHeight }); }} onError={() => setImageFailed(true)} draggable={false} className={detailStyles.image} />
                  )}
                </motion.div>
              </AnimatePresence>
              <button type="button" onClick={() => navigate(-1)} disabled={index === 0} aria-label="이전 사진" className={`${detailStyles.previous} ${detailStyles.navigation}`}><ChevronLeft size={30} strokeWidth={1.5} /></button>
              <button type="button" onClick={() => navigate(1)} disabled={index === wallpapers.length - 1} aria-label="다음 사진" className={`${detailStyles.next} ${detailStyles.navigation}`}><ChevronRight size={30} strokeWidth={1.5} /></button>
            </div>
            <figcaption className={detailStyles.caption}>
              <div className={detailStyles.identity}>
                <div className="min-w-0">
                  <h3 className={detailStyles.title} title={title}>{title}</h3>
                  {wallpaper.subtitle && <p className={detailStyles.subtitle} title={String(wallpaper.subtitle)}>{String(wallpaper.subtitle)}</p>}
                </div>
                {resolution && <p className={detailStyles.resolution}>{resolution}</p>}
              </div>
              <div className={detailStyles.actions}>
                {(details.length > 0 || wallpaper.description) && (
                  <div ref={infoRef} className={detailStyles.infoAnchor}>
                    <button type="button" aria-label="파일 상세 정보" aria-expanded={infoOpen} aria-controls={infoId} onClick={() => setInfoOpen((value) => !value)} className={detailStyles.infoButton}><Info size={19} strokeWidth={1.5} /></button>
                    {infoOpen && <section id={infoId} aria-label="파일 상세 정보" className={detailStyles.infoPanel}>
                      <h4 className="mb-4 text-sm font-medium text-white/85">파일 정보</h4>
                      {wallpaper.description && <p className="mb-4 whitespace-pre-line break-words text-sm leading-6 text-white/65">{String(wallpaper.description)}</p>}
                      <dl className="grid gap-3 text-xs text-white/55">
                        {details.map(([key, value]) => <div key={key} className="grid grid-cols-[80px_minmax(0,1fr)] gap-3"><dt>{formatLabel(key)}</dt><dd className="text-white/80 [overflow-wrap:anywhere]">{formatValue(value)}</dd></div>)}
                      </dl>
                    </section>}
                  </div>
                )}
                <button type="button" onClick={() => { setInfoOpen(false); setAccepted(false); setStage("consent"); }} className={detailStyles.downloadButton}><Download size={17} /> 다운로드</button>
              </div>
            </figcaption>
            </figure>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-xl space-y-5 p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:p-8">
            {stage === "consent" ? (
              <>
                <button type="button" disabled={downloading} onClick={() => { setStage("preview"); setError(null); setAccepted(false); }} className="flex min-h-11 items-center gap-2 text-sm text-white/60 hover:text-white disabled:opacity-40"><ArrowLeft size={16} /> 사진으로 돌아가기</button>
                <p className="break-words text-sm text-white/55">{title}</p>
                <p className="flex items-start gap-3 text-sm leading-7 text-white/80"><Info size={20} className="mt-1 shrink-0" /><span>{getOriginText(path)} 개인 감상 및 소장 목적으로만 저장할 수 있으며, 상업적 사용, 재판매, 재배포, 무단 수정 및 2차 가공은 허용되지 않습니다.</span></p>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-6 text-white/80"><input type="checkbox" checked={accepted} disabled={downloading} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-white" />위 안내 사항을 확인했으며, 이에 동의합니다.</label>
                {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
                <button type="button" disabled={!accepted || downloading} onClick={download} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"><Download size={17} />{downloading ? "다운로드 중..." : "동의하고 다운로드"}</button>
              </>
            ) : (
              <>
                <p role="status" className="text-sm leading-7 text-white/80">다운로드를 시작했습니다. 브라우저의 다운로드 목록을 확인해 주세요.</p>
                <button type="button" onClick={onClose} className="min-h-11 w-full rounded-lg bg-white px-5 text-sm font-medium text-black">목록으로 돌아가기</button>
              </>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

export default function ThumbnailsView() {
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [selected, setSelected] = useState<Wallpaper | null>(null);
  const [folderFilter, setFolderFilter] = useState<FolderFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const { data, error: loadError } = await supabase.from("wallpapers").select("*");
        if (loadError) throw loadError;
        if (!cancelled) setWallpapers(((data ?? []) as Wallpaper[]).filter((row) => getWallpaperPath(row)));
      } catch {
        if (!cancelled) setError("이미지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [attempt]);

  const visibleWallpapers = useMemo(() => wallpapers.filter((wallpaper) =>
    (folderFilter === "all" || getFolder(getWallpaperPath(wallpaper)) === folderFilter) && matchesSearch(wallpaper, searchQuery)
  ), [wallpapers, folderFilter, searchQuery]);

  return (
    <section className="space-y-6" aria-label="이미지 아카이브">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="이미지 분류" className="flex flex-wrap gap-1 rounded-xl bg-white/[0.035] p-1">
          {folderFilters.map(({ value, label }) => <button key={value} type="button" aria-pressed={folderFilter === value} onClick={() => setFolderFilter(value)} className={`min-h-11 rounded-lg px-3 text-sm transition sm:px-4 ${folderFilter === value ? "bg-white/12 text-white" : "text-white/50 hover:bg-white/5 hover:text-white/80"}`}>{label}</button>)}
        </div>
        <div className="relative w-full sm:max-w-[320px]">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input type="search" aria-label="이미지 제목 또는 부제목 검색" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="제목, 부제목 검색" className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-10 pr-10 text-base text-white/85 outline-none placeholder:text-white/35 focus:border-white/40 sm:text-sm" />
          {searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="검색어 지우기" className="absolute right-0 top-0 flex h-11 w-9 items-center justify-center text-white/60"><X size={16} /></button>}
        </div>
      </div>
      <p aria-live="polite" className="text-xs text-white/45">{loading ? "이미지를 불러오는 중…" : `${visibleWallpapers.length}개의 이미지`}</p>
      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4" aria-hidden="true">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-video animate-pulse rounded-lg bg-white/5 motion-reduce:animate-none" />)}</div>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-white/10 p-6 text-center"><p className="text-sm text-white/65">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-3 min-h-11 rounded-lg bg-white/10 px-4 text-sm">다시 시도</button></div>
      ) : visibleWallpapers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 px-5 py-12 text-center">
          <ImageIcon size={24} className="mx-auto mb-3 text-white/30" aria-hidden="true" />
          <p className="text-sm text-white/65">{wallpapers.length ? "조건에 맞는 이미지가 없습니다." : "등록된 이미지가 없습니다."}</p>
          {wallpapers.length > 0 && <button type="button" onClick={() => { setFolderFilter("all"); setSearchQuery(""); }} className="mt-3 min-h-11 px-4 text-sm text-white/80 underline underline-offset-4">검색·필터 초기화</button>}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
          {visibleWallpapers.map((wallpaper) => {
            const path = getWallpaperPath(wallpaper);
            const title = getWallpaperTitle(wallpaper);
            return <button key={String(wallpaper.id ?? path)} type="button" aria-label={`${title} 상세 보기`} aria-haspopup="dialog" onClick={(event) => { openerRef.current = event.currentTarget; setSelected(wallpaper); }} className="group min-w-0 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <div className="relative aspect-video overflow-hidden rounded-lg bg-white/5 ring-1 ring-inset ring-white/10">
                <img src={getWallpaperUrl(path)} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-2 pb-2 pt-6 md:px-3 md:pb-3 md:pt-9">
                  <p className="truncate text-[13px] font-medium leading-snug text-white md:text-sm" title={title}>{title}</p>
                  {wallpaper.subtitle && <p className="mt-1 hidden truncate text-xs leading-snug text-white/75 md:block">{String(wallpaper.subtitle)}</p>}
                </div>
              </div>
            </button>;
          })}
        </div>
      )}
      {selected && <WallpaperDetail wallpapers={visibleWallpapers} initialWallpaper={selected} onClose={() => { setSelected(null); openerRef.current?.focus({ preventScroll: true }); }} />}
    </section>
  );
}
