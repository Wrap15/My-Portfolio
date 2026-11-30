import React, { useEffect, useState } from 'react';
import { Github, Star, GitFork, ArrowUpRight } from 'lucide-react';

interface RepoSummary {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  pushed_at: string;
}

const FALLBACK_REPOS: RepoSummary[] = [
  {
    id: 1,
    name: 'OnlyProfit-Stock_Analyzer',
    description: 'High-performance Indian equities & mutual fund analytics platform with Zustand caching.',
    html_url: 'https://github.com/Wrap15/OnlyProfit-Stock_Analyzer',
    stargazers_count: 1,
    forks_count: 0,
    language: 'TypeScript',
    pushed_at: '2026-05-20T00:00:00Z',
  },
  {
    id: 2,
    name: 'KeshavVegRestro',
    description: 'Interactive digital dining & table reservation experience built with React 18 & Framer Motion.',
    html_url: 'https://github.com/Wrap15/KeshavVegRestro',
    stargazers_count: 1,
    forks_count: 0,
    language: 'JavaScript',
    pushed_at: '2026-06-15T00:00:00Z',
  },
  {
    id: 3,
    name: 'CineVault',
    description: 'Production movie discovery platform with 7-day caching and category-strict recommendations.',
    html_url: 'https://github.com/Wrap15/CineVault',
    stargazers_count: 1,
    forks_count: 0,
    language: 'JavaScript',
    pushed_at: '2026-07-16T00:00:00Z',
  },
];

const formatShortDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
};

export const GitHubActivityStrip: React.FC = () => {
  const [repos, setRepos] = useState<RepoSummary[]>(FALLBACK_REPOS);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    const fetchRepos = async () => {
      try {
        const res = await fetch(
          'https://api.github.com/users/Wrap15/repos?sort=pushed&per_page=3',
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as RepoSummary[];
        if (Array.isArray(data) && data.length > 0) {
          setRepos(data.slice(0, 3));
          setIsLive(true);
        }
      } catch {
        // Keep curated fallback repositories cleanly without disrupting UI
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    fetchRepos();

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  return (
    <div className="pt-10 border-t border-neutral-200/50 dark:border-white/[0.04]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
            <Github size={14} />
            <span>Open-Source Repositories · @Wrap15</span>
            {isLive && (
              <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-normal">
                · Synced
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 font-serif">
            Recent Shipping Velocity
          </h3>
        </div>

        <a
          href="https://github.com/Wrap15"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-neutral-600 dark:text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
        >
          <span>View All Repositories</span>
          <ArrowUpRight size={13} />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {repos.map((repo) => (
          <a
            key={repo.id}
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-2xl border border-neutral-200/60 dark:border-white/[0.05] bg-neutral-50/60 dark:bg-neutral-900/20 hover:border-emerald-500/35 dark:hover:border-emerald-500/25 hover:bg-white dark:hover:bg-neutral-900/40 transition-all flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-mono font-bold text-neutral-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                  {repo.name}
                </span>
                <ArrowUpRight
                  size={14}
                  className="text-neutral-400 group-hover:text-emerald-500 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                {repo.description || 'Production software architecture and web application source.'}
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 dark:text-neutral-400 pt-2 border-t border-neutral-200/50 dark:border-white/[0.04] tabular-nums">
              <span>{repo.language || 'TypeScript'}</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Star size={11} className="text-amber-500" />
                  {repo.stargazers_count}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GitFork size={11} />
                  {repo.forks_count}
                </span>
                <span>{formatShortDate(repo.pushed_at)}</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
