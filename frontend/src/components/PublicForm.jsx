import { useState, useMemo, useRef, useEffect } from "react"
import { certificateTypes } from "../data/assistanceData"
import TrackingBox from "./TrackingBox"
import { FileBadge, GraduationCap, HeartPulse, Banknote, ChevronDown } from "lucide-react";
import { useBarangay } from "../context/BarangayContext";
import toast from 'react-hot-toast';
import Swal from "sweetalert2";

// ADDED ICONS FOR MODERN LOOK
const TYPES = [
  {
    id: "certificate",
    label: "Certificate\nRequest",
    desc: "Request a barangay document for pickup.",
    icon: (
      <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0B2C6B] flex items-center justify-center mb-3">
        <FileBadge className="w-6 h-6 stroke-[2.5]" />
      </div>
    ),
  },
  {
    id: "educational",
    label: "Educational\nAssistance",
    desc: "Help for school-related needs.",
    icon: (
      <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
        <GraduationCap className="w-6 h-6 stroke-[2.5]" />
      </div>
    ),
  },
  {
    id: "medical",
    label: "Medical\nAssistance",
    desc: "Help for hospital and medical needs.",
    icon: (
      <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
        <HeartPulse className="w-6 h-6 stroke-[2.5]" />
      </div>
    ),
  },
  {
    id: "financial",
    label: "Financial\nAssistance",
    desc: "General help — no amount or reason form.",
    icon: (
      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
        <Banknote className="w-6 h-6 stroke-[2.5]" />
      </div>
    ),
  },
];

const DEFAULT_TIME_SLOTS = [
  "Morning Batch • 08:00 AM - 09:00 AM",
  "Morning Batch • 10:00 AM - 11:00 AM",
  "Afternoon Batch • 01:00 PM - 02:00 PM",
  "Afternoon Batch • 02:00 PM - 03:00 PM",
]

const MONTHS = [
  { val: "01", label: "January" },
  { val: "02", label: "February" },
  { val: "03", label: "March" },
  { val: "04", label: "April" },
  { val: "05", label: "May" },
  { val: "06", label: "June" },
  { val: "07", label: "July" },
  { val: "08", label: "August" },
  { val: "09", label: "September" },
  { val: "10", label: "October" },
  { val: "11", label: "November" },
  { val: "12", label: "December" },
]

const DAYS = Array.from({ length: 31 }, (_, i) =>
  String(i + 1).padStart(2, "0")
)
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 105 }, (_, i) => String(CURRENT_YEAR - i))

const BRGY_STREETS = [
  "Bataan",
  "Calabash Road",
  "Cristobal",
  "Dela Fuente",
  "Espana Blvd.",
  "Fajardo",
  "G. Tuazon",
  "Jhocson",
  "Lardizabal",
  "Legarda",
  "M. Earnshaw",
  "Matimyas",
  "Mindanao",
  "Sobriedad",
  "Vicente Cruz",
  "Other"
];

function SealBadge({ src, alt, fallbackText = "532", padding = "p-1" }) {
  const [missing, setMissing] = useState(false)

  return (
    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-amber-400 shadow-xs flex items-center justify-center overflow-hidden shrink-0">
      {!missing ? (
        <img
          src={src}
          alt={alt}
          onError={() => setMissing(true)}
          className={`w-full h-full object-contain ${padding}`}
        />
      ) : (
        <span className="text-[11px] font-black text-[#0B2C6B] text-center leading-tight px-1">
          {fallbackText}
        </span>
      )}
    </div>
  )
}

function EasyDateSelect({ value, onChange, selectClass }) {
  const parts = value ? value.split("-") : ["", "", ""]
  const [y, setY] = useState(parts[0] || "")
  const [m, setM] = useState(parts[1] || "")
  const [d, setD] = useState(parts[2] || "")

  useEffect(() => {
    if (!value) {
      setY("");
      setM("");
      setD("");
    }
  }, [value]);

  const displayY = value ? value.split("-")[0] : y
  const displayM = value ? value.split("-")[1] : m
  const displayD = value ? value.split("-")[2] : d

  function handlePartChange(part, newVal) {
    const nextY = part === "y" ? newVal : displayY
    const nextM = part === "m" ? newVal : displayM
    const nextD = part === "d" ? newVal : displayD

    if (part === "y") setY(newVal)
    if (part === "m") setM(newVal)
    if (part === "d") setD(newVal)

    if (nextY && nextM && nextD) {
      onChange(`${nextY}-${nextM}-${nextD}`)
    } else {
      onChange("")
    }
  }

  return (
    <div className="grid grid-cols-3 gap-2.5">
      <select
        value={displayM}
        onChange={(e) => handlePartChange("m", e.target.value)}
        className={selectClass}
      >
        <option value="">Month</option>
        {MONTHS.map((mo) => (
          <option key={mo.val} value={mo.val}>
            {mo.label}
          </option>
        ))}
      </select>
      <select
        value={displayD}
        onChange={(e) => handlePartChange("d", e.target.value)}
        className={selectClass}
      >
        <option value="">Day</option>
        {DAYS.map((da) => (
          <option key={da} value={da}>
            {Number(da)}
          </option>
        ))}
      </select>
      <select
        value={displayY}
        onChange={(e) => handlePartChange("y", e.target.value)}
        className={selectClass}
      >
        <option value="">Year</option>
        {YEARS.map((yr) => (
          <option key={yr} value={yr}>
            {yr}
          </option>
        ))}
      </select>
    </div>
  )
}

function getAge(dob) {
  if (!dob) return ""
  const birth = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age >= 0 ? age : ""
}

function dayName(dateStr) {
  const d = new Date(dateStr + "T00:00:00")
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]
}

function formatPrettyDate(isoStr) {
  const d = new Date(isoStr + "T00:00:00")
  const shortDate = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
  const weekday = d.toLocaleDateString("en-US", { weekday: "long" })
  return { shortDate, weekday }
}

