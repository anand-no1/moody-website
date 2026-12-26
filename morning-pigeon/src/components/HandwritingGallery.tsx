import { useState } from 'react';
import { Expand, X } from 'lucide-react';
import { HANDWRITTEN_PAGES } from '../data/anniversaryData';

export function HandwritingGallery() {
  const [activeId, setActiveId] = useState(1);
  const [zoomed, setZoomed] = useState(false);

  const activePage =
    HANDWRITTEN_PAGES.find((p) => p.id === activeId) ?? HANDWRITTEN_PAGES[0];

  return (
    <div className="relative z-[7] w-full max-w-[600px]">
      <p className="font-disp mb-2 text-xs uppercase tracking-[0.18em] text-[#9A2E52]">
        Chapter 02 • Kept on paper
      </p>
      <h2 className="font-disp mb-3 text-[clamp(2rem,4.6vw,3rem)] leading-[1.02] text-[#4A1B2C]">
        In my handwriting ✍️
      </h2>
      <p className="mb-5 max-w-[480px] text-[15px] leading-relaxed text-[#4A1B2C]/88">
        Sorry for the handwriting though — every line was written for you. Pick a page to read up close.
      </p>

      {/* Page Selector Pills */}
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Handwritten letter pages">
        {HANDWRITTEN_PAGES.map((page) => {
          const isActive = page.id === activePage.id;
          return (
            <button
              key={page.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(page.id)}
              className={`font-disp cursor-pointer rounded-full px-5 py-2 text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-[#4A1B2C] text-white shadow-[0_6px_18px_rgba(74,27,44,0.22)]'
                  : 'border-2 border-[#4A1B2C]/25 bg-[#FFF5F7] text-[#4A1B2C] hover:border-[#4A1B2C]'
              }`}
            >
              {page.label}
            </button>
          );
        })}
      </div>

      {/* Active Page Card */}
      <div className="relative overflow-hidden rounded-[26px] border-2 border-[#4A1B2C]/15 bg-[#FFF5F7] p-4 shadow-[0_22px_55px_rgba(74,27,44,0.18)]">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={`Enlarge ${activePage.alt}`}
          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[18px] bg-white focus:outline-none"
        >
          <img
            src={activePage.src}
            alt={activePage.alt}
            className="mx-auto max-h-[54vh] w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="font-disp absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#4A1B2C] px-3.5 py-1.5 text-xs text-white shadow-md">
            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            Zoom
          </span>
        </button>

        {/* All 3 thumbnails row so every image is loaded & quick to switch */}
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {HANDWRITTEN_PAGES.map((page) => {
            const isActive = page.id === activePage.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => setActiveId(page.id)}
                className={`cursor-pointer overflow-hidden rounded-xl border-2 bg-white p-1 transition-all duration-150 ${
                  isActive
                    ? 'border-[#4A1B2C] shadow-md'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={page.src}
                  alt={`${page.alt} thumbnail`}
                  className="h-16 w-full rounded-lg object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePage.alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0E18]/88 p-5"
          onClick={() => setZoomed(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-auto rounded-[22px] bg-[#FFF5F7] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              aria-label="Close zoomed letter page"
              className="font-disp fixed right-6 top-6 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#4A1B2C] shadow-lg transition-transform hover:scale-105"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={activePage.src}
              alt={activePage.alt}
              className="max-h-[84vh] w-auto rounded-[16px] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
