import React from 'react';
import { motion } from 'motion/react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Project, TechStackFilter } from '../constants';
import { playNavClickSound } from '../lib/sounds';
import { cn } from '../lib/utils';

interface ProjectFilterBarProps {
  filters: TechStackFilter[];
  activeFilter: string;
  onSelectFilter: (filterId: string) => void;
  projects: Project[];
  visibleCount: number;
}

export const ProjectFilterBar: React.FC<ProjectFilterBarProps> = ({
  filters,
  activeFilter,
  onSelectFilter,
  projects,
  visibleCount,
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

        <div className="flex items-center gap-3 text-xs font-mono text-neutral-500 dark:text-neutral-400 tabular-nums">
          <span>
            Showing <strong className="text-neutral-900 dark:text-white">{visibleCount}</strong> of{' '}
            {projects.length} projects
          </span>
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => {
                playNavClickSound();
                onSelectFilter('all');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-100/70 dark:bg-white/[0.04] hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] text-neutral-700 dark:text-neutral-200 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter projects by technology stack"
        className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-neutral-100/65 dark:bg-neutral-900/40 border border-neutral-200/70 dark:border-white/[0.06]"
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
                'relative inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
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