function isValidPHMobile(value) {
  const digits = (value || "").replace(/\D/g, "")
  if (!/^09\d{9}$/.test(digits)) return false
  if (/^09(\d)\1{8}$/.test(digits)) return false
  if (digits === "09123456789" || digits === "09987654321") return false
  return true
}

function getMonthsBetween(startDate, endDate) {
  const start = new Date(startDate)
  const end = new Date(endDate)
  let months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth())
  if (end.getDate() < start.getDate()) months--
  return months
}

function loadSealImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function drawCanvasSeal(ctx, img, x, y, radius, fallbackText, padding = 0) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#fbbf24";
  ctx.stroke();
  ctx.closePath();

  const imgW = img?.naturalWidth || img?.width;
  const imgH = img?.naturalHeight || img?.height;

  if (img && img.complete && imgW > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius - 1.5, 0, Math.PI * 2);
    ctx.clip();

    const targetSize = (radius * 2) - padding;
    const scale = Math.max(targetSize / imgW, targetSize / imgH);

    const drawWidth = imgW * scale;
    const drawHeight = imgH * scale;

    const drawX = x - (drawWidth / 2);
    const drawY = y - (drawHeight / 2);

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    ctx.restore();
  } else {
    ctx.fillStyle = "#0B2C6B";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fallbackText, x, y);
  }
}

