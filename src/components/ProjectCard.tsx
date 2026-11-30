import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'motion/react';
import { Project } from '../constants';
import { ExternalLink, Github, ArrowRight, ArrowUpRight, Layers, CheckCircle2, Globe, Activity } from 'lucide-react';
import { HoverPreviewTooltip } from './HoverPreviewTooltip';
import { playHoverSound } from '../lib/sounds';
import { cn } from '../lib/utils';

export type ProjectLayoutVariant = 'wide-left' | 'wide-right' | 'compact' | 'full';

interface ProjectCardProps {
  project: Project;
  index: number;
  rankNumber: number;
  onClick: () => void;
  highlightedTag?: string | null;
  instantReveal?: boolean;
  activeFilterId?: string;
  layoutVariant?: ProjectLayoutVariant;
  viewMode?: 'grid' | 'list';
}

const isTagMatchedByFilter = (tag: string, filterId?: string): boolean => {
  if (!filterId || filterId === 'all') return false;
  switch (filterId) {
    case 'react':
      return /react/i.test(tag);
    case 'nextjs':
      return /next\.js/i.test(tag);
    case 'typescript':
      return /typescript/i.test(tag);
    case 'javascript':
      return /javascript|vanilla js|html5 canvas/i.test(tag);
    case 'tailwind':
      return /tailwind/i.test(tag);
    case 'zustand':
      return /zustand/i.test(tag);
    case 'framer':
      return /framer motion/i.test(tag);
    case 'firebase':
      return /firebase|firestore/i.test(tag);
    case 'apis':
      return /api|axios|postman/i.test(tag);
    default:
      return false;
  }
};

