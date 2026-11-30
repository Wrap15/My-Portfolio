import React from 'react';
import { motion } from 'motion/react';
import { SlidersHorizontal, RotateCcw, LayoutGrid, List } from 'lucide-react';
import { Project, TechStackFilter } from '../constants';
import { playNavClickSound } from '../lib/sounds';
import { cn } from '../lib/utils';

interface ProjectFilterBarProps {
  filters: TechStackFilter[];
  activeFilter: string;
  onSelectFilter: (filterId: string) => void;
  projects: Project[];
  visibleCount: number;
  viewMode: 'grid' | 'list';
  onChangeViewMode: (mode: 'grid' | 'list') => void;
}

export const ProjectFilterBar: React.FC<ProjectFilterBarProps> = ({
  filters,
  activeFilter,
  onSelectFilter,
  projects,
  visibleCount,
  viewMode,
  onChangeViewMode,
}) => {
  const handleToggle = (filterId: string) => {
    playNavClickSound();
    if (filterId !== 'all' && activeFilter === filterId) {
      onSelectFilter('all');
    } else {
      onSelectFilter(filterId);
    }
  };

  return (
    <div className="mb-10 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono text-neutral-500 dark:text-neutral-400">
          <SlidersHorizontal size={14} className="text-emerald-500 shrink-0" />
          <span className="font-semibold text-neutral-700 dark:text-neutral-300">Filter by Tech Stack</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-neutral-500 dark:text-neutral-400 tabular-nums">
          <span>
            Showing <strong className="text-neutral-900 dark:text-white">{visibleCount}</strong> of{' '}
            {projects.length} ranked builds
          </span>

          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => {
                playNavClickSound();
                onSelectFilter('all');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[34px] rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-100/70 dark:bg-white/[0.04] hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] text-neutral-700 dark:text-neutral-200 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </button>
          )}

          {/* Segmented View Switcher: Bento Grid vs Ranked Index List */}
          <div
            role="group"
            aria-label="Project layout view"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-white/[0.07]"
          >
            <button
              type="button"
              onClick={() => {
                if (viewMode !== 'grid') {
                  playNavClickSound();
                  onChangeViewMode('grid');
                }
              }}
              aria-pressed={viewMode === 'grid'}
              className={cn(
                'relative inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
                viewMode === 'grid'
                  ? 'text-neutral-950 dark:text-white font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              )}
              title="Bento Grid View"
            >
              {viewMode === 'grid' && (
                <motion.span
                  layoutId="activeProjectViewMode"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-white/10 shadow-xs border border-neutral-200/60 dark:border-white/10"
                  aria-hidden="true"
                />
              )}
              <LayoutGrid size={12} className="relative z-10" />
              <span className="relative z-10">Bento</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (viewMode !== 'list') {
                  playNavClickSound();
                  onChangeViewMode('list');
                }
              }}
              aria-pressed={viewMode === 'list'}
              className={cn(
                'relative inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
                viewMode === 'list'
                  ? 'text-neutral-950 dark:text-white font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              )}
              title="Ranked Index List View"
            >
              {viewMode === 'list' && (
                <motion.span
                  layoutId="activeProjectViewMode"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-white/10 shadow-xs border border-neutral-200/60 dark:border-white/10"
                  aria-hidden="true"
                />
              )}
              <List size={12} className="relative z-10" />
              <span className="relative z-10">Ranked List</span>
            </button>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter projects by technology stack"
        className="flex items-center gap-1.5 sm:gap-2 p-2 rounded-2xl bg-neutral-100/65 dark:bg-neutral-900/40 border border-neutral-200/70 dark:border-white/[0.06] overflow-x-auto no-scrollbar sm:flex-wrap snap-x"
      >
        {filters.map((filter) => {
          const isActive = activeFilter === filter.id;
          const matchCount = projects.filter(filter.match).length;

          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleToggle(filter.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 snap-start select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
                isActive
                  ? 'text-neutral-950 font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.05]'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="activeProjectTechFilter"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-emerald-500 shadow-sm shadow-emerald-500/20"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{filter.label}</span>
              <span
                className={cn(
                  'relative z-10 text-[10px] font-mono tabular-nums',
                  isActive ? 'text-neutral-950/80 font-bold' : 'text-neutral-400 dark:text-neutral-500'
                )}
              >
                {matchCount}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