function CustomDropdown({ value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-4 py-3 rounded-xl border text-sm font-semibold cursor-pointer flex justify-between items-center transition-all select-none ${isOpen
          ? "border-[#0B2C6B] bg-white ring-2 ring-[#0B2C6B]/20 text-slate-900"
          : "border-slate-200 bg-slate-50 text-slate-900 hover:border-[#0B2C6B]/40 hover:bg-white"
          }`}
      >
        <span>{value || "Select..."}</span>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden py-1">
          {options.map((opt) => (
            <div
              key={opt}
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
              className={`px-4 py-3 text-sm font-bold cursor-pointer transition-colors ${value === opt
                ? "bg-blue-50 text-[#0B2C6B]"
                : "text-slate-700 hover:bg-[#0B2C6B] hover:text-white"
                }`}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PublicForm({ onSecretary }) {
  const {
    settings,
    slotCounts,
    setApplications,
    API_URL: apiUrl,
    fetchBackendData: onRefreshBackend
  } = useBarangay();

  const [selectedType, setSelectedType] = useState(null)
  const [docType, setDocType] = useState(certificateTypes[0])
  const [purpose, setPurpose] = useState("")

  const [firstName, setFirstName] = useState("")
  const [middleName, setMiddleName] = useState("")
  const [lastName, setLastName] = useState("")

  const fullName = useMemo(
    () => [firstName, middleName, lastName].map((s) => s.trim()).filter(Boolean).join(" "),
    [firstName, middleName, lastName]
  );

  const [dob, setDob] = useState("")
  const [mobile, setMobile] = useState("")
  const [houseNo, setHouseNo] = useState("")
  const [street, setStreet] = useState("")
  const [dateStarted, setDateStarted] = useState("")
  const [schoolName, setSchoolName] = useState("")
  const [grade, setGrade] = useState("")
  const [schoolYear, setSchoolYear] = useState("2025–2026")
  const [hospital, setHospital] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [note, setNote] = useState("")
  const [chosenDate, setChosenDate] = useState("")
  const [chosenTime, setChosenTime] = useState("")
  const [checkedReq, setCheckedReq] = useState([])
  const [reqNotes, setReqNotes] = useState({})
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showZeroSlots, setShowZeroSlots] = useState(false)
  const [submitted, setSubmitted] = useState(null)
  const [logoClicks, setLogoClicks] = useState(0)
  const [isCheckingResidency, setIsCheckingResidency] = useState(false);
  const [residencyCheck, setResidencyCheck] = useState(null);
  const [appType, setAppType] = useState("New Application");
  const [slipImageUrl, setSlipImageUrl] = useState(null);
  const [isMessenger, setIsMessenger] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent || navigator.vendor || window.opera;
    const isFbBrowser =
      ua.indexOf("FBAN") > -1 ||
      ua.indexOf("FBAV") > -1 ||
      ua.indexOf("Messenger") > -1 ||
      ua.indexOf("FB_IAB") > -1;

    if (isFbBrowser) {
      setIsMessenger(true);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formRef = useRef(null);

  useEffect(() => {
    if (selectedType && formRef.current) {
      setTimeout(() => {
        const headerOffset = 120;
        const elementPosition = formRef.current.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }, 50);
    }
  }, [selectedType]);

  const age = getAge(dob)
  const currentSettings =
    !selectedType || selectedType === "certificate"
      ? null
      : settings[selectedType]
  const requirements = currentSettings ? currentSettings.requirements : []
  const availableDays = currentSettings
    ? currentSettings.scheduleDays
    : ["Mon", "Wed", "Fri"]
  const activeDays =
    !selectedType || selectedType === "certificate"
      ? ["Mon", "Wed", "Fri"]
      : availableDays
  const activeTimeSlots =
    currentSettings?.timeSlots && currentSettings.timeSlots.length > 0
      ? currentSettings.timeSlots
      : settings?.educational?.timeSlots && settings.educational.timeSlots.length > 0
        ? settings.educational.timeSlots
        : DEFAULT_TIME_SLOTS

  const remaining = useMemo(() => {
    if (!selectedType || selectedType === "certificate") return null
    const total = settings[selectedType]?.totalSlots || 0
    const taken = slotCounts?.[selectedType] || 0
    return Math.max(0, total - taken)
  }, [selectedType, settings, slotCounts])

  const nextDates = useMemo(() => {
    const out = []
    const d = new Date()
    for (let i = 1; i <= 30 && out.length < 6; i++) {
      const cand = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)
      const dn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][cand.getDay()]
      if (activeDays.includes(dn)) {
        const yyyy = cand.getFullYear()
        const mm = String(cand.getMonth() + 1).padStart(2, "0")
        const dd = String(cand.getDate()).padStart(2, "0")
        out.push(`${yyyy}-${mm}-${dd}`)
      }
    }
    return out
  }, [activeDays])

  function toggleReq(req) {
    if (checkedReq.includes(req)) {
      setCheckedReq(checkedReq.filter((r) => r !== req))
    } else {
      setCheckedReq([...checkedReq, req])
    }
  }

  function handleLogoClick() {
    const next = logoClicks + 1
    setLogoClicks(next)
    if (next >= 5) {
      setLogoClicks(0)
      onSecretary()
    }
  }

  function handleFirstNameChange(val) {
    setFirstName(val);
    setResidencyCheck(null);
  }

  function handleLastNameChange(val) {
    setLastName(val);
    setResidencyCheck(null);
  }

  function handleDobChange(val) {
    setDob(val);
    setResidencyCheck(null);
  }

  async function handleCheckResidency() {
    if (!firstName.trim() || !lastName.trim() || !dob) {
      setResidencyCheck({
        status: "error",
        message: "Please enter your First Name, Last Name, and Date of Birth first."
      });
      return;
    }

    setIsCheckingResidency(true);
    setResidencyCheck(null);

    try {
      const res = await fetch(`${apiUrl}/residents/check-residency`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          dob
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setResidencyCheck({
          status: "error",
          message: data.message || "Could not verify residency right now."
        });
        return;
      }

      if (!data.found) {
        setResidencyCheck({
          status: "not_found",
          message:
            "No matching Barangay 532 masterlist record found yet. You may still complete the form below for in-person verification at the Barangay Hall."
        });
        return;
      }

      if (!data.meetsSixMonthResidency) {
        setResidencyCheck({
          status: "under_six_months",
          message:
            "Not eligible yet. Your official Barangay 532 record shows less than 6 months of residency."
        });
        return;
      }

      if (data.autofill?.middleName) setMiddleName(data.autofill.middleName);
      if (data.autofill?.houseNo) setHouseNo(data.autofill.houseNo);
      if (data.autofill?.streetName) {
        const matchedStreet = BRGY_STREETS.find(
          (st) => st.toLowerCase() === data.autofill.streetName.trim().toLowerCase()
        );
        setStreet(matchedStreet || "Other");
      }
      if (data.autofill?.dateStarted) {
        setDateStarted(data.autofill.dateStarted.slice(0, 10));
      }

      setResidencyCheck({
        status: "verified",
        message:
          "Verified Barangay 532 Resident Found! Your eligible details have been auto-filled.",
        dateStarted: data.autofill?.dateStarted || ""
      });
    } catch (err) {
      setResidencyCheck({
        status: "error",
        message: "Cannot reach the server to verify residency. Please try again."
      });
    } finally {
      setIsCheckingResidency(false);
    }
  }
  useEffect(() => {
    if (!submitted) return;

    async function prepareImage() {
      try {
        const canvas = document.createElement("canvas");
        const scale = 3;
        canvas.width = 750 * scale;
        canvas.height = 520 * scale;
        const ctx = canvas.getContext("2d");
        ctx.scale(scale, scale);

        const [brgySeal, manilaSeal, bpLogo, asensadoLogo] = await Promise.all([
          loadSealImage("/brgy532-seal.png"),
          loadSealImage("/manila-seal.jpg"),
          loadSealImage("/bagong-pilipinas.webp"),
          loadSealImage("/asensadong-532.png"),
        ]);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#0B2C6B";
        ctx.fillRect(0, 0, canvas.width, 100);
        ctx.fillStyle = "#FACC15";
        ctx.fillRect(0, 100, canvas.width, 6);

        drawCanvasSeal(ctx, brgySeal, 48, 50, 26, "BRGY", 2);
        drawCanvasSeal(ctx, manilaSeal, 108, 50, 26, "MANILA", 2);
        drawCanvasSeal(ctx, bpLogo, 168, 50, 26, "BP", 18);
        drawCanvasSeal(ctx, asensadoLogo, 228, 50, 26, "532", 2);

        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";

        ctx.fillStyle = "#FDE68A";
        ctx.font = "bold 12px Arial, sans-serif";
        ctx.fillText("REPUBLIC OF THE PHILIPPINES • CITY OF MANILA", 270, 32);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 20px Arial, sans-serif";
        ctx.fillText("BARANGAY 532, ZONE 53 – SAMPALOC, MANILA", 270, 60);

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "12px Arial, sans-serif";
        ctx.fillText("OFFICIAL APPOINTMENT SLIP & CLAIM STUB", 270, 82);

        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#0B2C6B";
        ctx.lineWidth = 2;
        ctx.fillRect(45, 125, 750 - 90, 90);
        ctx.strokeRect(45, 125, 750 - 90, 90);

        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 12px Arial, sans-serif";
        ctx.fillText("OFFICIAL REFERENCE NUMBER", 750 / 2, 150);
        ctx.fillStyle = "#0B2C6B";
        ctx.font = "bold 36px Courier New, monospace";
        ctx.fillText(submitted.ref, 750 / 2, 195);

        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 16px Arial, sans-serif";
        const reqTitle =
          submitted.type === "certificate"
            ? `CERTIFICATE REQUEST (${submitted.docType})`
            : `${submitted.type.toUpperCase()} ASSISTANCE`;

        ctx.fillText(`Applicant Name:  ${submitted.fullName}`, 50, 250);
        ctx.fillText(`Transaction:     ${reqTitle}`, 50, 280);
        ctx.fillStyle = "#0B2C6B";
        ctx.font = "bold 16px Arial, sans-serif";
        ctx.fillText(`Schedule Date:   ${submitted.chosenDate}`, 50, 310);
        ctx.fillText(`Time Batch:      ${submitted.chosenTime || "Morning Batch • 08:00 AM - 09:00 AM"}`, 50, 340);

        ctx.fillStyle = "#eff6ff";
        ctx.strokeStyle = "#93c5fd";
        ctx.lineWidth = 1.5;
        ctx.fillRect(45, 360, 750 - 90, 125);
        ctx.strokeRect(45, 360, 750 - 90, 125);

        ctx.fillStyle = "#0B2C6B";
        ctx.font = "bold 14px Arial, sans-serif";
        if (submitted.type === "certificate") {
          ctx.fillText("IMPORTANT REMINDER FOR PICKUP:", 60, 387);
          ctx.fillStyle = "#1e293b";
          ctx.font = "14px Arial, sans-serif";
          ctx.fillText("• Please present this Claim Stub (or screenshot) and 1 Valid ID", 60, 415);
          ctx.fillText("  when claiming your document at Barangay Hall 532.", 60, 437);
        } else {
          ctx.fillText(`REQUIREMENTS TO BRING ON ${submitted.chosenDate}:`, 60, 387);
          ctx.fillStyle = "#1e293b";
          ctx.font = "14px Arial, sans-serif";
          (submitted.requirements || []).slice(0, 4).forEach((req, idx) => {
            ctx.fillText(`✓  ${req}`, 65, 413 + idx * 22);
          });
        }
        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 12px Arial, sans-serif";
        ctx.fillText("Present this slip at Barangay Hall 532 on your scheduled date & time.", canvas.width / 2, 520);

        canvas.toBlob((blob) => {
          if (blob) {
            setSlipImageUrl(window.URL.createObjectURL(blob));
          }
        }, "image/png");
      } catch (error) {
        console.error("Image generation failed:", error);
      }
    }

    prepareImage();
  }, [submitted]);

  const resetForm = () => {
    setSubmitted(null);
    setSlipImageUrl(null);
    setError("");
    setFirstName("");
    setMiddleName("");
    setLastName("");
    setResidencyCheck(null);
    setDob("");
    setMobile("");
    setHouseNo("");
    setStreet("");
    setDateStarted("");
    setDocType("");
    setAppType("New Application");
    setPurpose("");
    setSchoolName("");
    setGrade("");
    setSchoolYear("");
    setHospital("");
    setDiagnosis("");
    setCheckedReq([]);
    setReqNotes({});
    setChosenDate("");
    setChosenTime("");
    setSelectedType(null);
    setPrivacyAgreed(false);
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (!privacyAgreed) {
    toast.error("Please read and agree to the Data Privacy Notice (RA 10173) before submitting.");
    return;
  }
    setError("");

    setIsSubmitting(true);

    const validationError =
      !firstName.trim() || !lastName.trim() || !dob || !mobile || !houseNo || !street || !dateStarted || !chosenDate || !chosenTime
        ? "Please complete all required fields (including Schedule Date & Time)."
        : !isValidPHMobile(mobile)
          ? "Please enter a valid 11-digit Philippine mobile number starting with 09 (e.g., 09171234567)."
          : selectedType === "certificate" && !purpose
            ? "Please enter purpose."
            : selectedType === "educational" && (!schoolName || !grade)
              ? "Please fill school name and grade."
              : selectedType === "medical" && (!hospital || !diagnosis)
                ? "Please fill hospital and diagnosis."
                : selectedType !== "certificate" && checkedReq.length !== requirements.length
                  ? "Please check all requirements in the Requirements Checklist."
                  : !activeDays.includes(dayName(chosenDate))
                    ? `This day is not available. Available days: ${activeDays.join(", ")}`
                    : null;

    if (validationError) {
      setIsSubmitting(false);
      return setError(validationError);
    }

    if (selectedType !== "certificate" && remaining <= 0) {
      setIsSubmitting(false);
      return setShowZeroSlots(true);
    }

    if (residencyCheck?.status === "under_six_months") {
      setIsSubmitting(false);
      return setError(
        "Not eligible yet. Your official Barangay 532 record shows less than 6 months of residency."
      );
    }


    const startToCheck = residencyCheck?.dateStarted || dateStarted;

    const months = getMonthsBetween(startToCheck, new Date().toISOString().slice(0, 10));
    if (months < 6) {
      setIsSubmitting(false);
      return setError(`Not eligible yet. You have lived in Barangay 532 for ${months} month(s). You need 6 months.`);
    }

    const confirmation = await Swal.fire({
      title: "Verify Your Residency Details",
      html: `
        <div style="text-align: left; font-size: 0.92rem; line-height: 1.5; color: #334155;">
          <p style="margin-bottom: 10px;">
            Please confirm that the details below are true and accurate:
          </p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; margin-bottom: 12px;">
            <div><strong>Address:</strong> ${houseNo} ${street}, Barangay 532, Sampaloc, Manila</div>
            <div><strong>Residency Start Date:</strong> ${startToCheck}</div>
          </div>
          <p>
            <strong>Reminder:</strong> When you visit the Barangay Hall, staff will verify your residency and may ask for a <strong>relative, neighbor, or proof of address</strong> confirming that you actually reside at this exact location.
          </p>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0B2C6B",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, details are true",
      cancelButtonText: "Edit details",
      reverseButtons: true,
    });

    if (!confirmation.isConfirmed) {
      setIsSubmitting(false);
      return;
    }

    const newApp = {
      type: selectedType,
      docType: selectedType === "certificate" ? docType : "",
      purpose: selectedType === "certificate" ? `${appType} - ${purpose}` : purpose,
      fullName,
      dob,
      age: age || 0,
      mobile: mobile.replace(/\D/g, ""),
      address: `${houseNo} ${street}, Barangay 532, Sampaloc, Manila`,
      dateStarted,
      schoolName,
      grade,
      schoolYear,
      hospital,
      diagnosis,
      note,
      chosenDate,
      chosenTime,
      requirements: checkedReq,
      requirementNotes: reqNotes,
      privacyConsent: privacyAgreed,
    };

    try {
      const res = await fetch(`${apiUrl}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newApp),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsSubmitting(false);
        if (data.code === "NO_SLOTS") {
          return setShowZeroSlots(true);
        }
        return setError(data.message || "Server error: Failed to submit application.");
      }


      setSubmitted(data); // `data.ref` now comes directly from the server!
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (onRefreshBackend) onRefreshBackend(); // Refreshes slotCounts immediately

      toast.success("Application successfully submitted!");

    } catch (err) {
      setError("Cannot connect to the server. Please check your internet connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const labelClass = "block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2"
  const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] focus:border-transparent transition-all"
  const cardBoxClass = "w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm"

  const handleSecureDownload = async () => {
    try {
      const fileName = `${submitted.ref}-Appointment-Slip.png`;

      const link = document.createElement("a");
      link.href = slipImageUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download. Please press and hold the image on your screen to save it.");
    }
  };

  if (submitted) {
    return (
      <div className="bg-slate-100 min-h-screen p-6 font-sans">
        <div className="max-w-2xl mx-auto my-5 bg-white rounded-3xl p-8 sm:p-10 text-center shadow-md">
          <div className="bg-amber-50 text-amber-900 px-4 py-3 rounded-xl text-xs font-bold mb-6 flex items-center justify-center gap-2">
            <span>📌</span>
            <span>
              IMPORTANT: Your Appointment Slip has been generated! Please present it when you visit Barangay Hall 532.
            </span>
          </div>

          <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600 m-0">
            BARANGAY 532 • OFFICIAL CLAIM STUB
          </p>
          <h2 className="text-[#0B2C6B] text-3xl font-black m-0 mt-2 mb-4 tracking-tight">
            Request Received
          </h2>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl py-6 px-5 my-6">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest m-0">
              Reference No.
            </p>
            <p className="text-3xl sm:text-4xl font-black text-[#0B2C6B] my-2 font-mono tracking-wider">
              {submitted.ref}
            </p>
            <p className="text-sm text-slate-700 m-0 font-bold">
              Applicant: <span className="uppercase">{submitted.fullName}</span>
            </p>
          </div>

          <p className="text-base text-slate-800 m-0">
            <b>{submitted.type === "certificate" ? submitted.docType : submitted.type.toUpperCase() + " ASSISTANCE"}</b> • Chosen Date: <b>{submitted.chosenDate}</b>
          </p>
          <p className="text-sm text-[#0B2C6B] font-extrabold mt-2 mb-0">
            ⏰ Time Schedule: {submitted.chosenTime || "Morning Batch • 08:00 AM - 09:00 AM"}
          </p>

          {submitted.type === "certificate" ? (
            <div className="bg-emerald-50 p-5 rounded-2xl mt-6 text-emerald-900 text-sm">
              <b>We will notify you when your certificate is READY FOR PICKUP.</b>
              <p className="m-0 mt-2 text-xs">
                Bring a valid ID and this Appointment Slip on <b>{submitted.chosenDate} ({submitted.chosenTime})</b>.
              </p>
            </div>
          ) : (
            <div className="bg-blue-50 p-5 rounded-2xl mt-6 text-left text-sm">
              <b className="text-[#0B2C6B]">
                Requirements to Bring on {submitted.chosenDate} ({submitted.chosenTime || "Morning Batch • 08:00 AM - 09:00 AM"}):
              </b>
              <ul className="m-0 mt-2 pl-5 space-y-1.5 text-slate-700">
                {submitted.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8 print:hidden">
            {slipImageUrl ? (
              <button
                type="button"
                onClick={handleSecureDownload}
                className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition"
              >
                📥 Download Image
              </button>
            ) : (
              <button
                disabled
                className="py-3 px-4 bg-emerald-400 text-white rounded-xl font-bold text-xs cursor-not-allowed"
              >
                ⏳ Generating Image...
              </button>
            )}

            <button type="button" onClick={() => window.print()} className="py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs transition">
              🖨️ Print PDF
            </button>
            <button type="button" onClick={() => { navigator.clipboard.writeText(submitted.ref); toast.success("Copied to clipboard!"); }} className="py-3 px-4 bg-white hover:bg-slate-50 text-[#0B2C6B] border border-slate-300 rounded-xl font-bold text-xs transition">
              📋 Copy Ref No.
            </button>
          </div>
          <button type="button" onClick={resetForm} className="mt-4 w-full py-4 bg-[#0B2C6B] hover:bg-blue-900 text-white rounded-xl font-bold text-sm transition print:hidden">
            Fill Another Application
          </button>
        </div>
      </div>
    )
  }

  if (isMessenger) {
    return (
      <div className="bg-slate-800 min-h-screen p-6 font-sans flex flex-col items-center justify-center text-center">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-3 bg-red-500"></div>

          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-[#0B2C6B] text-2xl font-black m-0 mb-3 tracking-tight">
            Action Required
          </h2>

          <p className="text-slate-600 text-sm font-medium mb-6">
            You are currently using the Facebook Messenger browser, which <b>blocks file downloads</b>. You will not be able to save your Appointment Slip here.
          </p>


          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6 text-left">
            <p className="text-sm font-bold text-slate-800 m-0 mb-2">How to fix this right now:</p>
            <ol className="text-sm text-slate-600 m-0 pl-5 space-y-2 font-medium">
              <li>Tap the <b>three dots ( ⋮ )</b> at the top right of your screen.</li>
              <li>Select <b>"Open in Chrome"</b> or <b>"Open in System Browser"</b>.</li>
            </ol>
          </div>

          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest m-0">
            BARANGAY 532 ASSISTANCE PORTAL
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16 font-sans text-slate-900">
      <div onClick={handleLogoClick} className="sticky top-0 z-50 bg-[#0B2C6B] text-white border-b-4 border-amber-400 shadow-md cursor-pointer select-none">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">

          <div className="flex flex-col md:flex-row items-center gap-4 lg:gap-6 w-full md:w-auto">


            <div className="flex flex-wrap justify-center items-center gap-2 shrink-0">
              <SealBadge src="/asensadong-532.png" alt="Asensadong 532" fallbackText="532" padding="p-0.5" />
              <SealBadge src="/brgy532-seal.png" alt="Barangay 532 Seal" fallbackText="BRGY 532" padding="p-0.2" />
              <SealBadge src="/manila-seal.jpg" alt="Manila Seal" fallbackText="MANILA" padding="p-0.5" />
              <SealBadge src="/bagong-pilipinas.webp" alt="Bagong Pilipinas" fallbackText="BP" padding="p-2" />
            </div>

            <div className="text-center md:text-left">
              <p className="text-[10px] tracking-[0.15em] text-amber-300 m-0 font-bold uppercase sm:block">Republic of the Philippines • City of Manila</p>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black my-0.5 tracking-tight">BARANGAY 532, ZONE 53</h1>
              <p className="text-xs lg:text-sm text-slate-300 m-0 sm:block">Official Assistance Portal</p>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end shrink-0">
            <span className="text-[10px] font-black text-blue-300 uppercase tracking-widest mb-0.5">
              Philippine Time
            </span>
            <span className="text-sm font-bold text-white tracking-wide">
              {currentTime.toLocaleString("en-PH", {
                timeZone: "Asia/Manila",
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10 pt-10">

        <div className="flex flex-col lg:flex-row gap-8 justify-between items-start">
          <div className="flex-1 max-w-3xl">
            <p className="text-[11px] lg:text-xs tracking-[0.15em] text-amber-600 font-extrabold m-0 uppercase mb-2">
              BARANGAY 532 • SAMPALOC, MANILA
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B2C6B] tracking-tight m-0">
              Assistance Application
            </h2>

            <p className="text-sm lg:text-base text-slate-600 mt-3 font-medium">
              Select a service below to begin your application.
            </p>

          </div>

          <div className="w-full lg:w-[420px] shrink-0">
            <TrackingBox selectedType={selectedType} />


          </div>

        </div>

        <div>
          <h3 className="text-slate-900 text-lg font-black m-0 mb-4 tracking-tight">
            What do you need?
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TYPES.map((t) => {
              const isSelected = selectedType === t.id
              const slotsLeft = t.id !== "certificate"
                ? Math.max(0, (settings[t.id]?.totalSlots || 0) - (slotCounts?.[t.id] || 0))
                : null
              const cardDays = t.id === "certificate"
                ? ["Mon", "Wed", "Fri"]
                : settings[t.id]?.scheduleDays || ["Mon", "Wed", "Fri"]

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedType(t.id);
                    setFirstName("");
                    setMiddleName("");
                    setLastName("");
                    setResidencyCheck(null);
                    setDob("");
                    setMobile("");
                    setHouseNo("");
                    setStreet("");
                    setDateStarted("");
                    setDocType(certificateTypes[0]);
                    setPurpose("");
                    setSchoolName("");
                    setGrade("");
                    setSchoolYear("2025–2026");
                    setHospital("");
                    setDiagnosis("");
                    setCheckedReq([]);
                    setReqNotes({});
                    setChosenDate("");
                    setChosenTime("");
                    setError("");
                    setAppType("New Application");
                  }}
                  className={`text-left p-6 lg:p-8 rounded-3xl transition-all duration-200 flex flex-col justify-between min-h-[220px] group outline-none ${isSelected
                    ? "bg-[#0B2C6B] shadow-xl ring-2 ring-[#0B2C6B] ring-offset-4 ring-offset-slate-50 border-transparent transform scale-[1.02]"
                    : "bg-white border border-slate-200 hover:border-[#0B2C6B]/30 hover:shadow-md shadow-sm"
                    }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-4">
                      <span className={`text-3xl transition-transform duration-200 ${isSelected ? "scale-110" : "group-hover:scale-110"}`}>
                        {t.icon}
                      </span>
                      {t.id === "certificate" ? (
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full tracking-wider uppercase ${isSelected ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"}`}>
                          PICKUP
                        </span>
                      ) : (
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full tracking-wider uppercase ${slotsLeft > 0 ? (isSelected ? "bg-emerald-400/20 text-emerald-100" : "bg-emerald-100 text-emerald-800") : (isSelected ? "bg-red-400/20 text-red-100" : "bg-red-100 text-red-800")}`}>
                          {slotsLeft} left
                        </span>
                      )}
                    </div>
                    <span className={`font-black text-lg whitespace-pre-line leading-tight block mb-2 tracking-tight ${isSelected ? "text-white" : "text-[#0B2C6B]"}`}>
                      {t.label}
                    </span>
                    <div className={`text-[11px] flex items-center gap-1.5 font-bold mb-2 ${isSelected ? "text-blue-200" : "text-slate-500"}`}>
                      <span>📅</span>
                      <span>{cardDays.join(" • ")}</span>
                    </div>
                    <p className={`text-xs m-0 leading-relaxed ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                      {t.desc}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {!selectedType ? (
          <div className="bg-slate-200/40 rounded-3xl border-2 border-slate-300 border-dashed text-center flex flex-col items-center justify-center py-20 px-4 transition-all">
            <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center text-3xl mb-4">
              👋
            </div>
            <h3 className="text-slate-800 font-black text-xl m-0 mb-1 tracking-tight">
              Ready to apply?
            </h3>
            <p className="text-slate-500 text-sm m-0 max-w-sm font-medium">
              Tap one of the assistance types above to open the application form.
            </p>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-8 pb-10">
            <div className={cardBoxClass}>
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h3 className="m-0 text-[#0B2C6B] text-xl font-black tracking-tight">Personal Information</h3>
                <p className="text-xs text-slate-500 m-0 mt-1 font-medium">Please ensure all details match your valid ID.</p>
              </div>

              {/* Name Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5">
                <div>
                  <label className={labelClass}>FIRST NAME *</label>
                  <input
                    value={firstName}
                    onChange={(e) => handleFirstNameChange(e.target.value)}
                    placeholder="Juan"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>MIDDLE NAME</label>
                  <input
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    placeholder="Santos (Optional)"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>LAST NAME *</label>
                  <input
                    value={lastName}
                    onChange={(e) => handleLastNameChange(e.target.value)}
                    placeholder="Dela Cruz"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* DOB + Age + Verify Button Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5 items-end">
                <div className="lg:col-span-6">
                  <label className={labelClass}>DATE OF BIRTH (MM / DD / YYYY) *</label>
                  <EasyDateSelect value={dob} onChange={handleDobChange} selectClass={inputClass} />
                </div>
                <div className="lg:col-span-2">
                  <label className={labelClass}>AGE</label>
                  <input
                    value={age}
                    readOnly
                    placeholder="Auto"
                    className={`${inputClass} bg-slate-100 text-slate-700 font-bold text-center border-slate-200`}
                  />
                </div>
                <div className="lg:col-span-4">
                  <button
                    type="button"
                    onClick={handleCheckResidency}
                    disabled={isCheckingResidency || !firstName.trim() || !lastName.trim() || !dob}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-0 ${isCheckingResidency || !firstName.trim() || !lastName.trim() || !dob
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-[#0B2C6B] hover:bg-blue-900 text-white shadow-sm cursor-pointer"
                      }`}
                  >
                    {isCheckingResidency ? "Checking..." : "Verify Residency & Auto-Fill"}
                  </button>
                </div>
              </div>

              {/* Residency Verification Status Banner */}
              {residencyCheck && (
                <div
                  className={`px-4 py-3 rounded-xl text-xs mb-5 font-semibold border ${residencyCheck.status === "verified"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : residencyCheck.status === "not_found"
                      ? "bg-amber-50 border-amber-200 text-amber-900"
                      : "bg-red-50 border-red-200 text-red-700"
                    }`}
                >
                  {residencyCheck.status === "verified" && "✅ "}
                  {residencyCheck.status === "not_found" && "ℹ️ "}
                  {(residencyCheck.status === "under_six_months" || residencyCheck.status === "error") && "⚠️ "}
                  {residencyCheck.message}
                </div>
              )}

              {/* Your existing MOBILE NO. + DATE STARTED row stays right below here */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
              </div><div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
                <div className="lg:col-span-5">
                  <label className={labelClass}>MOBILE NO. *</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={mobile}
                    onChange={(e) => { setMobile(e.target.value.replace(/\D/g, "").slice(0, 11)) }}
                    placeholder="09XXXXXXXXX"
                    className={`${inputClass} ${mobile && !isValidPHMobile(mobile) ? "border-red-500 bg-red-50 focus:ring-red-500" : mobile && isValidPHMobile(mobile) ? "border-emerald-500 bg-emerald-50 focus:ring-emerald-600" : ""
                      }`}
                  />
                  {mobile && !isValidPHMobile(mobile) && <p className="m-0 mt-1.5 text-[11px] font-bold text-red-600">Enter a valid 11-digit PH mobile number starting with 09.</p>}
                </div>
                <div className="lg:col-span-7">
                  <label className={labelClass}>DATE STARTED LIVING IN BARANGAY 532 *</label>
                  <EasyDateSelect value={dateStarted} onChange={setDateStarted} selectClass={inputClass} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>HOUSE NO. *</label>
                  <input value={houseNo} onChange={(e) => setHouseNo(e.target.value)} placeholder="e.g. 1238" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>STREET *</label>
                  <select value={street} onChange={(e) => setStreet(e.target.value)} className={inputClass}>
                    <option value="">Select street...</option>
                    {BRGY_STREETS.map((st) => (<option key={st} value={st}>{st}</option>))}
                  </select>
                </div>
              </div>

              {selectedType === "certificate" && (
                <div className="border-t border-slate-100 mt-8 pt-6">
                  <h4 className="m-0 mb-4 text-[#0B2C6B] text-sm font-black tracking-wide uppercase">Certificate Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className={labelClass}>DOCUMENT TYPE *</label>
                      <CustomDropdown
                        value={docType}
                        onChange={setDocType}
                        options={certificateTypes}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>APPLICATION TYPE *</label>
                      <CustomDropdown
                        value={appType}
                        onChange={setAppType}
                        options={["New Application", "Renewal"]}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>SPECIFIC PURPOSE *</label>
                      <input
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        placeholder="e.g. EMPLOYMENT"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {selectedType === "educational" && (
                <div className="border-t border-slate-100 mt-8 pt-6">
                  <h4 className="m-0 mb-4 text-[#0B2C6B] text-sm font-black tracking-wide uppercase">Educational Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className={labelClass}>SCHOOL NAME *</label>
                      <input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>GRADE / YEAR LEVEL *</label>
                      <input value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="e.g. Grade 10" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>SCHOOL YEAR *</label>
                      <input value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)} placeholder="e.g. 2025–2026" className={inputClass} />
                    </div>
                  </div>
                </div>
              )}

              {selectedType === "medical" && (
                <div className="border-t border-slate-100 mt-8 pt-6">
                  <h4 className="m-0 mb-4 text-[#0B2C6B] text-sm font-black tracking-wide uppercase">Medical Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className={labelClass}>HOSPITAL / CLINIC *</label>
                      <input value={hospital} onChange={(e) => setHospital(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>DIAGNOSIS / ILLNESS *</label>
                      <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className={inputClass} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedType !== "certificate" && (
              <div className={cardBoxClass}>
                <div className="border-b border-slate-100 pb-4 mb-6">
                  <h3 className="m-0 text-[#0B2C6B] text-xl font-black tracking-tight">Requirements Checklist</h3>
                  <p className="text-xs text-slate-500 m-0 mt-1 font-medium">Tick each requirement you have ready. Bring the originals on your schedule date.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {requirements.map((r) => (
                    <div key={r} className={`border rounded-2xl p-4 flex flex-col justify-between transition-all ${checkedReq.includes(r) ? 'border-[#0B2C6B] bg-blue-50/30 ring-1 ring-[#0B2C6B]' : 'border-slate-200 bg-white'}`}>
                      <label className="flex items-start gap-3 font-bold text-sm text-slate-900 cursor-pointer mb-3">
                        <input type="checkbox" checked={checkedReq.includes(r)} onChange={() => toggleReq(r)} className="w-4 h-4 mt-0.5 accent-[#0B2C6B] rounded cursor-pointer" />
                        <span className="leading-snug">{r}</span>
                      </label>
                      <input type="text" placeholder="Note / Reference (optional)" value={reqNotes[r] || ""} onChange={(e) => setReqNotes({ ...reqNotes, [r]: e.target.value })} className={`${inputClass} !py-2 !text-xs`} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={cardBoxClass}>
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h3 className="m-0 text-[#0B2C6B] text-xl font-black tracking-tight">Schedule Your Visit</h3>
                <p className="text-xs text-slate-500 m-0 mt-1 font-medium">Choose an available date and time batch.</p>
              </div>

              <label className={labelClass}>TAP YOUR PREFERRED VISIT DATE *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                {nextDates.map((d) => {
                  const { shortDate, weekday } = formatPrettyDate(d)
                  const active = chosenDate === d
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setChosenDate(d)}
                      className={`px-3 py-3 rounded-xl text-center cursor-pointer transition-all outline-none ${active ? "bg-[#0B2C6B] text-white shadow-md ring-2 ring-[#0B2C6B] ring-offset-2 border-transparent" : "border border-slate-200 bg-white hover:border-[#0B2C6B]/40 hover:bg-blue-50/50"
                        }`}
                    >
                      <div className={`font-black text-sm mb-0.5 ${active ? "text-white" : "text-slate-900"}`}>{shortDate}</div>
                      <div className={`text-[11px] font-bold uppercase tracking-wider ${active ? "text-blue-200" : "text-slate-500"}`}>{weekday}</div>
                    </button>
                  )
                })}
              </div>

              <label className={labelClass}>CHOOSE TIME SCHEDULE BATCH *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
                {activeTimeSlots.map((slotStr) => {
                  const parts = slotStr.split("•")
                  const batchLabel = parts.length > 1 ? parts[0].trim() : "Schedule Batch"
                  const timeRange = parts.length > 1 ? parts[1].trim() : slotStr.trim()
                  const active = chosenTime === slotStr

                  return (
                    <button
                      key={slotStr}
                      type="button"
                      onClick={() => setChosenTime(slotStr)}
                      className={`px-4 py-4 rounded-xl text-center cursor-pointer transition-all outline-none ${active ? "bg-[#0B2C6B] text-white shadow-md ring-2 ring-[#0B2C6B] ring-offset-2 border-transparent" : "border border-slate-200 bg-white hover:border-[#0B2C6B]/40 hover:bg-blue-50/50"
                        }`}
                    >
                      <div className={`font-black text-[10px] uppercase tracking-widest mb-1 ${active ? "text-blue-200" : "text-slate-500"}`}>{batchLabel}</div>
                      <div className={`text-sm font-black ${active ? "text-white" : "text-slate-900"}`}>{timeRange}</div>
                    </button>
                  )
                })}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm font-bold mb-5 flex items-start gap-2">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* RA 10173 DATA PRIVACY CONSENT */}
<div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-300 space-y-2.5">
  <label className="flex items-start gap-3 cursor-pointer select-none">
    <input
      type="checkbox"
      checked={privacyAgreed}
      onChange={(e) => setPrivacyAgreed(e.target.checked)}
      required
      className="mt-1 w-4 h-4 rounded border-slate-400 text-[#0B2C6B] focus:ring-[#0B2C6B] shrink-0 cursor-pointer"
    />
    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
      <strong className="text-[#0B2C6B] font-black">Data Privacy Notice (RA 10173):</strong>{" "}
      I voluntarily consent to the collection, processing, and secure storage of my personal and
      sensitive information (including date of birth, contact details, address, and academic or
      medical records) by <strong>Barangay 532, Zone 53 – Sampaloc, Manila</strong> solely for
      evaluating, processing, and releasing my requested certificate or assistance program. My
      information will not be shared with unauthorized third parties and will be retained only in
      accordance with official barangay record-keeping rules.
    </span>
  </label>
</div>

              <button
                type="submit"
                disabled={isSubmitting || !privacyAgreed}
                className={`w-full py-4 rounded-xl text-base font-black tracking-wide transition-all shadow-md border-0 disabled:opacity-50 disabled:cursor-not-allowed ${isSubmitting
                  ? "bg-slate-400 cursor-not-allowed text-slate-100"
                  : "bg-[#0B2C6B] hover:bg-blue-900 text-white hover:shadow-lg cursor-pointer"
                  }`}
              >
                {isSubmitting ? "Submitting..." : "Submit Application ›"}
              </button>
            </div>
          </form>
        )}

        <div className="text-center pt-2 text-xs text-slate-400 font-medium">
          <p className="m-0 mb-2">🏛️ Barangay 532, Zone 53 – Sampaloc, Manila • 📞 Visit the Barangay Hall on your chosen date</p>
          <button type="button" onClick={onSecretary} className="text-slate-400 hover:text-[#0B2C6B] underline text-xs cursor-pointer bg-transparent border-0 font-bold transition-colors">
            🔒 Barangay Official Login
          </button>
        </div>
      </div>

      {showZeroSlots && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-all">
          <div className="bg-white p-8 rounded-3xl max-w-sm text-center shadow-2xl border border-slate-200 transform scale-100">
            <h2 className="text-[#0B2C6B] text-xl font-black m-0 mb-2 tracking-tight">Zero slots left</h2>
            <p className="text-slate-600 text-sm mb-6 font-medium leading-relaxed">
              Sorry, all slots for this assistance are already filled. Please wait for the next batch announcement from the Barangay.
            </p>
            <button onClick={() => setShowZeroSlots(false)} className="w-full py-3.5 bg-[#0B2C6B] text-white rounded-xl font-bold text-sm cursor-pointer border-0 shadow-md hover:bg-blue-900 transition-colors">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}