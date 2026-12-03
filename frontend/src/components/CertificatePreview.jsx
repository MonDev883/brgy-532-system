import { X, Printer, CheckCircle } from "lucide-react";

export default function CertificatePreview({ cert, onClose, onMarkReady }) {
  if (!cert) return null;

  return (
    // 1. In screen mode, this is a dark modal overlay. In print mode, it becomes a plain white background.
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto print:static print:bg-white print:backdrop-blur-none print:z-auto print:block">
      
      {/* 2. Custom Print Styles to force Letter size and remove browser headers/footers */}
      <style>
        {`
          @media print {
            @page {
              size: letter;
              margin: 0.5in;
            }
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        `}
      </style>

      {/* 3. The main paper container. Fixed width on screen, 100% width on print. */}
      <div className="max-w-[800px] mx-auto my-8 bg-white border border-slate-300 shadow-2xl print:my-0 print:mx-0 print:border-none print:shadow-none print:max-w-none print:w-full">
        
        {/* Action Bar - Hidden during printing */}
        <div className="flex flex-wrap justify-between items-center px-8 py-4 bg-slate-50 border-b border-slate-300 print:hidden">
          <div>
            <h3 className="m-0 text-lg font-black text-[#0B2C6B]">Print Preview</h3>
            <p className="m-0 text-xs text-slate-500 font-bold">Use Short Bond Paper (8.5" x 11")</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm cursor-pointer transition-colors print:hidden"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document</span>
            </button>
            <button
              disabled={cert.status === "Ready for Pickup" || cert.status === "Claimed"}
              onClick={() => onMarkReady(cert.ref)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-sm cursor-pointer transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{cert.status === "Ready for Pickup" || cert.status === "Claimed" ? "Marked Ready" : "Mark Ready"}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 cursor-pointer transition-colors print:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4. Certificate Body. Min-height enforces it stretches to fill the page, flex-col allows us to push the footer down. */}
        <div className="p-10 sm:p-12 min-h-[10in] print:min-h-0 print:h-auto print:w-full print:m-0 print:p-0 flex flex-col bg-white">
          
        {/* Header Logos & Text */}
          <div className="flex justify-between items-center gap-4 border-b-2 border-[#0B2C6B] pb-6 mb-8">
            {/* Left Logos */}
            <div className="flex items-center gap-2 shrink-0">
              <img src="/asensadong-532.png" alt="Asensadong 532" className="w-16 h-16 object-contain scale-110 shrink-0" />
              <img src="/brgy532-seal.png" alt="Barangay 532" className="w-16 h-16 object-contain scale-110 shrink-0" />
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
            <div className="flex items-center justify-end gap-2 shrink-0">
              <img src="/bagong-pilipinas.webp" alt="Bagong Pilipinas" className="w-16 h-16 object-contain shrink-0" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-center text-2xl font-black text-[#0B2C6B] underline tracking-wider uppercase mb-10">
            {cert.docType || "CERTIFICATE"}
          </h1>

          {/* Greeting */}
          <p className="font-bold text-slate-900 mb-6 text-sm tracking-wide">
            TO WHOM IT MAY CONCERN:
          </p>

          {/* Main Content Paragraph */}
          <p className="text-justify text-slate-800 leading-loose mb-6">
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;This is to certify that <strong className="uppercase">{cert.fullName}</strong>, {cert.age ? `${cert.age} years old, ` : ""}
            a bonafide resident of <strong>{cert.address}</strong>, is personally known to be of good moral character and a law-abiding citizen of this Barangay, 
            having met the 6-month residency verification requirement.
          </p>

          <p className="text-justify text-slate-800 leading-loose mb-10">
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;This certification is being issued upon the request of the above-named person for <strong className="uppercase">{cert.purpose}</strong> purposes only.
          </p>

          {/* Details */}
          <div className="text-sm text-slate-800 space-y-1 mb-8">
            <p className="m-0"><strong>Reference No.:</strong> <span className="font-mono">{cert.ref}</span></p>
            <p className="m-0"><strong>Scheduled Release Date:</strong> {cert.chosenDate}</p>
            <p className="m-0">
              Issued this <strong>{new Date().toISOString().slice(0, 10)}</strong> at Barangay 532, Zone 53, District IV, Sampaloc, Manila.
            </p>
          </div>

          {/* 5. mt-auto forces this signature block to be pushed all the way to the bottom of the container */}
          <div className="mt-auto pt-10">
            <div className="w-64 border-b border-slate-800 mb-1"></div>
            <p className="m-0 text-xs font-bold text-slate-800">Signature of Applicant</p>
            
            <p className="text-center text-[9px] text-slate-400 mt-16 border-t border-slate-200 pt-4">
              Not valid without Official Barangay Dry Seal • Barangay 532, Zone 53, Sampaloc, Manila
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}