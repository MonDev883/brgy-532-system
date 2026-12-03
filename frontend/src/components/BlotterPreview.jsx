import { useState } from "react"
import { Printer } from "lucide-react"
import DocumentPaper from "./DocumentPaper"

export default function BlotterPreview({ blotter, onClose }) {
  const [paperSize, setPaperSize] = useState("short") // "short" (8.5x11) | "long" (8.5x13)

  if (!blotter) return null

  const isShort = paperSize === "short"

  return (
    <div className="bg-slate-200 min-h-screen p-4 sm:p-6 font-sans print:bg-white print:p-0 print:min-h-0">
      {/* @page margin: 0 removes Chrome's URL/date headers & avoids double margins */}
      <style>{`
        @media print {
          @page {
            size: ${isShort ? "8.5in 11in" : "8.5in 13in"};
            margin: 0;
          }
        }
      `}</style>

      {/* TOP ACTION BAR (HIDDEN WHEN PRINTING) */}
      <div className="max-w-[800px] mx-auto mb-4 flex flex-wrap justify-between items-center gap-3 print:hidden">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
        >
          ← Back to Secretary Control Panel
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* PAPER SIZE SWITCH */}
          <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setPaperSize("short")}
              className={`px-3 py-1.5 rounded-[10px] cursor-pointer border-0 transition ${
                isShort
                  ? "bg-[#0B2C6B] text-white"
                  : "bg-transparent text-slate-700 hover:bg-slate-100"
              }`}
            >
              Short (8.5&quot; × 11&quot;)
            </button>
            <button
              type="button"
              onClick={() => setPaperSize("long")}
              className={`px-3 py-1.5 rounded-[10px] cursor-pointer border-0 transition ${
                !isShort
                  ? "bg-[#0B2C6B] text-white"
                  : "bg-transparent text-slate-700 hover:bg-slate-100"
              }`}
            >
              Long (8.5&quot; × 13&quot;)
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer border-0"
          >
            <Printer className="w-4 h-4" />
            <span>Print Blotter Report</span>
          </button>
        </div>
      </div>

      {/* PRINTABLE BLOTTER PAPER */}
      <DocumentPaper title="BARANGAY BLOTTER EXTRACT REPORT" hideSignatures>
        {/* ENTRY DETAILS BAR */}
        <div
          className={`grid grid-cols-2 gap-1 border border-slate-400 bg-slate-50 ${
            isShort ? "px-2.5 py-1.5 text-[8.5pt]" : "px-3 py-2 text-[9.5pt]"
          }`}
        >
          <div className="min-w-0 break-words">
            <b>Blotter Entry No.:</b> {blotter.id || "2026-0001"}
          </div>
          <div className="min-w-0 break-words">
            <b>Incident Date & Time:</b> {blotter.date || "N/A"}{" "}
            {blotter.time ? `at ${blotter.time}` : ""}
          </div>
          <div className="col-span-2 min-w-0 break-words [overflow-wrap:anywhere]">
            <b>Place of Incident:</b>{" "}
            {blotter.place || "Barangay 532, Zone 53, Sampaloc, Manila"}
          </div>
        </div>

        {/* COMPLAINANT & RESPONDENT SIDE-BY-SIDE */}
        <div
          className={`grid grid-cols-2 gap-4 border-b border-slate-300 leading-snug ${
            isShort ? "py-1.5 text-[8.5pt]" : "py-2.5 text-[9.5pt]"
          }`}
        >
          <div className="min-w-0 break-words [overflow-wrap:anywhere]">
            <h4
              className={`m-0 font-bold text-[#0B2C6B] uppercase ${
                isShort ? "text-[9pt]" : "text-[10pt]"
              }`}
            >
              I. Complainant&apos;s Information
            </h4>
            <p className="m-0 mt-0.5">
              <b>Full Name:</b> {blotter.complainant || "N/A"}
            </p>
            <p className="m-0">
              <b>Address:</b> {blotter.complainantAddress || "N/A"}
            </p>
            <p className="m-0">
              <b>Contact No.:</b> {blotter.complainantContact || "N/A"}
            </p>
          </div>

          <div className="min-w-0 break-words [overflow-wrap:anywhere]">
            <h4
              className={`m-0 font-bold text-[#0B2C6B] uppercase ${
                isShort ? "text-[9pt]" : "text-[10pt]"
              }`}
            >
              II. Respondent&apos;s Information
            </h4>
            <p className="m-0 mt-0.5">
              <b>Full Name:</b> {blotter.respondent || "N/A"}
            </p>
            <p className="m-0">
              <b>Address:</b> {blotter.respondentAddress || "N/A"}
            </p>
            <p className="m-0">
              <b>Contact No.:</b> {blotter.respondentContact || "N/A"}
            </p>
          </div>
        </div>

        {/* III. NARRATIVE WITH DYNAMIC NOTEBOOK LINES (20px SHORT / 24px LONG) */}
        <div className="min-w-0 w-full pt-1.5">
          <h4
            className={`m-0 font-bold text-[#0B2C6B] uppercase ${
              isShort ? "text-[9pt]" : "text-[10pt]"
            }`}
          >
            III. Narrative of Incident
          </h4>

          <div
            className={`relative mt-1 w-full ${
              isShort ? "min-h-[200px]" : "min-h-[384px]"
            }`}
          >
            {/* Ruled horizontal lines */}
            <div
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden pointer-events-none"
            >
              {Array.from({ length: 45 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`${
                    isShort ? "h-[20px]" : "h-[24px]"
                  } border-b border-slate-400`}
                />
              ))}
            </div>

            {/* Narrative text matched to line height */}
            <p
              className={`relative z-10 m-0 w-full max-w-full text-left whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                isShort
                  ? "text-[9pt] leading-[20px]"
                  : "text-[10pt] leading-[24px]"
              }`}
            >
              {blotter.narrative || "No narrative report recorded."}
            </p>
          </div>
        </div>

        {/* IV. SIGNATURE BLOCK */}
        <div
          className={`text-slate-900 break-inside-avoid ${
            isShort
              ? "pt-3 space-y-1.5 text-[9pt]"
              : "pt-5 space-y-2.5 text-[10pt]"
          }`}
        >
          <div className="flex items-end gap-2 max-w-[400px]">
            <span className="w-32 shrink-0">Prepared by</span>
            <span>:</span>
            <div
              className={`flex-1 border-b border-slate-700 ${
                isShort ? "h-4" : "h-5"
              }`}
            />
          </div>

          <div className="flex items-end gap-2 max-w-[400px]">
            <span className="w-32 shrink-0">Barangay Officer</span>
            <span>:</span>
            <div
              className={`flex-1 border-b border-slate-700 ${
                isShort ? "h-4" : "h-5"
              }`}
            />
          </div>

          <div className="flex items-end gap-2 max-w-[400px]">
            <span className="w-32 shrink-0">Signature</span>
            <span>:</span>
            <div
              className={`flex-1 border-b border-slate-700 ${
                isShort ? "h-4" : "h-5"
              }`}
            />
          </div>
        </div>
      </DocumentPaper>
    </div>
  )
}