import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  ArrowRight,
  FileText,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Copy,
  Github,
  Linkedin,
  Briefcase,
  Code2,
  GraduationCap,
  Mail,
  Sparkles,
  User,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PROJECTS, TECH_STACK_FILTERS, Project } from '../constants';
import { playNavClickSound } from '../lib/sounds';
import { cn } from '../lib/utils';

interface CommandPaletteProps {
  onClose: () => void;
  theme: string;
  onToggleTheme: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenResume: () => void;
  onSelectProject: (project: Project) => void;
  onSelectTechFilter: (filterId: string) => void;
  onNotify: (message: string) => void;
}

interface CommandItem {
  id: string;
  group: 'Actions' | 'Projects' | 'Tech Filters' | 'Sections';
  title: string;
  subtitle: string;
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  action: () => void;
}

const openExternalUrl = (url: string) => {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  onClose,
  theme,
  onToggleTheme,
  isMuted,
  onToggleMute,
  onOpenResume,
  onSelectProject,
  onSelectTechFilter,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const commands: CommandItem[] = useMemo(() => {
    const actions: CommandItem[] = [
      {
        id: 'action-resume',
        group: 'Actions',
        title: 'View Resume (PDF)',
        subtitle: 'Open interactive PDF viewer or download resume',
        keywords: 'resume cv pdf download experience',
        icon: FileText,
        action: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'action-theme',
        group: 'Actions',
        title: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle portfolio color theme',
        keywords: 'theme dark light mode appearance',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'action-sound',
        group: 'Actions',
        title: isMuted ? 'Unmute UI Sound Effects' : 'Mute UI Sound Effects',
        subtitle: isMuted ? 'Enable subtle hover and click chimes' : 'Silence interactive audio feedback',
        keywords: 'sound audio mute unmute volume',
        icon: isMuted ? Volume2 : VolumeX,
        action: () => {
          onToggleMute();
          onNotify(isMuted ? 'UI sound effects enabled' : 'UI sound effects muted');
          onClose();
        },
      },
      {
        id: 'action-copy-email',
        group: 'Actions',
        title: 'Copy Email Address',
        subtitle: 'dhavalpanchal1775@gmail.com',
        keywords: 'email mail contact copy hire',
        icon: Copy,
        action: async () => {
          try {
            await navigator.clipboard.writeText('dhavalpanchal1775@gmail.com');
            onNotify('Email copied to clipboard');
          } catch {
            onNotify('Email: dhavalpanchal1775@gmail.com');
          }
          onClose();
        },
      },
      {
        id: 'action-github',
        group: 'Actions',
        title: 'Open GitHub Profile',
        subtitle: 'github.com/Wrap15',
        keywords: 'github repos code open source',
        icon: Github,
        action: () => {
          openExternalUrl('https://github.com/Wrap15');
          onClose();
        },
      },
      {
        id: 'action-linkedin',
        group: 'Actions',
        title: 'Open LinkedIn Profile',
        subtitle: 'Connect with Dhaval Panchal',
        keywords: 'linkedin profile network',
        icon: Linkedin,
        action: () => {
          openExternalUrl('https://www.linkedin.com/in/dhaval-panchal-726a0625b/');
          onClose();
        },
      },
    ];

    const sections: CommandItem[] = [
      { id: 'sec-about', group: 'Sections', title: 'About & Overview', subtitle: 'Hero workspace & developer summary', keywords: 'about hero top home', icon: User, action: () => { scrollToSection('about'); onClose(); } },
      { id: 'sec-why', group: 'Sections', title: 'Why Hire Me', subtitle: 'Engineering strengths & Core Web Vitals', keywords: 'why hire features value', icon: Sparkles, action: () => { scrollToSection('why-hire-me'); onClose(); } },
      { id: 'sec-projects', group: 'Sections', title: 'Selected Projects', subtitle: 'Interactive showcase & case studies', keywords: 'projects work portfolio case study', icon: Briefcase, action: () => { scrollToSection('projects'); onClose(); } },
      { id: 'sec-education', group: 'Sections', title: 'Education History', subtitle: 'Academic degrees & certifications', keywords: 'education university degree coding ninjas', icon: GraduationCap, action: () => { scrollToSection('education'); onClose(); } },
      { id: 'sec-skills', group: 'Sections', title: 'Skills & Proficiency Radar', subtitle: 'Interactive radar chart & tech matrix', keywords: 'skills radar chart tech stack', icon: Code2, action: () => { scrollToSection('skills'); onClose(); } },
      { id: 'sec-contact', group: 'Sections', title: 'Get In Touch', subtitle: 'Send a direct message or inquiry', keywords: 'contact message form email', icon: Mail, action: () => { scrollToSection('contact'); onClose(); } },
    ];

    const projects: CommandItem[] = PROJECTS.map((project) => ({
      id: `proj-${project.id}`,
      group: 'Projects',
      title: project.title,
      subtitle: `${project.category} · ${project.date}`,
      keywords: `${project.title} ${project.category} ${project.tags.join(' ')}`,
      icon: Briefcase,
      action: () => {
        onClose();
        scrollToSection('projects');
        onSelectProject(project);
      },
    }));

    const filters: CommandItem[] = TECH_STACK_FILTERS.filter((f) => f.id !== 'all').map((filter) => ({
      id: `filter-${filter.id}`,
      group: 'Tech Filters',
      title: `Filter Projects: ${filter.label}`,
      subtitle: `Refine projects built with ${filter.label}`,
      keywords: `filter ${filter.label} stack`,
      icon: SlidersHorizontal,
      action: () => {
        onSelectTechFilter(filter.id);
        onClose();
        scrollToSection('projects');
      },
    }));

    return [...actions, ...projects, ...filters, ...sections];
  }, [theme, isMuted, onClose, onOpenResume, onToggleTheme, onToggleMute, onSelectProject, onSelectTechFilter, onNotify]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        playNavClickSound();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filtered, activeIndex, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-cmd-index="${activeIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const grouped = useMemo(() => {
    const groups: Array<{ name: CommandItem['group']; items: Array<{ item: CommandItem; flatIndex: number }> }> = [];
    const order: CommandItem['group'][] = ['Actions', 'Projects', 'Tech Filters', 'Sections'];
    order.forEach((groupName) => {
      const groupItems: Array<{ item: CommandItem; flatIndex: number }> = [];
      filtered.forEach((item, idx) => {
        if (item.group === groupName) {
          groupItems.push({ item, flatIndex: idx });
        }
      });
      if (groupItems.length > 0) {
        groups.push({ name: groupName, items: groupItems });
      }
    });
    return groups;
  }, [filtered]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/50 dark:bg-black/75 backdrop-blur-sm cursor-pointer"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -12 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-xl rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-neutral-950 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-neutral-200/70 dark:border-white/[0.06]">
          <Search size={17} className="text-emerald-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, tech filters, resume, or actions..."
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-0.5 rounded border border-neutral-200 dark:border-white/10 text-[10px] font-mono font-semibold text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div
          ref={listRef}
          className="max-h-[55vh] overflow-y-auto p-2 space-y-3"
        >
          {grouped.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500 dark:text-neutral-400 font-mono">
              No matching commands or projects found.
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.name} className="space-y-1">
                <div className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {group.name}
                </div>
                {group.items.map(({ item, flatIndex }) => {
                  const Icon = item.icon;
                  const isActive = flatIndex === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-cmd-index={flatIndex}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => {
                        playNavClickSound();
                        item.action();
                      }}
                      className={cn(
                        'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer',
                        isActive
                          ? 'bg-emerald-500/10 dark:bg-emerald-500/15 text-neutral-950 dark:text-white'
                          : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/[0.04]'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 transition-colors',
                            isActive
                              ? 'bg-emerald-500 text-neutral-950 border-emerald-500'
                              : 'bg-neutral-100 dark:bg-white/[0.04] text-neutral-500 dark:text-neutral-400 border-neutral-200/70 dark:border-white/[0.06]'
                          )}
                        >
                          <Icon size={15} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className={cn(
                          'shrink-0 transition-all',
                          isActive
                            ? 'opacity-100 translate-x-0 text-emerald-500'
                            : 'opacity-0 -translate-x-1'
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-neutral-200/70 dark:border-white/[0.06] bg-neutral-50/70 dark:bg-neutral-900/40 flex items-center justify-between text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Execute</span>
          </div>
          <span>⌘K / Ctrl+K</span>
        </div>
      </motion.div>
    </div>
  );
};
