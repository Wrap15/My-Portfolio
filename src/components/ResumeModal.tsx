import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import {
  X,
  ExternalLink,
  Download,
  FileText,
  AlertCircle,
  RefreshCw,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { playNavClickSound } from '../lib/sounds';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface ResumeModalProps {
  onClose: () => void;
  primaryUrl?: string;
  fallbackUrl?: string;
}

interface PdfLinkOverlay {
  id: string;
  url: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

const resolveAssetUrl = (path: string) => {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

async function fetchValidPdfBytes(url: string): Promise<Uint8Array | null> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return null;

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType && contentType.includes('text/html')) {
      return null;
    }

    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    // Verify %PDF- header bytes (0x25 0x50 0x44 0x46 0x2D)
    if (
      bytes.length < 5 ||
      bytes[0] !== 0x25 ||
      bytes[1] !== 0x50 ||
      bytes[2] !== 0x44 ||
      bytes[3] !== 0x46 ||
      bytes[4] !== 0x2d
    ) {
      return null;
    }

    return bytes;
  } catch {
    return null;
  }
}

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  containerWidth: number;
  zoomMultiplier: number;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({
  pdfDoc,
  pageNumber,
  containerWidth,
  zoomMultiplier,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [links, setLinks] = useState<PdfLinkOverlay[]>([]);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    const renderPage = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const page = await pdfDoc.getPage(pageNumber);
      if (cancelled) return;

      const unscaledViewport = page.getViewport({ scale: 1 });
      const availableWidth = Math.max(280, Math.min(containerWidth - 32, 860));
      const fitScale = availableWidth / unscaledViewport.width;
      const scale = fitScale * zoomMultiplier;
      const viewport = page.getViewport({ scale });

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cssWidth = Math.floor(viewport.width);
      const cssHeight = Math.floor(viewport.height);

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      setDimensions({ width: cssWidth, height: cssHeight });

      renderTask = page.render({
        canvas,
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      });

      await renderTask.promise;
      if (cancelled) return;

      // Extract clickable URI annotations so resume links work inside the modal
      try {
        const annotations = await page.getAnnotations();
        if (cancelled) return;
        const linkItems: PdfLinkOverlay[] = [];
        for (let i = 0; i < annotations.length; i++) {
          const annot = annotations[i];
          if (annot.subtype === 'Link' && annot.url && Array.isArray(annot.rect) && annot.rect.length >= 4) {
            const [vx1, vy1] = viewport.convertToViewportPoint(annot.rect[0], annot.rect[1]);
            const [vx2, vy2] = viewport.convertToViewportPoint(annot.rect[2], annot.rect[3]);
            const left = Math.min(vx1, vx2);
            const top = Math.min(vy1, vy2);
            const width = Math.abs(vx2 - vx1);
            const height = Math.abs(vy2 - vy1);
            linkItems.push({
              id: `${pageNumber}-${i}`,
              url: annot.url,
              left,
              top,
              width,
              height,
            });
          }
        }
        setLinks(linkItems);
      } catch {
        // Non-critical if annotations fail
      }
    };

    renderPage().catch(() => {
      // Ignore cancelled render task errors
    });

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, containerWidth, zoomMultiplier]);

  return (
    <div
      className="relative mx-auto bg-white rounded-lg shadow-lg border border-neutral-200/80 dark:border-white/10 overflow-hidden shrink-0"
      style={dimensions ? { width: dimensions.width, height: dimensions.height } : undefined}
    >
      <canvas ref={canvasRef} className="block" />
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title={link.url}
          aria-label={`Open link ${link.url}`}
          style={{
            left: `${link.left}px`,
            top: `${link.top}px`,
            width: `${link.width}px`,
            height: `${link.height}px`,
          }}
          className="absolute hover:bg-emerald-500/15 hover:ring-1 hover:ring-emerald-500/40 rounded-xs transition-colors"
        />
      ))}
    </div>
  );
};

