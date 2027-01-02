"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export default function PdfPreview({ src, file, mode = "viewer" }) {
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(720);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);
  const [error, setError] = useState("");
  const isThumbnail = mode === "thumbnail";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  function updatePageCount({ numPages }) {
    setPageCount(numPages);
    setPageNumber(1);
    setError("");
  }

  const pageWidth = Math.max(
    160,
    Math.min(containerWidth - (isThumbnail ? 24 : 48), isThumbnail ? 260 : 960)
  ) * scale;

  return (
    <div className={`flex min-w-0 flex-col ${isThumbnail ? "h-full" : "h-full"}`}>
      {!isThumbnail && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="icon-button"
              aria-label="Previous page"
              disabled={pageNumber <= 1 || !pageCount}
              onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-20 text-center text-xs text-secondary">
              {pageCount ? `${pageNumber} / ${pageCount}` : "Loading pages"}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label="Next page"
              disabled={pageNumber >= pageCount || !pageCount}
              onClick={() => setPageNumber((current) => Math.min(pageCount, current + 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="icon-button"
              aria-label="Zoom out"
              disabled={scale <= 0.6}
              onClick={() => setScale((current) => Math.max(0.6, Number((current - 0.2).toFixed(1))))}
            >
              <Minus size={16} />
            </button>
            <span className="w-12 text-center text-xs text-secondary">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              className="icon-button"
              aria-label="Zoom in"
              disabled={scale >= 2}
              onClick={() => setScale((current) => Math.min(2, Number((current + 0.2).toFixed(1))))}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className={`min-h-0 flex-1 overflow-auto ${isThumbnail ? "flex items-start justify-center px-2 pt-2" : "flex justify-center bg-[var(--preview-bg)] p-4 sm:p-8"}`}
      >
        {error ? (
          <div className="grid min-h-24 place-items-center text-center text-xs text-secondary">
            <span>{error}</span>
          </div>
        ) : (
          <Document
            file={file || src}
            onLoadSuccess={updatePageCount}
            onLoadError={(loadError) => setError(
              /password/i.test(loadError.message)
                ? "This PDF is password-protected. Download it to open it with your PDF reader."
                : loadError.message || "Unable to render this PDF."
            )}
            onPassword={(callback) => callback(new Error("This PDF is password-protected. Download it to open it with your PDF reader."))}
            loading={<span className="py-8 text-xs text-secondary">Rendering PDF preview…</span>}
            error={<span className="py-8 text-xs text-secondary">Unable to render this PDF.</span>}
            className={isThumbnail ? "pdf-thumbnail" : "pdf-viewer"}
          >
            <Page
              pageNumber={pageNumber}
              width={pageWidth}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              loading={<span className="py-8 text-xs text-secondary">Rendering page…</span>}
            />
          </Document>
        )}
      </div>
    </div>
  );
}
