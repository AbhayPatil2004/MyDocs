"use client";

import dynamic from "next/dynamic";

const PdfPreview = dynamic(() => import("./PdfPreview"), {
  ssr: false,
  loading: () => <span className="py-8 text-xs text-secondary">Preparing PDF preview…</span>,
});

export default PdfPreview;