export const ResumeModal: React.FC<ResumeModalProps> = ({
  onClose,
  primaryUrl = '/assets/aistudio/Dhaval_s_ResUME_343b6deb.pdf',
  fallbackUrl = '/resume.pdf',
}) => {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [resolvedUrl, setResolvedUrl] = useState<string>(resolveAssetUrl(primaryUrl));
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(800);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null);

  const loadResume = useCallback(async () => {
    setStatus('loading');
    setErrorMessage(null);

    if (loadingTaskRef.current) {
      loadingTaskRef.current.destroy().catch(() => {});
      loadingTaskRef.current = null;
      setPdfDoc(null);
    }

    const primary = resolveAssetUrl(primaryUrl);
    const fallback = resolveAssetUrl(fallbackUrl);

    let finalUrl = primary;
    let bytes = await fetchValidPdfBytes(primary);

    if (!bytes && fallback !== primary) {
      const fallbackBytes = await fetchValidPdfBytes(fallback);
      if (fallbackBytes) {
        bytes = fallbackBytes;
        finalUrl = fallback;
      }
    }

    if (!bytes) {
      setErrorMessage(
        'Unable to load the resume PDF right now. Please check your connection, try opening it in a new tab, or retry.'
      );
      setStatus('error');
      return;
    }

    try {
      const loadingTask = pdfjsLib.getDocument({ data: bytes });
      loadingTaskRef.current = loadingTask;
      const doc = await loadingTask.promise;
      setResolvedUrl(finalUrl);
      setPdfDoc(doc);
      setNumPages(doc.numPages);
      setStatus('ready');
    } catch {
      setErrorMessage(
        'The resume PDF could not be rendered inline. Use "Open in New Tab" or "Download PDF" below.'
      );
      setStatus('error');
    }
  }, [primaryUrl, fallbackUrl]);

  useEffect(() => {
    loadResume();
    return () => {
      if (loadingTaskRef.current) {
        loadingTaskRef.current.destroy().catch(() => {});
        loadingTaskRef.current = null;
      }
    };
  }, [loadResume]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (scrollContainerRef.current) {
        setContainerWidth(scrollContainerRef.current.clientWidth);
      }
    };

    updateWidth();
    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(el);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/60 dark:bg-black/80 backdrop-blur-sm cursor-pointer"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-5xl h-[90vh] bg-white dark:bg-neutral-950 rounded-2xl border border-neutral-200/80 dark:border-white/[0.08] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 shrink-0" />

        {/* Header Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-neutral-200/70 dark:border-white/[0.06] bg-neutral-50/80 dark:bg-neutral-900/40 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <h2
                id="resume-modal-title"
                className="text-sm sm:text-base font-serif font-bold text-neutral-950 dark:text-white truncate"
              >
                Dhaval Panchal — Resume
              </h2>
              <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                Frontend &amp; Full-Stack Developer (PDF)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {status === 'ready' && (
              <div className="hidden sm:flex items-center gap-1 px-1.5 py-1 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-white/[0.04]">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                  aria-label="Zoom out"
                  className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ZoomOut size={14} />
                </button>
                <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-300 px-1.5 min-w-[44px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.75, +(z + 0.15).toFixed(2)))}
                  aria-label="Zoom in"
                  className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ZoomIn size={14} />
                </button>
              </div>
            )}

            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={playNavClickSound}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-neutral-100 dark:hover:bg-white/[0.08] text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <ExternalLink size={14} className="text-emerald-500" />
              <span>Open in New Tab</span>
            </a>

            <a
              href={resolvedUrl}
              download="Dhaval_Panchal_Resume.pdf"
              onClick={playNavClickSound}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">Download</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="p-2 min-w-[38px] min-h-[38px] rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.09] text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white border border-neutral-200/60 dark:border-white/[0.06] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 min-h-0 relative bg-neutral-100 dark:bg-neutral-900 overflow-auto p-4 sm:p-6"
        >
          {status === 'loading' && (
            <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <Loader2 size={28} className="text-emerald-500 animate-spin" />
              <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400">
                Loading resume PDF...
              </p>
            </div>
          )}

          {status === 'error' && (
            <div
              role="alert"
              className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center max-w-md mx-auto"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 flex items-center justify-center">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Resume PDF Could Not Be Loaded
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {errorMessage}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playNavClickSound();
                    loadResume();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
                >
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl border border-neutral-300 dark:border-white/15 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
                >
                  <ExternalLink size={14} />
                  <span>Open in New Tab</span>
                </a>
              </div>
            </div>
          )}

          {status === 'ready' && pdfDoc && (
            <div className="flex flex-col items-center gap-4 min-w-fit">
              {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                <PdfPageCanvas
                  key={pageNum}
                  pdfDoc={pdfDoc}
                  pageNumber={pageNum}
                  containerWidth={containerWidth}
                  zoomMultiplier={zoom}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom helper bar */}
        <div className="px-4 py-2.5 border-t border-neutral-200/60 dark:border-white/[0.05] bg-neutral-50/90 dark:bg-neutral-950 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400 shrink-0">
          <span>
            {status === 'ready' && numPages > 0
              ? `Page 1 of ${numPages} · Links inside the PDF are clickable`
              : 'Use Open in New Tab or Download PDF for a local copy'}
          </span>
          <span className="hidden sm:inline">Press ESC to close</span>
        </div>
      </motion.div>
    </div>
  );
};
