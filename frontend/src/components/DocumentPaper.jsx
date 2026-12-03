import { useState } from "react"

function PrintSeal({ src, alt, fallbackText, padding = "p-0.5" }) {
  const [missing, setMissing] = useState(false)
  if (missing) {
    return (
      <div className="w-16 h-16 rounded-full border-2 border-[#0B2C6B] flex items-center justify-center text-[10px] font-bold text-[#0B2C6B] text-center">
        {fallbackText}
      </div>
    )
  }
  return (
    <div className="w-16 h-16 shrink-0 flex items-center justify-center">
      <img
        src={src}
        alt={alt}
        onError={() => setMissing(true)}
        className={`w-full h-full object-contain rounded-full ${padding}`}
      />
    </div>
  )
}

export default function DocumentPaper({ title, children, hideSignatures = false }) {
  return (
    <div className="w-[820px] max-w-full bg-white mx-auto px-8 sm:px-12 pt-10 pb-12 text-[11pt] leading-relaxed text-black text-left shadow-md print:shadow-none print:w-full print:p-8 font-serif">
      {/* OFFICIAL 4-LOGO LETTERHEAD */}
      {/* HEADER LOGOS & TEXT */}
      <div className="flex justify-between items-center gap-4 border-b-2 border-[#0B2C6B] pb-4 mb-6">
        {/* Left Logos */}
        <div className="w-36 flex items-center gap-2 shrink-0">
          <img
            src="/asensadong-532.png"
            alt="Asensadong 532"
            className="w-16 h-16 object-contain scale-110 shrink-0"
          />
          <img
            src="/brgy532-seal.png"
            alt="Barangay 532"
            className="w-16 h-16 object-contain scale-110 shrink-0"
          />
        </div>

        {/* Center Manila Seal + Header Text */}
        <div className="text-center px-2">
          <img
            src="/manila-seal.jpg"
            alt="City of Manila Seal"
            className="w-16 h-14 object-contain mx-auto mb-2"
          />
          <p className="m-0 text-[10px] font-bold uppercase tracking-widest text-slate-600">
            Republic of the Philippines
          </p>
          <p className="m-0 text-xs font-bold uppercase text-slate-600">
            City of Manila
          </p>
          <h2 className="m-0 text-lg font-black text-[#0B2C6B] mt-1 tracking-tight leading-tight">
            BARANGAY 532, ZONE 53, DISTRICT IV
          </h2>
          <p className="m-0 text-xs text-slate-500 font-medium italic mt-0.5">
            Sampaloc, Manila — Office of the Punong Barangay
          </p>
        </div>

        {/* Right Logo */}
        <div className="w-36 flex items-center justify-end gap-2 shrink-0">
          <img
            src="/bagong-pilipinas.webp"
            alt="Bagong Pilipinas"
            className="w-16 h-16 object-contain shrink-0"
          />
        </div>
      </div>
      {/* DOCUMENT TITLE */}
      <h2 className="text-center text-[14pt] font-bold uppercase tracking-wider my-6 underline underline-offset-4 text-[#0B2C6B]">
        {title}
      </h2>

      {/* DOCUMENT BODY CONTENT */}
      <div className="space-y-4 min-h-[260px] text-[11pt]">{children}</div>

         {/* OFFICIAL FOOTER */}
      <div className="mt-12 pt-3 border-t border-slate-300 text-center text-[8.5pt] text-slate-500">
        Not valid without Official Barangay Dry Seal • Barangay 532, Zone 53,
        Sampaloc, Manila
      </div>
    </div>
  )
}