const getCleanHostname = (url?: string): string | null => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const path = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname.replace(/\/$/, '') : '';
    return `${parsed.hostname.replace(/^www\./, '')}${path}`;
  } catch {
    return null;
  }
};

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  rankNumber,
  onClick,
  highlightedTag,
  instantReveal = false,
  activeFilterId,
  layoutVariant = 'compact',
  viewMode = 'grid',
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isIntersected, setIsIntersected] = useState(instantReveal);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const formattedRank = String(rankNumber).padStart(2, '0');
  const isList = viewMode === 'list';
  const isWide = !isList && (layoutVariant === 'wide-left' || layoutVariant === 'wide-right' || layoutVariant === 'full');
  const isReversedWide = !isList && layoutVariant === 'wide-right';
  const liveHost = getCleanHostname(project.link);

  React.useEffect(() => {
    if (instantReveal) {
      setIsIntersected(true);
      return;
    }
    if (!cardRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersected(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(cardRef.current);

    return () => {
      observer.disconnect();
    };
  }, [instantReveal]);

  // Motion values for 3D rotation tracking
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Motion values for actual cursor coordinates (glow spotlight)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const tiltRange = isList ? 2.2 : isWide ? 3.2 : 4.8;
  const rotateX = useTransform(y, [-0.5, 0.5], [tiltRange, -tiltRange]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-tiltRange, tiltRange]);

  const springConfig = { damping: 24, stiffness: 260, mass: 0.55 };
  const smoothRotateX = useSpring(rotateX, springConfig);
  const smoothRotateY = useSpring(rotateY, springConfig);
  const smoothScale = useSpring(useMotionValue(1), springConfig);
  const smoothY = useSpring(useMotionValue(0), springConfig);

  const supportsHover =
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !supportsHover) return;

    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const normX = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / width - 0.5));
    const normY = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / height - 0.5));

    x.set(normX);
    y.set(normY);

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  const handleMouseEnter = () => {
    playHoverSound();
    if (!supportsHover) return;
    smoothScale.set(isList ? 1.005 : 1.01);
    smoothY.set(-4);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    smoothScale.set(1);
    smoothY.set(0);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(16, 185, 129, 0.11), transparent 82%)`;

  const hasActiveHighlight = !!highlightedTag;
  const isMatching = highlightedTag ? project.tags.includes(highlightedTag) : false;

  const orderedTags = React.useMemo(() => {
    if (!activeFilterId || activeFilterId === 'all') return project.tags;
    const matched = project.tags.filter((t) => isTagMatchedByFilter(t, activeFilterId));
    const rest = project.tags.filter((t) => !isTagMatchedByFilter(t, activeFilterId));
    return [...matched, ...rest];
  }, [project.tags, activeFilterId]);

  const visibleTags = orderedTags.slice(0, isList ? 5 : 4);
  const remainingTagCount = Math.max(0, orderedTags.length - visibleTags.length);

  const entranceDelay = instantReveal ? Math.min(index * 0.035, 0.14) : index * 0.08;
  const isVisible = isIntersected || instantReveal;

  const gridSpanClass = isList
    ? ''
    : layoutVariant === 'full'
      ? 'md:col-span-2 lg:col-[span_20/span_20]'
      : isWide
        ? 'md:col-span-2 lg:col-[span_13/span_13]'
        : 'md:col-span-1 lg:col-[span_7/span_7]';

  const isEditorialPhoto = project.image.includes('images.unsplash.com');

  const renderThumbnail = (extraClassName?: string) => (
    <div
      onClick={onClick}
      className={cn(
        'relative rounded-[16px] overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-white/[0.1] shrink-0 group-hover:border-emerald-500/40 dark:group-hover:border-emerald-400/35 transition-colors flex flex-col shadow-xs',
        extraClassName
      )}
    >
      {/* Production Live Domain Bar */}
      {liveHost && !isList && (
        <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-neutral-50/95 dark:bg-neutral-950/95 border-b border-neutral-200/70 dark:border-white/[0.06] shrink-0">
          <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-neutral-500 dark:text-neutral-400 min-w-0">
            <Globe size={11} className="text-emerald-500 shrink-0" />
            <span className="truncate">{liveHost}</span>
          </div>
          {isWide && (
            <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
              Live Production
            </span>
          )}
        </div>
      )}

      <div className="relative w-full aspect-[16/10] overflow-hidden bg-neutral-100 dark:bg-neutral-900">
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-neutral-100 via-neutral-200/60 to-neutral-100 dark:from-neutral-900 dark:via-neutral-800/60 dark:to-neutral-900" />
        )}

        {!imgError ? (
          <img
            src={project.image}
            alt={`${project.title} production interface`}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={cn(
              'relative z-[1] w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] brightness-[1.03] contrast-[1.02]',
              isEditorialPhoto ? 'object-center' : 'object-top'
            )}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-neutral-100 via-neutral-50 to-emerald-500/10 dark:from-neutral-900 dark:via-neutral-950 dark:to-emerald-500/10">
            <Layers size={24} className="text-emerald-500/70 mb-2" />
            <span className="font-serif text-base font-bold text-neutral-800 dark:text-neutral-200">
              {project.title}
            </span>
            <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 mt-1">
              {project.category}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 z-[2] ring-1 ring-inset ring-black/5 dark:ring-white/10" />

        {/* Measured gradient contrast scrim on hover */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-neutral-950/80 via-neutral-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
          <span className="text-[11px] font-mono font-semibold text-white tracking-wide flex items-center gap-1.5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <span>Inspect Case Study</span>
            <ArrowUpRight size={13} className="text-emerald-400" />
          </span>
          <span className="text-[11px] font-mono font-bold tabular-nums text-emerald-400 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            No. {formattedRank}
          </span>
        </div>
      </div>
    </div>
  );

  const renderRankAndMeta = () => (
    <div className="flex items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-3 min-w-0">
        {/* Animated Editorial Rank Number */}
        <div className="overflow-hidden shrink-0">
          <motion.span
            initial={{ y: 18, opacity: 0 }}
            animate={isVisible ? { y: 0, opacity: 1 } : { y: 18, opacity: 0 }}
            transition={{ duration: 0.45, delay: entranceDelay + 0.06, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'block font-serif italic font-bold tabular-nums leading-none transition-colors duration-200',
              rankNumber === 1
                ? 'text-2xl sm:text-[30px] text-emerald-600 dark:text-emerald-400'
                : 'text-2xl sm:text-[26px] text-neutral-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400'
            )}
          >
            {formattedRank}
          </motion.span>
        </div>

        {/* Animated hairline accent rule */}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={isVisible ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.5, delay: entranceDelay + 0.12, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'h-[1.5px] w-6 origin-left shrink-0 transition-transform duration-300 group-hover:scale-x-125',
            rankNumber === 1
              ? 'bg-emerald-500'
              : 'bg-neutral-300 dark:bg-white/20 group-hover:bg-emerald-500'
          )}
          aria-hidden="true"
        />

        {/* Clean Unboxed Metadata */}
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
          <span className="font-semibold text-neutral-700 dark:text-neutral-300 truncate">
            {project.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums shrink-0">{project.date}</span>
        </div>
      </div>

      {isWide && !isList && (
        <span className="hidden sm:inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 shrink-0 whitespace-nowrap">
          {rankNumber === 1 ? 'Flagship Build' : 'Featured Case Study'}
        </span>
      )}
    </div>
  );

  const renderBodyAndTags = (hideHighlights = false) => (
    <div onClick={onClick} className="flex-1 mb-4">
      {project.role && (
        <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 mb-1.5 truncate">
          {project.role}
        </p>
      )}

      <h3
        className={cn(
          'font-serif font-bold text-neutral-950 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors duration-200 leading-tight mb-2',
          isWide || isList ? 'text-2xl md:text-[26px]' : 'text-xl'
        )}
      >
        {project.title}
      </h3>

      <p
        className={cn(
          'text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed mb-3.5',
          isWide && !isList ? 'line-clamp-3' : 'line-clamp-2'
        )}
      >
        {project.description}
      </p>

      {/* Production Deliverables List on 65% / Full Wide Cards (when inline) */}
      {!hideHighlights && isWide && !isList && project.highlights && project.highlights.length > 0 && (
        <ul className="space-y-1.5 mb-4">
          {project.highlights.slice(0, 3).map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs text-neutral-700 dark:text-neutral-300 leading-snug"
            >
              <CheckCircle2
                size={13}
                className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
        {visibleTags.map((tag, idx) => {
          const isMatched =
            highlightedTag === tag || isTagMatchedByFilter(tag, activeFilterId);
          return (
            <React.Fragment key={tag}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                  ·
                </span>
              )}
              <span
                className={cn(
                  isMatched && 'text-emerald-600 dark:text-emerald-400 font-semibold'
                )}
              >
                {tag}
              </span>
            </React.Fragment>
          );
        })}
        {remainingTagCount > 0 && (
          <>
            <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
              ·
            </span>
            <span className="tabular-nums text-neutral-400 dark:text-neutral-500">
              +{remainingTagCount}
            </span>
          </>
        )}
      </div>
    </div>
  );

  const renderMetrics = (extraClassName?: string, boxed = false) =>
    project.metrics &&
    project.metrics.length > 0 && (
      <div
        onClick={onClick}
        className={cn(
          boxed
            ? 'rounded-xl bg-neutral-50/90 dark:bg-white/[0.025] border border-neutral-200/70 dark:border-white/[0.07] px-3 py-2.5 flex flex-col justify-between'
            : 'grid grid-cols-3 divide-x divide-neutral-200/70 dark:divide-white/[0.07] border-y border-neutral-200/70 dark:border-white/[0.07] py-2.5 mb-3 items-center',
          extraClassName
        )}
      >
        {boxed && (
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <Layers size={11} className="text-emerald-500 shrink-0" />
              <span>Benchmarks</span>
            </span>
            <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              Core Vitals
            </span>
          </div>
        )}
        <div
          className={cn(
            boxed
              ? 'grid grid-cols-3 divide-x divide-neutral-200/70 dark:divide-white/[0.07] items-center'
              : 'contents'
          )}
        >
          {project.metrics.slice(0, 3).map((metric, i) => (
            <div key={i} className="text-center overflow-hidden px-1.5 flex flex-col justify-center">
              <span
                className={cn(
                  'font-mono font-bold text-emerald-600 dark:text-emerald-400 leading-none tabular-nums truncate',
                  boxed ? 'text-xs sm:text-[13px]' : 'text-[13px] sm:text-[15px]'
                )}
              >
                {metric.value}
              </span>
              <span
                className={cn(
                  'truncate block',
                  boxed
                    ? 'text-[8.5px] sm:text-[9px] font-medium text-neutral-500 dark:text-neutral-400 mt-1'
                    : 'text-[9px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mt-1.5'
                )}
                title={metric.label}
              >
                {metric.label.replace('Lighthouse', '').trim()}
              </span>
            </div>
          ))}
        </div>
      </div>
    );

  const renderImpactMetrics = (extraClassName?: string) => (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl bg-neutral-50/90 dark:bg-white/[0.025] border border-neutral-200/70 dark:border-white/[0.07] px-3 py-2.5 mb-3 flex flex-col justify-between',
        extraClassName
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          <Activity size={11} className="text-emerald-500 shrink-0" />
          <span>Impact Metrics</span>
        </span>
        <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
          Production Telemetry
        </span>
      </div>

      <div className="grid grid-cols-3 divide-x divide-neutral-200/70 dark:divide-white/[0.07] items-center">
        <div className="pr-2 text-center overflow-hidden">
          <span className="block text-xs sm:text-[13px] font-mono font-bold text-neutral-900 dark:text-white leading-none tabular-nums truncate">
            {project.impactMetrics.linesOfCode}
          </span>
          <span className="block text-[8.5px] sm:text-[9px] font-medium text-neutral-500 dark:text-neutral-400 mt-1 truncate">
            Lines of Code
          </span>
        </div>

        <div className="px-2 text-center overflow-hidden">
          <span className="block text-xs sm:text-[13px] font-mono font-bold text-neutral-900 dark:text-white leading-none tabular-nums truncate">
            {project.impactMetrics.avgResponseTime}
          </span>
          <span className="block text-[8.5px] sm:text-[9px] font-medium text-neutral-500 dark:text-neutral-400 mt-1 truncate">
            Avg Response Time
          </span>
        </div>

        <div className="pl-2 text-center overflow-hidden">
          <span className="block text-xs sm:text-[13px] font-mono font-bold text-emerald-600 dark:text-emerald-400 leading-none tabular-nums truncate">
            {project.impactMetrics.deploymentUptime}
          </span>
          <span className="block text-[8.5px] sm:text-[9px] font-medium text-neutral-500 dark:text-neutral-400 mt-1 truncate">
            Deployment Uptime
          </span>
        </div>
      </div>
    </div>
  );

  const renderActions = () => (
    <div className="flex items-center justify-between gap-3 pt-1">
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-1.5 text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer group/btn whitespace-nowrap min-h-[36px]"
      >
        <span>Read Case Study</span>
        <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
      </button>

      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        {project.githubLink && (
          <HoverPreviewTooltip project={project} isGithub={true}>
            <a
              href={project.githubLink}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-neutral-100/80 hover:bg-neutral-200/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.1] text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white flex items-center justify-center transition-all border border-neutral-200/60 dark:border-white/[0.08] shrink-0"
              title="Browse Source Repository"
              aria-label={`Browse ${project.title} source repository`}
            >
              <Github size={14} />
            </a>
          </HoverPreviewTooltip>
        )}

        {project.link && (
          <HoverPreviewTooltip project={project}>
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className={cn(
                'flex items-center justify-center transition-all border shrink-0 whitespace-nowrap',
                isWide && !isList
                  ? 'h-9 px-3.5 rounded-full gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 border-emerald-500 text-xs font-bold shadow-sm shadow-emerald-500/20'
                  : 'w-9 h-9 rounded-full bg-emerald-500/10 hover:bg-emerald-500 text-emerald-700 hover:text-neutral-950 dark:bg-emerald-500/10 dark:hover:bg-emerald-500 dark:text-emerald-400 dark:hover:text-neutral-950 border-emerald-500/25'
              )}
              title="Open Live Website"
              aria-label={`Open ${project.title} live website`}
            >
              {isWide && !isList && <span>Live App</span>}
              <ExternalLink size={13} />
            </a>
          </HoverPreviewTooltip>
        )}
      </div>
    </div>
  );

  return (
    <motion.div
      ref={cardRef}
      initial={instantReveal ? { opacity: 0, y: 14 } : { opacity: 0, scale: 0.97, y: 28 }}
      animate={isVisible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.97, y: 28 }}
      transition={
        instantReveal
          ? { duration: 0.2, delay: entranceDelay, ease: [0.16, 1, 0.3, 1] }
          : { duration: 0.55, delay: entranceDelay, ease: [0.16, 1, 0.3, 1] }
      }
      whileTap={{ scale: 0.99 }}
      style={{
        transformPerspective: 1000,
        rotateX: smoothRotateX,
        rotateY: smoothRotateY,
        scale: smoothScale,
        y: smoothY,
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative cursor-pointer bg-white dark:bg-neutral-900/25 p-5 sm:p-6 rounded-[24px] border transition-[border-color,box-shadow,opacity] duration-300 shadow-sm select-none flex flex-col',
        gridSpanClass,
        !hasActiveHighlight
          ? 'border-neutral-200/80 dark:border-white/[0.07] hover:border-emerald-500/35 dark:hover:border-emerald-500/30 hover:shadow-[0_24px_50px_-12px_rgba(16,185,129,0.10)] dark:hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.5)]'
          : isMatching
            ? 'border-emerald-500/70 dark:border-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.15)] ring-2 ring-emerald-500/20 z-10'
            : 'border-neutral-200/40 dark:border-white/[0.02] opacity-35 dark:opacity-25'
      )}
      id={`project-card-${project.id}`}
    >
      {/* Spotlight & Glare clipped container (separate from preserve-3d root) */}
      <div className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden z-10">
        <motion.div
          className="absolute -inset-px rounded-[24px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: spotlightBg }}
        />
        <div className="absolute top-[-50%] bottom-[-50%] w-[45%] -translate-x-full rotate-[25deg] bg-gradient-to-r from-transparent via-white/25 dark:via-emerald-400/[0.08] to-transparent transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:translate-x-[300%]" />
      </div>

      <div
        className="w-full h-full relative z-20 flex flex-col justify-between flex-1"
      >
        {isList ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
            {/* Editorial Rank Column */}
            <div className="lg:col-span-1 flex lg:flex-col items-center lg:items-start justify-between lg:justify-center gap-2">
              <div className="overflow-hidden">
                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  animate={isVisible ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
                  transition={{ duration: 0.45, delay: entranceDelay + 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    'block font-serif italic font-bold tabular-nums leading-none transition-colors duration-200',
                    rankNumber === 1
                      ? 'text-3xl lg:text-4xl text-emerald-600 dark:text-emerald-400'
                      : 'text-3xl lg:text-4xl text-neutral-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400'
                  )}
                >
                  {formattedRank}
                </motion.span>
              </div>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={isVisible ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.5, delay: entranceDelay + 0.12, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  'h-[1.5px] w-8 origin-left transition-transform duration-300 group-hover:scale-x-125',
                  rankNumber === 1 ? 'bg-emerald-500' : 'bg-neutral-300 dark:bg-white/20 group-hover:bg-emerald-500'
                )}
                aria-hidden="true"
              />
            </div>

            {/* Preview Frame */}
            <div className="lg:col-span-4">{renderThumbnail('mb-0')}</div>

            {/* Details & Metrics */}
            <div className="lg:col-span-7 flex flex-col justify-between h-full">
              <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400 mb-2">
                <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.date}</span>
              </div>
              {renderBodyAndTags()}
              {renderMetrics()}
              {renderImpactMetrics()}
              {renderActions()}
            </div>
          </div>
        ) : isWide ? (
          <>
            {renderRankAndMeta()}

            <div className="flex flex-col flex-1 justify-between gap-4">
              {/* Top Showcase: Uncropped 16:10 Poster + Balanced Editorial Column */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {renderThumbnail(
                  cn(
                    'md:col-span-7 w-full',
                    isReversedWide && 'md:order-2'
                  )
                )}

                <div
                  className={cn(
                    'md:col-span-5 flex flex-col justify-center',
                    isReversedWide && 'md:order-1'
                  )}
                >
                  {renderBodyAndTags(true)}
                  <div className="pt-1">{renderActions()}</div>
                </div>
              </div>

              {/* Bottom Engineering Strip: Highlights + Symmetric Benchmarks & Impact Cards */}
              <div className="pt-4 border-t border-neutral-200/70 dark:border-white/[0.06] space-y-3.5">
                {project.highlights && project.highlights.length > 0 && (
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {project.highlights.slice(0, 3).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl bg-neutral-50/70 dark:bg-white/[0.02] border border-neutral-200/60 dark:border-white/[0.05] px-3 py-2.5 text-[11.5px] text-neutral-700 dark:text-neutral-300 leading-snug"
                      >
                        <CheckCircle2
                          size={13}
                          className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
                  {renderMetrics('mb-0 h-full', true)}
                  {renderImpactMetrics('mb-0 h-full')}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {renderRankAndMeta()}
            <div className="flex flex-col flex-1 justify-between">
              {renderThumbnail('mb-4')}

              <div className="flex flex-col flex-1 justify-between">
                {renderBodyAndTags()}
                <div className="mt-auto">
                  {renderMetrics()}
                  {renderImpactMetrics()}
                  {renderActions()}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};
