import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Compass, Layers, ArrowRight, RotateCcw } from 'lucide-react';
import {
  SKILLS,
  SKILL_CATEGORIES,
  SkillCategory,
} from '../constants';
import { playNavClickSound, playHoverSound } from '../lib/sounds';
import { cn } from '../lib/utils';

interface SkillsRadarChartProps {
  selectedCategory: SkillCategory | 'Overview';
  onSelectCategory: (category: SkillCategory | 'Overview') => void;
  theme: string;
}

interface RadarDatum {
  subject: string;
  fullLabel: string;
  proficiency: number;
  fullMark: number;
  detail: string;
  categoryId?: SkillCategory;
  accentHex: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: RadarDatum;
  }>;
}

const CustomRadarTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs">
      <div className="flex items-center justify-between gap-4 mb-1">
        <span className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: item.accentHex }}
          />
          {item.fullLabel}
        </span>
        <span
          className="font-mono font-bold tabular-nums"
          style={{ color: item.accentHex }}
        >
          {item.proficiency}%
        </span>
      </div>
      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 max-w-[200px]">
        {item.detail}
      </p>
    </div>
  );
};

export const SkillsRadarChart: React.FC<SkillsRadarChartProps> = ({
  selectedCategory,
  onSelectCategory,
  theme,
}) => {
  const isDark = theme === 'dark';
  const [isCompactMobile, setIsCompactMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    setIsCompactMobile(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsCompactMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const categorySummaries = useMemo(() => {
    return SKILL_CATEGORIES.map((cat) => {
      const catSkills = SKILLS.filter((s) => s.category === cat.id);
      const avg = Math.round(
        catSkills.reduce((acc, s) => acc + s.proficiency, 0) / Math.max(1, catSkills.length)
      );
      return {
        ...cat,
        average: avg,
        skills: catSkills,
      };
    });
  }, []);

  const activeCategoryMeta = useMemo(() => {
    if (selectedCategory === 'Overview') return null;
    return categorySummaries.find((c) => c.id === selectedCategory) || null;
  }, [selectedCategory, categorySummaries]);

  const chartData: RadarDatum[] = useMemo(() => {
    if (selectedCategory === 'Overview') {
      return categorySummaries.map((cat) => ({
        subject: cat.shortLabel,
        fullLabel: cat.id,
        proficiency: cat.average,
        fullMark: 100,
        detail: `${cat.skills.length} core skills · Click to inspect`,
        categoryId: cat.id,
        accentHex: cat.accentHex,
      }));
    }

    const activeSkills = SKILLS.filter((s) => s.category === selectedCategory);
    const meta = SKILL_CATEGORIES.find((c) => c.id === selectedCategory);
    const accentHex = meta?.accentHex || '#10b981';

    return activeSkills.map((skill) => ({
      subject: skill.name,
      fullLabel: skill.name,
      proficiency: skill.proficiency,
      fullMark: 100,
      detail: `${selectedCategory} proficiency index`,
      categoryId: skill.category,
      accentHex,
    }));
  }, [selectedCategory, categorySummaries]);

  const activeAccent = activeCategoryMeta?.accentHex || '#10b981';

  const overallAverage = useMemo(() => {
    if (activeCategoryMeta) return activeCategoryMeta.average;
    return Math.round(
      SKILLS.reduce((acc, s) => acc + s.proficiency, 0) / Math.max(1, SKILLS.length)
    );
  }, [activeCategoryMeta]);

  const handleToggleCategory = (cat: SkillCategory | 'Overview') => {
    playNavClickSound();
    if (cat !== 'Overview' && selectedCategory === cat) {
      onSelectCategory('Overview');
    } else {
      onSelectCategory(cat);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-10 rounded-[24px] border border-neutral-200/70 dark:border-white/[0.06] bg-neutral-50/60 dark:bg-neutral-900/20 p-5 sm:p-7"
    >
      {/* Top Toolbar: Title + Segmented Category Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-neutral-200/60 dark:border-white/[0.05]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
            <Compass size={14} />
            <span>Interactive Proficiency Radar</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-neutral-950 dark:text-white">
            {selectedCategory === 'Overview'
              ? 'Cross-Stack Capability Matrix'
              : `${selectedCategory} Skill Breakdown`}
          </h3>
        </div>

        <div
          role="group"
          aria-label="Filter proficiency radar by skill category"
          className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-950/60 border border-neutral-200/70 dark:border-white/[0.06] overflow-x-auto no-scrollbar sm:flex-wrap"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === 'Overview'}
            onClick={() => handleToggleCategory('Overview')}
            className={cn(
              'relative px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
              selectedCategory === 'Overview'
                ? 'bg-emerald-500 text-neutral-950 font-bold shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.05]'
            )}
          >
            Overview
          </button>
          {SKILL_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleToggleCategory(cat.id)}
                className={cn(
                  'relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
                  isActive
                    ? 'text-neutral-950 dark:text-white bg-white dark:bg-white/10 shadow-xs border border-neutral-200/80 dark:border-white/15 font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.05]'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: cat.accentHex }}
                />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Content: Radar Chart (Left) + Proficiency Breakdown (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 pt-5 sm:pt-6 items-center">
        {/* Radar Visualization */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="w-full h-[270px] sm:h-[340px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius={isCompactMobile ? '62%' : '72%'} data={chartData}>
                <PolarGrid
                  stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(23,23,23,0.1)'}
                  strokeDasharray="3 3"
                />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={(props) => {
                    const { x, y, payload, textAnchor } = props;
                    const datum = chartData.find((d) => d.subject === payload?.value);
                    const isClickable = selectedCategory === 'Overview' && datum?.categoryId;
                    return (
                      <text
                        x={x}
                        y={y}
                        textAnchor={textAnchor}
                        fill={isDark ? '#d4d4d4' : '#262626'}
                        fontSize={11}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                        className={isClickable ? 'cursor-pointer hover:opacity-75' : undefined}
                        onClick={() => {
                          if (isClickable && datum?.categoryId) {
                            handleToggleCategory(datum.categoryId);
                          }
                        }}
                      >
                        {payload?.value}
                      </text>
                    );
                  }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tickCount={5}
                  tick={{
                    fill: isDark ? '#737373' : '#737373',
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                  axisLine={false}
                />
                <Radar
                  name={selectedCategory === 'Overview' ? 'Category Average' : selectedCategory}
                  dataKey="proficiency"
                  stroke={activeAccent}
                  strokeWidth={2.5}
                  fill={activeAccent}
                  fillOpacity={isDark ? 0.24 : 0.2}
                  dot={{
                    r: 4,
                    fill: activeAccent,
                    strokeWidth: 2,
                    stroke: isDark ? '#0a0a0a' : '#ffffff',
                  }}
                  activeDot={{
                    r: 6,
                    fill: activeAccent,
                    strokeWidth: 2,
                    stroke: isDark ? '#ffffff' : '#0a0a0a',
                  }}
                  animationDuration={450}
                />
                <Tooltip content={<CustomRadarTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 text-center mt-1">
            {selectedCategory === 'Overview'
              ? 'Hover vertices for scores or click any category axis to drill down'
              : 'Showing individual skill proficiencies · Click Overview to reset'}
          </p>
        </div>

        {/* Interactive Breakdown Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-2xl border border-neutral-200/60 dark:border-white/[0.05] bg-white/80 dark:bg-neutral-950/60 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                <Layers size={12} style={{ color: activeAccent }} />
                {selectedCategory === 'Overview' ? 'Composite Index' : 'Category Average'}
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className="text-3xl font-mono font-bold tabular-nums"
                  style={{ color: activeAccent }}
                >
                  {overallAverage}%
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  across {chartData.length} {selectedCategory === 'Overview' ? 'domains' : 'skills'}
                </span>
              </div>
            </div>

            {selectedCategory !== 'Overview' && (
              <button
                type="button"
                onClick={() => handleToggleCategory('Overview')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-white/10 text-[11px] font-mono font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw size={11} />
                <span>All</span>
              </button>
            )}
          </div>

          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {activeCategoryMeta
              ? activeCategoryMeta.description
              : 'Balanced full-stack capability spanning modern React UI engineering, backend APIs, state architecture, and GenAI workflows.'}
          </p>

          <div className="space-y-3 pt-1">
            {chartData.map((item) => {
              const isOverviewItem = selectedCategory === 'Overview' && item.categoryId;
              return (
                <div
                  key={item.fullLabel}
                  onMouseEnter={() => isOverviewItem && playHoverSound()}
                  onClick={() => {
                    if (isOverviewItem && item.categoryId) {
                      handleToggleCategory(item.categoryId);
                    }
                  }}
                  className={cn(
                    'group space-y-1.5 rounded-lg p-1.5 -mx-1.5 transition-colors',
                    isOverviewItem &&
                      'cursor-pointer hover:bg-neutral-100/80 dark:hover:bg-white/[0.04]'
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.accentHex }}
                      />
                      <span>{item.fullLabel}</span>
                      {isOverviewItem && (
                        <ArrowRight
                          size={11}
                          className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-neutral-400"
                        />
                      )}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-neutral-700 dark:text-neutral-300">
                      {item.proficiency}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-neutral-200/70 dark:bg-white/[0.06] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.proficiency}%` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.accentHex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
