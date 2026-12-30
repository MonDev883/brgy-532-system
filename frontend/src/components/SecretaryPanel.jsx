import { useState, useEffect } from "react"
import { LogOut, FileText, Eye, EyeOff, Plus, X, Clock, Search } from "lucide-react"
import CertificatePreview from "./CertificatePreview"
import BlotterPreview from "./BlotterPreview"
import { useBarangay } from "../context/BarangayContext"
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const STAFF_ROLES = [
  { value: "Staff", label: "General Staff" },
  { value: "Secretary", label: "Barangay Secretary" },
  { value: "Captain", label: "Punong Barangay (Captain)" },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export const DEFAULT_TIME_SLOTS = [
  "Morning Batch • 08:00 AM - 09:00 AM",
  "Morning Batch • 10:00 AM - 11:00 AM",
  "Afternoon Batch • 01:00 PM - 02:00 PM",
  "Afternoon Batch • 02:00 PM - 03:00 PM",
]

const formatEncodedDate = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).replace(/,/g, "");
};

//Helper function
const getTodayDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const EMPTY_BLOTTER = {
  caseNo: "",
  complainant: "",
  complainantAddress: "",
  complainantContact: "",
  respondent: "",
  respondentAddress: "",
  respondentContact: "",
  date: getTodayDate(),
  time: "",
  place: "",
  narrative: "",
};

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

export default function SecretaryPanel({ onLogout }) {
  const {
    settings,
    setSettings,
    applications,
    setApplications,
    API_URL: apiUrl,
    fetchBackendData: onRefreshedBackend,
    token,
  } = useBarangay();

  const [newReq, setNewReq] = useState({ educational: "", medical: "", financial: "" })
  const [newTime, setNewTime] = useState({ educational: "", medical: "", financial: "" })
  const [newBatchType, setNewBatchType] = useState({ educational: "Morning Batch", medical: "Morning Batch", financial: "Morning Batch" })

  const [viewCert, setViewCert] = useState(null)
  const [viewBlotter, setViewBlotter] = useState(null)
  const [viewDetails, setViewDetails] = useState(null)

  const [assistFilter, setAssistFilter] = useState("all")
  const [assistSearch, setAssistSearch] = useState("")
  const [assistStatusFilter, setAssistStatusFilter] = useState("all")

  const [certSearch, setCertSearch] = useState("")
  const [blotterSearch, setBlotterSearch] = useState("")

  // PAGINATION STATES
  const [assistPage, setAssistPage] = useState(1);
  const ASSIST_ITEMS_PER_PAGE = 10;

  const [certPage, setCertPage] = useState(1);
  const CERT_ITEMS_PER_PAGE = 10;

  const [blotterPage, setBlotterPage] = useState(1);
  const BLOTTER_ITEMS_PER_PAGE = 10;

  const [staffPage, setStaffPage] = useState(1);
  const STAFF_ITEMS_PER_PAGE = 5;

  const [savedNotice, setSavedNotice] = useState("")
  const [activeTab, setActiveTab] = useState("educational")
  const [savedScroll, setSavedScroll] = useState(0);
  const [openDropdownKey, setOpenDropdownKey] = useState(null);
  const [newRole, setNewRole] = useState("Staff");
  const userRole = localStorage.getItem("brgy532_role") || "Staff";
  const [staffUsers, setStaffUsers] = useState([]);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [userMsg, setUserMsg] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  // --- ARCHIVES STATE ---
  const [archivedBlotters, setArchivedBlotters] = useState([]);
  const [archivedRequests, setArchivedRequests] = useState([]);
  const [showArchives, setShowArchives] = useState(false); // Used to toggle the Archives UI
  const [archiveBlotterSearch, setArchiveBlotterSearch] = useState("");
  const [archiveReqSearch, setArchiveReqSearch] = useState("");



  useEffect(() => {
    if (!token && onLogout) {
      onLogout();
    }
  }, [token, onLogout]);

  useEffect(() => {
    if (viewCert || viewBlotter) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (!viewCert && !viewBlotter && savedScroll > 0) {
      window.scrollTo({ top: savedScroll, behavior: "instant" });
    }
  }, [viewCert, viewBlotter, savedScroll]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);


  useEffect(() => {
    if (userRole === "Secretary") {
      const token = localStorage.getItem("brgy532_token");
      fetch(`${apiUrl}/auth/users`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          if (Array.isArray(data)) setStaffUsers(data);
        })
        .catch((err) => console.error("Failed to load staff users:", err));
    }
  }, [apiUrl, userRole]);

  // RESTORED: The missing function declaration that caused the parse error!
  async function handleCreateUser(e) {
    e.preventDefault();
    setUserMsg("");

    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
    if (!strongPasswordRegex.test(newPassword)) {
      setUserMsg("❌ Password must be at least 8 characters and include uppercase, lowercase, number, and special character.");
      return;
    }

    try {
      const token = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` // ADDED: Security token
        },
        body: JSON.stringify({ username: newUsername, password: newPassword, role: newRole }),
      });
      const data = await res.json();

      if (res.ok) {
        setUserMsg("✅ Account created successfully!");
        setNewUsername("");
        setNewPassword("");
        setNewRole("Staff");

        const refreshRes = await fetch(`${apiUrl}/auth/users`, {
          headers: { "Authorization": `Bearer ${token}` } // ADDED: Security token
        });
        setStaffUsers(await refreshRes.json());
      } else {
        setUserMsg("❌ " + data.message);
      }
    } catch (err) {
      setUserMsg("❌ Cannot connect to server.");
    }
  }

  const [blotterForm, setBlotterForm] = useState(EMPTY_BLOTTER);
  const [blotters, setBlotters] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("brgy532_token");
    fetch(`${apiUrl}/blotters`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBlotters(data);
      })
      .catch((err) => console.error("Failed to load blotters:", err));
  }, [apiUrl]);

  function updateTotal(type, val) {
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], totalSlots: val === "" ? "" : Math.max(0, Number(val)) },
    }))
  }

  function toggleDay(type, day) {
    const current = settings[type].scheduleDays || []
    const next = current.includes(day) ? current.filter((d) => d !== day) : [...current, day]
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], scheduleDays: next },
    }))
  }

  function getTimeSlots(type) {
    return settings[type]?.timeSlots && settings[type].timeSlots.length > 0
      ? settings[type].timeSlots : DEFAULT_TIME_SLOTS
  }

  function addTimeSlot(type) {
    const rawTime = (newTime[type] || "").trim()
    if (!rawTime) return
    const batchPrefix = newBatchType[type] || "Morning Batch"
    const formatted = rawTime.includes("•") ? rawTime : `${batchPrefix} • ${rawTime}`
    const current = getTimeSlots(type)
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], timeSlots: [...current, formatted] },
    }))
    setNewTime((prev) => ({ ...prev, [type]: "" }))
  }

  function editTimeSlot(type, index, updatedValue) {
    const current = [...getTimeSlots(type)]
    current[index] = updatedValue
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], timeSlots: current },
    }))
  }

  function deleteTimeSlot(type, index) {
    const current = getTimeSlots(type).filter((_, idx) => idx !== index)
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], timeSlots: current },
    }))
  }

  function addReq(type) {
    const val = (newReq[type] || "").trim()
    if (!val) return
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], requirements: [...prev[type].requirements, val] },
    }))
    setNewReq((prev) => ({ ...prev, [type]: "" }))
  }

  function deleteReq(type, req) {
    setSettings((prev) => ({
      ...prev,
      [type]: { ...prev[type], requirements: prev[type].requirements.filter((r) => r !== req) },
    }))
  }

  async function handleSaveSettings(type) {


    try {
      const token = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/assistance/settings/${type.toLowerCase()}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(settings[type.toLowerCase()]),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to save settings.");
        return;
      }
      toast.success(`${type.toUpperCase()} settings saved!`);
      if (onRefreshedBackend) onRefreshedBackend();
    } catch (err) {
      toast.error("Cannot connect to server. Please check your connection.");
    }
  }

  // --- HOLIDAY / CLOSED DATES MANAGER ---
  const [holidayDate, setHolidayDate] = useState("");
  const [holidayReason, setHolidayReason] = useState("");
  const [holidayMsg, setHolidayMsg] = useState("");
  const [savingHolidays, setSavingHolidays] = useState(false);

  const closedDates = settings?.holidays?.closedDates || [];

  async function saveClosedDates(nextList, successText) {
    setSavingHolidays(true);
    setHolidayMsg("");
    try {
      const authToken = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/assistance/settings/holidays`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ closedDates: nextList }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setHolidayMsg(`❌ ${data.message || "Failed to save closed dates."}`);
        return false;
      }

      setSettings((prev) => ({
        ...prev,
        holidays: {
          closedDates: Array.isArray(data.closedDates) ? data.closedDates : nextList,
        },
      }));
      setHolidayMsg(`✅ ${successText}`);
      toast.success(successText);
      if (onRefreshedBackend) onRefreshedBackend();
      return true;
    } catch (err) {
      console.error("Failed to update closed dates:", err);
      setHolidayMsg("❌ Network error while saving closed dates.");
      return false;
    } finally {
      setSavingHolidays(false);
    }
  }

  async function handleAddHoliday(e) {
    e.preventDefault();
    if (!holidayDate) {
      setHolidayMsg("❌ Please pick a date first.");
      return;
    }

    const cleanReason = holidayReason.trim() || "Holiday / Barangay Hall Closed";
    const filtered = closedDates.filter((item) => item.date !== holidayDate);
    const nextList = [...filtered, { date: holidayDate, reason: cleanReason }].sort(
      (a, b) => a.date.localeCompare(b.date)
    );

    const ok = await saveClosedDates(
      nextList,
      `Closed date ${holidayDate} (${cleanReason}) saved.`
    );
    if (ok) {
      setHolidayDate("");
      setHolidayReason("");
    }
  }

  async function handleRemoveHoliday(dateToRemove) {
    const nextList = closedDates.filter((item) => item.date !== dateToRemove);
    await saveClosedDates(nextList, `Removed ${dateToRemove} from closed dates.`);
  }

  function formatHolidayLabel(dateStr) {
    const dt = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(dt.getTime())) return dateStr;
    return dt.toLocaleDateString("en-PH", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  async function updateStatus(ref, nextStatus) {
    const currentApp = applications.find((a) => a.ref === ref);
    if (!currentApp) return;

    const currentStatus = currentApp.status;
    const statusError =
      ["Released", "Rejected", "Claimed"].includes(currentStatus)
        ? `This record is already marked "${currentStatus}" and cannot be changed.`
        : currentStatus === "Approved" && nextStatus !== "Released"
          ? 'This application is already "Approved". You can only click "Mark Released".'
          : nextStatus === "Released" && currentStatus !== "Approved"
            ? 'Please click "Approve" first before marking as "Released".'
            : currentStatus === "Ready for Pickup" && nextStatus !== "Claimed"
              ? 'This certificate is already "Ready for Pickup". You can only click "Mark Claimed".'
              : nextStatus === "Claimed" && currentStatus !== "Ready for Pickup"
                ? 'Please click "Mark Ready for Pickup" first before marking as "Claimed".'
                : null;

    if (statusError) {
      toast.error(statusError);
      return;
    }

    let remarks = "";
    if (nextStatus === "Rejected") {
      const reason = window.prompt("Enter reason for rejection (applicant will see this in tracking):", "Incomplete or unclear requirements.");
      if (reason === null) return; // User cancelled the prompt
      remarks = reason;
    }

    try {
      const token = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/requests/${ref}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus, remarks }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to update status.");
        return;
      }
      setApplications((prev) => prev.map((a) => (a.ref === ref ? { ...a, status: nextStatus, ...(remarks ? { remarks } : {}) } : a)));
      toast.success(`Status updated to ${nextStatus}!`);
      if (onRefreshedBackend) onRefreshedBackend();
    } catch (err) {
      toast.error("Cannot connect to server.");
    }
  }

  async function handleSaveAndPreviewBlotter(e) {
    if (e && e.preventDefault) e.preventDefault();
    const currentYear = new Date().getFullYear();
    const maxNum = blotters.reduce((max, b) => {
      const code = b.caseNo || b.id || "";
      const match = code.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return num > max ? num : max;
    }, 0);

    const autoCaseNo = `BLOTTER-${currentYear}-${String(maxNum + 1).padStart(3, "0")}`;

    const phMobileRegex = /^09\d{9}$/;

    // --- CHAINED TERNARY VALIDATION ---
    const validationError =
      !blotterForm.complainant?.trim() || !blotterForm.respondent?.trim() || !blotterForm.date || !blotterForm.place?.trim() || !blotterForm.narrative?.trim()
        ? "Please fill in Complainant Name, Respondent Name, Incident Date, Place, and Narative Report."
        : (blotterForm.complainantContact && !phMobileRegex.test(blotterForm.complainantContact))
          ? "Complainant contact must be exactly 11 digits and start with 09."
          : (blotterForm.respondentContact && !phMobileRegex.test(blotterForm.respondentContact))
            ? "Respondent contact must be exactly 11 digits and start with 09."
            : null;

    if (validationError) {
      toast.error(validationError);
      return;
    }
    const toastId = toast.loading('Saving blotter record...');

    try {
      const token = localStorage.getItem("brgy532_token");
      const payloadToSend = { ...blotterForm, caseNo: autoCaseNo };
      const res = await fetch(`${apiUrl}/blotters`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payloadToSend),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to save blotter.", { id: toastId });
        return;
      }
      setBlotters([data, ...blotters]);
      setSavedScroll(window.scrollY);
      setViewBlotter(data);
      setBlotterForm(EMPTY_BLOTTER);
      toast.success("Blotter saved successfully!", { id: toastId });
    } catch (err) {
      console.error("🚨 TRUE ERROR:", err);
      toast.error("Cannot connect to server.", { id: toastId });
    }
  }

  // --- ARCHIVE FUNCTIONS ---
  const archiveBlotter = async (caseNo) => {
    // 1. Show the stylish confirmation popup
    const result = await Swal.fire({
      title: 'Archive this blotter?',
      text: "It will be hidden from the active logbook.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0B2C6B', // Your custom blue
      cancelButtonColor: '#64748b',  // Slate gray
      confirmButtonText: 'Yes, Archive',
      cancelButtonText: 'Cancel'
    });

    // If they clicked Cancel, stop here
    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("brgy532_token");

      const res = await fetch(`${apiUrl}/blotters/${caseNo}/archive`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (res.ok) {
        // 2. Show the stylish success popup, then refresh
        await Swal.fire({
          title: 'Archived!',
          text: 'Blotter archived successfully.',
          icon: 'success',
          confirmButtonColor: '#0B2C6B'
        });
        window.location.reload();
      } else {
        const data = await res.json();
        Swal.fire('Error', data.message || "Failed to archive blotter", 'error');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Server Error', 'Failed to connect to the server', 'error');
    }
  };

  const archiveApplication = async (id) => {
    const result = await Swal.fire({
      title: 'Archive this application?',
      text: "It will be hidden from the active requests.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0B2C6B',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Archive',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("brgy532_token");

      const res = await fetch(`${apiUrl}/requests/${id}/archive`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (res.ok) {
        await Swal.fire({
          title: 'Archived!',
          text: 'Application archived successfully.',
          icon: 'success',
          confirmButtonColor: '#0B2C6B'
        });
        window.location.reload();
      } else {
        const data = await res.json();
        Swal.fire('Error', data.message || "Failed to archive application", 'error');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Server Error', 'Failed to connect to the server', 'error');
    }
  };

  async function updateBlotterStatus(id, nextStatus) {

    const target = blotters.find((b) => b.caseNo === id || b._id === id || b.id === id);

    if (!target) return;

    if (target.status === "Settled" || target.status === "Endorsed to Lupon") {
      toast.error(`Case ${target.caseNo || id} is already marked "${target.status}".`);
      return;
    }
    try {
      const token = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/blotters/${target.caseNo}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to update blotter status.");
        return;
      }

      setBlotters((prev) =>
        prev.map((b) => (b.caseNo === id || b._id === id || b.id === id) ? { ...b, status: nextStatus } : b)
      );
      toast.success(`Blotter marked as ${nextStatus}!`);
    } catch (err) {
      toast.error("Cannot connect to server.");
    }
  }

  // --- FETCH ARCHIVES FUNCTION ---
  const fetchArchives = async () => {
    try {
      const token = localStorage.getItem("brgy532_token");
      const headers = { "Authorization": `Bearer ${token}` };

      // Fetch both blotter and request archives simultaneously
      const [blotterRes, requestRes] = await Promise.all([
        fetch(`${apiUrl}/blotters/archives`, { headers }),
        fetch(`${apiUrl}/requests/archives`, { headers })
      ]);

      if (blotterRes.ok && requestRes.ok) {
        const blotterData = await blotterRes.json();
        const requestData = await requestRes.json();

        setArchivedBlotters(blotterData);
        setArchivedRequests(requestData);
        setShowArchives(true); // Switches the UI to show the archives
      } else {
        Swal.fire('Error', 'Failed to fetch archived records', 'error');
      }
    } catch (err) {
      console.error("Error fetching archives:", err);
      Swal.fire('Server Error', 'Could not connect to the server', 'error');
    }
  };

  // --- UNARCHIVE FUNCTIONS ---
  const unarchiveBlotter = async (caseNo) => {
    const result = await Swal.fire({
      title: 'Restore this blotter?',
      text: "It will be moved back to the active logbook.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0B2C6B',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Restore',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/blotters/${caseNo}/unarchive`, {
        method: "PATCH",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (res.ok) {
        await Swal.fire('Restored!', 'Blotter returned to the active logbook.', 'success');
        fetchArchives(); // Instantly refreshes the archive tables to remove it
      } else {
        const data = await res.json();
        Swal.fire('Error', data.message || "Failed to restore", 'error');
      }
    } catch (err) {
      Swal.fire('Server Error', 'Failed to connect to the server', 'error');
    }
  };

  const unarchiveApplication = async (id) => {
    const result = await Swal.fire({
      title: 'Restore this application?',
      text: "It will be moved back to the active queue.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0B2C6B',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Restore',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("brgy532_token");
      const res = await fetch(`${apiUrl}/requests/${id}/unarchive`, {
        method: "PATCH",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (res.ok) {
        await Swal.fire('Restored!', 'Application returned to the active queue.', 'success');
        fetchArchives(); // Instantly refreshes the archive tables to remove it
      } else {
        const data = await res.json();
        Swal.fire('Error', data.message || "Failed to restore", 'error');
      }
    } catch (err) {
      Swal.fire('Server Error', 'Failed to connect to the server', 'error');
    }
  };

  // --- FILTER & PAGINATION VARIABLES ---
  const assistApps = applications.filter((a) => a.type !== "certificate")
  const filteredAssistApps = assistApps.filter((a) => {
    const matchesType = assistFilter === "all" || a.type === assistFilter
    const matchesStatus = assistStatusFilter === "all" || a.status === assistStatusFilter
    const q = assistSearch.trim().toLowerCase()
    if (!q) return matchesType && matchesStatus
    const searchableText = [
      a.fullName, a.ref, a.type, a.schoolName, a.grade, a.hospital,
      a.diagnosis, a.mobile, a.address, a.chosenDate, a.chosenTime, a.status,
    ].filter(Boolean).join(" ").toLowerCase()
    return matchesType && matchesStatus && searchableText.includes(q)
  })
  const totalAssistPages = Math.max(1, Math.ceil(filteredAssistApps.length / ASSIST_ITEMS_PER_PAGE));
  const paginatedAssistApps = filteredAssistApps.slice((assistPage - 1) * ASSIST_ITEMS_PER_PAGE, assistPage * ASSIST_ITEMS_PER_PAGE);

  const certApps = applications.filter((a) => a.type === "certificate")
  const filteredCertApps = certApps.filter((a) => {
    const q = certSearch.trim().toLowerCase()
    if (!q) return true
    const searchableText = [
      a.fullName, a.ref, a.docType, a.purpose, a.mobile,
      a.address, a.chosenDate, a.chosenTime, a.status,
    ].filter(Boolean).join(" ").toLowerCase()
    return searchableText.includes(q)
  })
  const totalCertPages = Math.max(1, Math.ceil(filteredCertApps.length / CERT_ITEMS_PER_PAGE));
  const paginatedCertApps = filteredCertApps.slice((certPage - 1) * CERT_ITEMS_PER_PAGE, certPage * CERT_ITEMS_PER_PAGE);

  const filteredBlotters = blotters.filter((b) => {
    const q = blotterSearch.trim().toLowerCase()
    if (!q) return true
    return [b.caseNo, b.id, b.complainant, b.respondent, b.place, b.date, b.status].filter(Boolean).join(" ").toLowerCase().includes(q)
  })
  const totalBlotterPages = Math.max(1, Math.ceil(filteredBlotters.length / BLOTTER_ITEMS_PER_PAGE));
  const paginatedBlotters = filteredBlotters.slice((blotterPage - 1) * BLOTTER_ITEMS_PER_PAGE, blotterPage * BLOTTER_ITEMS_PER_PAGE);

  const totalStaffPages = Math.max(1, Math.ceil(staffUsers.length / STAFF_ITEMS_PER_PAGE));
  const paginatedStaff = staffUsers.slice((staffPage - 1) * STAFF_ITEMS_PER_PAGE, staffPage * STAFF_ITEMS_PER_PAGE);

  const filteredArchivedBlotters = archivedBlotters.filter((b) => {
    const q = archiveBlotterSearch.trim().toLowerCase();
    if (!q) return true;
    return [b.caseNo, b.complainant, b.respondent, b.date, b.status].filter(Boolean).join(" ").toLowerCase().includes(q);
  });

  const filteredArchivedRequests = archivedRequests.filter((r) => {
    const q = archiveReqSearch.trim().toLowerCase();
    if (!q) return true;
    return [r.ref, r.fullName, r.type, r.docType, r.status].filter(Boolean).join(" ").toLowerCase().includes(q);
  });

  // --- EXPORT FUNCTIONS ---
  function exportBlotterToExcel() {
    const headers = ["Case No.", "Date Encoded", "Date & Time", "Place of Incident", "Complainant", "Complainant Contact", "Respondent", "Respondent Contact", "Status"];
    const rows = filteredBlotters.map((b) => [
      b.caseNo || b.id || "",
      `="${formatEncodedDate(b.createdAt)}"`,
      `="${b.date} ${b.time || ""}"`,
      `"${b.place || ""}"`,
      `"${b.complainant || ""}"`,
      `="${b.complainantContact || ""}"`,
      `"${b.respondent || ""}"`,
      `="${b.respondentContact || ""}"`,
      b.status || "Recorded"
    ]);
    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.setAttribute("download", `Blotter_Logbook_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  }

  function exportAssistToExcel() {
    const headers = ["Ref No.", "Applicant", "Type", "Details", "Contact", "Address", "Schedule Date", "Time Batch", "Status"];
    const rows = filteredAssistApps.map((a) => {
      let detailsText = a.type === "financial" ? "General Assistance" : `${a.schoolName || a.hospital || ""} ${a.grade || a.diagnosis || ""}`.trim();
      return [a.ref || "", `"${a.fullName || ""}"`, a.type || "", `"${detailsText}"`, `="${a.mobile || ""}"`, `"${a.address || ""}"`, `="${a.chosenDate || ""}"`, `"${a.chosenTime || ""}"`, a.status || ""];
    });
    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.setAttribute("download", `Assistance_Queue_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  }

  function exportCertToExcel() {
    const headers = ["Ref No.", "Applicant", "Document Type", "Purpose", "Contact", "Address", "Schedule Date", "Time Batch", "Status"];
    const rows = filteredCertApps.map((a) => [a.ref || "", `"${a.fullName || ""}"`, `"${a.docType || ""}"`, `"${a.purpose || ""}"`, `="${a.mobile || ""}"`, `"${a.address || ""}"`, `="${a.chosenDate || ""}"`, `"${a.chosenTime || ""}"`, a.status || ""]);
    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.setAttribute("download", `Certificate_Queue_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  }

  const labelClass = "block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5"
  const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] focus:border-transparent transition-all"
  const cardBoxClass = "bg-white rounded-3xl p-6 sm:p-8 border border-slate-300 shadow-sm"

  if (viewCert) return <CertificatePreview cert={viewCert} onClose={() => setViewCert(null)} onMarkReady={(ref) => updateStatus(ref, "Ready for Pickup")} />
  if (viewBlotter) return <BlotterPreview blotter={viewBlotter} onClose={() => setViewBlotter(null)} />

  const orderedKeys = ["educational", "financial", "medical"].filter((k) => settings[k])

  return (
    <div className="bg-slate-50 min-h-screen pb-14 font-sans text-slate-900">

      {/* 1. HEADER - Typo FIXED! */}
      <div className="sticky top-0 z-40 bg-[#0B2C6B] text-white border-b-4 border-amber-400 shadow-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4 lg:gap-8">
          <div className="flex flex-col md:flex-row items-center gap-4 lg:gap-6 w-full md:w-auto">
            <div className="flex flex-wrap justify-center items-center gap-2 shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-amber-400 shadow-sm flex items-center justify-center shrink-0">
                <SealBadge src="/asensadong-532.png" alt="Asensadong 532" fallbackText="532" padding="p-0.5" />
              </div>
              <SealBadge src="/brgy532-seal.png" alt="Barangay Seal" fallbackText="BRGY 532" padding="p-0.2" />
              <SealBadge src="/manila-seal.jpg" alt="Manila Seal" fallbackText="MANILA" padding="p-0.5" />
              <SealBadge src="/bagong-pilipinas.webp" alt="Bagong Pilipinas" fallbackText="BP" padding="p-2" />
            </div>
            <div className="text-center md:text-left">
              <p className="text-[10px] tracking-[0.15em] text-amber-300 m-0 font-bold uppercase hidden sm:block">Republic of the Philippines • City of Manila</p>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black my-0.5 tracking-tight">BARANGAY 532, ZONE 53</h1>
              <p className="text-xs lg:text-sm text-slate-300 m-0 hidden sm:block">Barangay Official Panel</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center md:justify-end items-center gap-4 mt-2 md:mt-0 w-full md:w-auto">

            {/* 1. Philippine Time */}
            <div className="hidden md:flex flex-col items-end mr-2 lg:mr-6 lg:border-r border-blue-800/50 lg:pr-6">
              <span className="text-[10px] font-black text-blue-300 uppercase tracking-widest mb-0.5">Philippine Time</span>
              <span className="text-sm font-bold text-white tracking-wide">
                {currentTime.toLocaleString("en-PH", {
                  timeZone: "Asia/Manila",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: true
                })}
              </span>
            </div>

            {/* 2. Stats (Hidden on smaller screens to save space) */}
            <div className="hidden lg:block text-right mr-2">
              <div className="text-xs text-slate-300">
                <b className="text-white">{assistApps.length}</b> assistance • <b className="text-white">{certApps.length}</b> certificates
              </div>
            </div>

            {/* 3. Buttons (Wrapped in a flex row so they never stack vertically) */}
            <div className="flex flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => showArchives ? setShowArchives(false) : fetchArchives()}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-xs cursor-pointer transition shrink-0 ${showArchives
                  ? "bg-amber-400 border-amber-400 text-[#0B2C6B] shadow-md"
                  : "bg-white/10 hover:bg-white/20 border-white/20 text-white"
                  }`}
              >
                <FileText className="w-4 h-4" />
                <span>{showArchives ? "Back to Active" : "View Archives"}</span>
              </button>

              <button onClick={onLogout} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs cursor-pointer transition shrink-0">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>

          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 lg:pt-10 space-y-8 lg:space-y-10">
        {savedNotice && (<div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-sm font-bold shadow-sm">✅ {savedNotice}</div>)}

        {/* --- ARCHIVES UI DASHBOARD --- */}
        {showArchives && (
          <div className="space-y-8 lg:space-y-10">
            {/* Archive Header Box */}
            <div className="bg-amber-50 border border-amber-200 p-6 sm:p-8 rounded-3xl shadow-sm">
              <h2 className="m-0 text-2xl font-black text-amber-900 tracking-tight">📁 System Archives</h2>
              <p className="m-0 text-sm text-amber-700 mt-2 font-medium">Viewing historical and hidden records. These are safely preserved but removed from your active daily logbooks.</p>
            </div>

            {/* Archived Blotters */}
            <div className={cardBoxClass}>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
                <h3 className="m-0 text-lg font-black text-[#0B2C6B]">Archived Blotter Records ({filteredArchivedBlotters.length})</h3>
                <div className="relative flex-1 sm:w-72 sm:flex-none">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input type="text" value={archiveBlotterSearch} onChange={(e) => setArchiveBlotterSearch(e.target.value)} placeholder="Search case no., complainant..." className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all" />
                  {archiveBlotterSearch && (<button type="button" onClick={() => setArchiveBlotterSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-0"><X className="w-4 h-4" /></button>)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm">
                <div className="max-h-[500px] overflow-y-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-300 text-[11px] font-black uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-4 px-5">CASE NO.</th>
                        <th className="py-4 px-5">COMPLAINANT VS RESPONDENT</th>
                        <th className="py-4 px-5">DATE</th>
                        <th className="py-4 px-5">STATUS</th>
                        <th className="py-4 px-5 text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredArchivedBlotters.length === 0 ? (
                        <tr><td colSpan={5} className="py-12 text-center text-slate-400 font-medium">No archived blotter records found.</td></tr>
                      ) : (
                        filteredArchivedBlotters.map((b) => (
                          <tr key={b._id || b.caseNo} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-5 font-mono font-black text-[#0B2C6B]">{b.caseNo}</td>
                            <td className="py-4 px-5 font-bold text-slate-900">{b.complainant} <span className="text-slate-400 font-normal">vs.</span> {b.respondent}</td>
                            <td className="py-4 px-5 font-bold text-slate-700">{b.date}</td>
                            <td className="py-4 px-5">
                              <span className="inline-block px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider bg-slate-200 text-slate-700">
                                {b.status}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <button
                                type="button"
                                onClick={() => unarchiveBlotter(b.caseNo)}
                                className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs cursor-pointer transition-colors border-0"
                              >
                                ↩ Restore
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Archived Requests */}
            <div className={cardBoxClass}>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
                <h3 className="m-0 text-lg font-black text-[#0B2C6B]">Archived Assistance & Certificates ({filteredArchivedRequests.length})</h3>
                <div className="relative flex-1 sm:w-80 sm:flex-none">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input type="text" value={archiveReqSearch} onChange={(e) => setArchiveReqSearch(e.target.value)} placeholder="Search ref no., applicant, type..." className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all" />
                  {archiveReqSearch && (<button type="button" onClick={() => setArchiveReqSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-0"><X className="w-4 h-4" /></button>)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm">
                <div className="max-h-[500px] overflow-y-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-300 text-[11px] font-black uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-4 px-5">REF NO.</th>
                        <th className="py-4 px-5">APPLICANT</th>
                        <th className="py-4 px-5">TRANSACTION TYPE</th>
                        <th className="py-4 px-5">STATUS</th>
                        <th className="py-4 px-5 text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredArchivedRequests.length === 0 ? (
                        <tr><td colSpan={5} className="py-12 text-center text-slate-400 font-medium">No archived requests found.</td></tr>
                      ) : (
                        filteredArchivedRequests.map((r) => (
                          <tr key={r._id || r.ref} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-5 font-mono font-black text-[#0B2C6B]">{r.ref}</td>
                            <td className="py-4 px-5 font-bold text-slate-900">{r.fullName}</td>
                            <td className="py-4 px-5 font-bold text-slate-700 uppercase text-xs">{r.type === 'certificate' ? r.docType : `${r.type} Assistance`}</td>
                            <td className="py-4 px-5">
                              <span className="inline-block px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider bg-slate-200 text-slate-700">
                                {r.status}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <button
                                type="button"
                                onClick={() => unarchiveApplication(r._id)}
                                className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs cursor-pointer transition-colors border-0"
                              >
                                ↩ Restore
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* --- ACTIVE SYSTEM DASHBOARD (HIDDEN WHEN VIEWING ARCHIVES) --- */}
        {!showArchives && (
          <div className="space-y-8 lg:space-y-10">
            {/* 2. SETTINGS */}
            <div className="bg-white rounded-3xl border border-slate-300 shadow-sm overflow-hidden">
              {/* Swipeable responsive tabs */}
              <div className="flex border-b border-slate-300 bg-slate-50 overflow-x-auto snap-x">
                {orderedKeys.map((key) => (
                  <button key={key} onClick={() => setActiveTab(key)} className={`snap-start whitespace-nowrap px-6 py-4 text-sm font-extrabold capitalize cursor-pointer transition-colors ${activeTab === key ? "bg-white text-[#0B2C6B] border-b-2 border-[#0B2C6B]" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"}`}>
                    {key} Settings
                  </button>
                ))}
              </div>

              <div className="p-4 sm:p-8">
                {orderedKeys.map((key) => {
                  if (key !== activeTab) return null
                  const s = settings[key]
                  const taken = applications.filter((a) => a.type === key && a.status !== "Rejected").length
                  const remaining = Math.max(0, s.totalSlots - taken)
                  const pct = s.totalSlots > 0 ? Math.min(100, Math.round((taken / s.totalSlots) * 100)) : 0
                  const currentTimes = getTimeSlots(key)

                  return (
                    <div key={key} className="space-y-8">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-2">
                        <div>
                          <h3 className="m-0 text-xl font-black text-[#0B2C6B] tracking-tight capitalize">{key} Assistance</h3>
                          <p className="m-0 text-sm text-slate-500 mt-1 font-medium">Configure slots, schedule days, time batches & requirements</p>
                        </div>
                        <span className={`self-start sm:self-auto px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${remaining > 0 ? "bg-emerald-50 text-emerald-700 border border-emerald-300" : "bg-red-50 text-red-700 border border-red-300"}`}>
                          {remaining > 0 ? "OPEN" : "FULL"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          {/* Responsive 3-Column Stats Grid */}
                          <div className="grid grid-cols-3 gap-1.5 sm:gap-3 text-center">
                            <div className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-300 focus-within:ring-2 focus-within:ring-[#0B2C6B] transition-all flex flex-col justify-center">
                              <span className="block text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-500 leading-tight">TOTAL SLOTS</span>
                              <input type="number" value={s.totalSlots} onChange={(e) => updateTotal(key, e.target.value)} onBlur={() => { if (s.totalSlots === "") updateTotal(key, "0") }} className="w-full mt-1 sm:mt-2 text-center font-black text-lg sm:text-2xl text-[#0B2C6B] bg-transparent border-0 p-0 focus:outline-none focus:ring-0 [appearance:textfield]" />
                            </div>
                            <div className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-300 flex flex-col justify-center">
                              <span className="block text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-500 leading-tight">TAKEN</span>
                              <strong className="text-lg sm:text-2xl font-black text-slate-900 mt-1 sm:mt-2">{taken}</strong>
                            </div>
                            <div className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50/50 border border-amber-300 flex flex-col justify-center">
                              <span className="block text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-amber-700 leading-tight">REMAINING</span>
                              <strong className="text-lg sm:text-2xl font-black text-[#0B2C6B] mt-1 sm:mt-2">{remaining}</strong>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs font-bold text-slate-600 mb-2"><span>Slots filled</span><span>{pct}%</span></div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
                              <div className="h-full bg-[#0B2C6B] transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>
                        <div>
                          <span className={labelClass}>SCHEDULE DAYS</span>

                          <div className="flex flex-wrap gap-2 mt-3">
                            {DAYS.map((d) => {
                              const active = (s.scheduleDays || []).includes(d)
                              return (
                                <button key={d} type="button" onClick={() => toggleDay(key, d)} className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all border ${active ? "bg-[#0B2C6B] text-white border-[#0B2C6B] shadow-sm" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
                                  {d}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-200 pt-6">
                        <div className="space-y-4">
                          <span className={labelClass}><Clock className="w-4 h-4 inline mr-1.5 -mt-0.5 text-[#0B2C6B]" />SCHEDULE TIME BATCHES</span>
                          {currentTimes.map((slotStr, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input type="text" value={slotStr} onChange={(e) => editTimeSlot(key, idx, e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all" />
                              <button type="button" onClick={() => deleteTimeSlot(key, idx)} className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 p-2.5 rounded-xl transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
                            </div>
                          ))}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
                            <div className="sm:col-span-5 relative">
                              <button
                                type="button"
                                onClick={() => setOpenDropdownKey(openDropdownKey === key ? null : key)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-bold text-[#0B2C6B] bg-slate-50 hover:bg-slate-100 flex justify-between items-center transition-all cursor-pointer shadow-sm"
                              >
                                <span>{newBatchType[key] || "Morning Batch"}</span>
                                <svg className={`w-4 h-4 text-slate-500 transition-transform ${openDropdownKey === key ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                </svg>
                              </button>

                              {openDropdownKey === key && (
                                <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden py-1">
                                  {["Morning Batch", "Afternoon Batch"].map((batch) => (
                                    <div
                                      key={batch}
                                      onClick={() => {
                                        setNewBatchType((prev) => ({ ...prev, [key]: batch }));
                                        setOpenDropdownKey(null);
                                      }}
                                      className="px-4 py-3 text-sm font-bold text-[#0B2C6B] hover:bg-[#0B2C6B] hover:text-white cursor-pointer transition-colors"
                                    >
                                      {batch}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                            <input value={newTime[key] || ""} onChange={(e) => setNewTime((prev) => ({ ...prev, [key]: e.target.value }))} placeholder="e.g. 08:00 AM - 09:00 AM" className="sm:col-span-5 px-4 py-3 rounded-xl border border-slate-300 text-sm bg-white" />
                            <button type="button" onClick={() => addTimeSlot(key)} className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-3 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-bold cursor-pointer border-0 transition-colors"><Plus className="w-5 h-5" /></button>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <span className={labelClass}>CUSTOM REQUIREMENTS LIST</span>
                          {s.requirements.map((r) => (
                            <div key={r} className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 bg-slate-50">
                              <span>{r}</span>
                              <button type="button" onClick={() => deleteReq(key, r)} className="text-red-500 hover:text-red-700 border border-slate-300 bg-white p-1 rounded-lg transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
                            </div>
                          ))}
                          <div className="flex gap-2 pt-2">
                            <input value={newReq[key] || ""} onChange={(e) => setNewReq((prev) => ({ ...prev, [key]: e.target.value }))} placeholder="Add requirement..." className={inputClass} />
                            <button type="button" onClick={() => addReq(key)} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-bold text-sm cursor-pointer border-0 shrink-0 transition-colors"><Plus className="w-4 h-4" /><span>Add</span></button>
                          </div>
                        </div>
                      </div>
                      <div className="pt-6 border-t border-slate-200">
                        <button type="button" onClick={() => handleSaveSettings(key.toUpperCase())} className="px-8 py-3 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-black tracking-wide text-sm cursor-pointer transition-all shadow-md hover:shadow-lg border-0">
                          Save {key} Settings
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            {/* 3. ASSISTANCE APPLICATIONS QUEUE */}
            {/* 2B. HOLIDAY & CLOSED DATES MANAGER (SECRETARY & CAPTAIN) */}
            {(userRole === "Secretary" || userRole === "Captain") && (
              <div className={cardBoxClass}>
                <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 pb-5 mb-6">
                  <div>
                    <h3 className="m-0 text-xl font-black text-[#0B2C6B] tracking-tight">
                      Holiday &amp; Closed Dates Schedule
                    </h3>
                    <p className="m-0 text-sm text-slate-500 mt-1 font-medium">
                      Block specific dates across all certificates and assistance programs. Blocked dates are hidden from the public form and rejected by the server.
                    </p>
                  </div>
                  <span className="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-300">
                    {closedDates.length} Closed {closedDates.length === 1 ? "Date" : "Dates"}
                  </span>
                </div>

                <form
                  onSubmit={handleAddHoliday}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6 p-5 rounded-2xl bg-slate-50 border border-slate-300"
                >
                  <div className="sm:col-span-4">
                    <label className={labelClass}>CLOSED DATE *</label>
                    <input
                      type="date"
                      required
                      value={holidayDate}
                      onChange={(e) => setHolidayDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className={labelClass}>REASON / HOLIDAY NAME</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={holidayReason}
                      onChange={(e) => setHolidayReason(e.target.value)}
                      placeholder="e.g. Rizal Day, New Year's Day, Typhoon Suspension"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-end">
                    <button
                      type="submit"
                      disabled={savingHolidays}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 disabled:opacity-60 text-white font-black tracking-wide text-sm cursor-pointer transition-all shadow-sm border-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{savingHolidays ? "Saving..." : "Block Date"}</span>
                    </button>
                  </div>
                </form>

                {holidayMsg && (
                  <div
                    className={`mb-5 px-4 py-3 rounded-xl text-xs font-bold border ${holidayMsg.includes("✅")
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                      }`}
                  >
                    {holidayMsg}
                  </div>
                )}

                {closedDates.length === 0 ? (
                  <div className="py-8 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 text-sm font-medium text-slate-500">
                    No closed dates set. Regular Mon/Wed/Fri (and program schedule days) are open for booking.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {closedDates.map((item) => (
                      <div
                        key={item.date}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border border-slate-300 bg-slate-50"
                      >
                        <div>
                          <div className="font-black text-[#0B2C6B] text-sm">
                            {formatHolidayLabel(item.date)}{" "}
                            <span className="font-mono text-xs font-bold text-slate-500">
                              ({item.date})
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-slate-600 mt-0.5">
                            {item.reason || "Holiday / Barangay Hall Closed"}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={savingHolidays}
                          onClick={() => handleRemoveHoliday(item.date)}
                          title="Remove closed date"
                          className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 p-2 rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className={cardBoxClass}>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                  <h3 className="m-0 text-xl font-black text-[#0B2C6B] tracking-tight">Assistance Queue</h3>
                  <p className="m-0 text-sm text-slate-500 mt-1 font-medium">Verify details, approve, and mark released. (<b className="text-[#0B2C6B]">Showing {filteredAssistApps.length} of {assistApps.length}</b>)</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-3 w-full lg:w-auto">
                  <div className="relative w-full lg:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="text" value={assistSearch} onChange={(e) => { setAssistSearch(e.target.value); setAssistPage(1); }} placeholder="Search name, ref no., school, street..." className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all" />
                    {assistSearch && (<button type="button" onClick={() => setAssistSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-0"><X className="w-4 h-4" /></button>)}
                  </div>
                  <select value={assistFilter} onChange={(e) => { setAssistFilter(e.target.value); setAssistPage(1); }} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50 text-slate-700 outline-none focus:ring-2 focus:ring-[#0B2C6B]">
                    <option value="all">All Types</option>
                    <option value="educational">Educational</option>
                    <option value="medical">Medical</option>
                    <option value="financial">Financial</option>
                  </select>
                  <select value={assistStatusFilter} onChange={(e) => { setAssistStatusFilter(e.target.value); setAssistPage(1); }} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50 text-slate-700 outline-none focus:ring-2 focus:ring-[#0B2C6B]">
                    <option value="all">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Released">Released</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <button type="button" onClick={exportAssistToExcel} className="w-full lg:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold cursor-pointer transition-colors shadow-sm whitespace-nowrap">📥 Export</button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm" style={{ overflowAnchor: "none" }}>
                <div className="h-[700px] overflow-auto">
                  <table className="w-full min-w-[1000px] border-collapse text-sm text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-300 text-[11px] font-black uppercase tracking-wider text-slate-500">
                        <th className="py-4 px-5">STUDENT / APPLICANT</th>
                        <th className="py-4 px-5">TYPE & DETAILS</th>
                        <th className="py-4 px-5">CONTACT & ADDRESS</th>
                        <th className="py-4 px-5">SCHEDULE</th>
                        <th className="py-4 px-5">STATUS</th>
                        <th className="py-4 px-5">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {paginatedAssistApps.length === 0 ? (
                        <tr><td colSpan={6} className="py-12 text-center text-slate-400 font-medium">No assistance applications match your search.</td></tr>
                      ) : (
                        paginatedAssistApps.map((a) => (
                          <tr key={a.ref} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-5">
                              <div className="font-black text-slate-900">{a.fullName || "Unnamed"}</div>
                              <div className="text-xs text-slate-500 font-mono mt-1">{a.ref}</div>
                            </td>
                            <td className="py-4 px-5">
                              <span className="font-bold text-[#0B2C6B] capitalize">{a.type}</span>
                              {a.type === "educational" && a.schoolName && (<div className="text-xs text-slate-600 mt-1 font-medium">🎓 {a.schoolName} ({a.grade || "Student"})</div>)}
                              {a.type === "medical" && a.hospital && (<div className="text-xs text-slate-600 mt-1 font-medium">🏥 {a.hospital} — {a.diagnosis}</div>)}
                            </td>
                            <td className="py-4 px-5">
                              <div className="font-bold text-slate-700">{a.mobile || "N/A"}</div>
                              <div className="text-xs text-slate-500 max-w-xs truncate mt-1">{a.address}</div>
                            </td>
                            <td className="py-4 px-5">
                              <div className="font-bold text-slate-900">{a.chosenDate}</div>
                              <div className="text[11px] font-bold text-slate-500 mt-1">⏰{a.chosenTime || "Morning Batch"}</div>
                            </td>
                            <td className="py-4 px-5">
                              <span className={`inline-block px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider ${a.status === "Approved" || a.status === "Released" ? "bg-emerald-100 text-emerald-800" : a.status === "Rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                                {a.status}
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              <div className="flex flex-wrap items-center gap-2">
                                <button type="button" onClick={() => setViewDetails(a)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer transition-colors"><FileText className="w-3.5 h-3.5" /><span>View</span></button>
                                <button type="button" disabled={a.status === "Approved" || a.status === "Released" || a.status === "Rejected"} onClick={() => updateStatus(a.ref, "Approved")} className="px-3 py-2 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs cursor-pointer border-0 transition-colors">{a.status === "Approved" || a.status === "Released" ? "✓ Approved" : "Approve"}</button>
                                <button type="button" disabled={a.status !== "Approved" || a.status === "Released"} onClick={() => updateStatus(a.ref, "Released")} className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs cursor-pointer border-0 transition-colors">{a.status === "Released" ? "✓ Released" : "Release"}</button>
                                <button type="button" disabled={a.status === "Approved" || a.status === "Released" || a.status === "Rejected"} onClick={() => updateStatus(a.ref, "Rejected")} className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 disabled:bg-slate-50 disabled:text-slate-300 disabled:border-slate-200 disabled:cursor-not-allowed text-red-600 font-bold text-xs cursor-pointer transition-colors">{a.status === "Rejected" ? "✕ Rejected" : "Reject"}</button>
                                <button
                                  type="button"
                                  // IMPORTANT: Change "a._id" if your map variable uses a different letter like "app._id" or "record._id"
                                  onClick={() => archiveApplication(a._id)}
                                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer transition-colors border-0"
                                >
                                  Archive
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* ALWAYS SHOW PAGINATION */}
                <div className="flex items-center justify-between px-5 py-4 border-t border-slate-300 bg-slate-50 shrink-0">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Page {assistPage} of {totalAssistPages}</span>
                  <div className="flex gap-2">
                    <button type="button" disabled={assistPage === 1} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setAssistPage((p) => p - 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
                    <button type="button" disabled={assistPage === totalAssistPages} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setAssistPage((p) => p + 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
                  </div>
                </div>
              </div>
            </div>



            <div className={cardBoxClass}>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                  <h3 className="m-0 text-xl font-black text-[#0B2C6B] tracking-tight">Certificate Queue</h3>
                  <p className="m-0 text-sm text-slate-500 mt-1 font-medium">Preview & print the certificate, then mark ready. (<b className="text-[#0B2C6B]">Showing {filteredCertApps.length} of {certApps.length}</b>)</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="text" value={certSearch} onChange={(e) => { setCertSearch(e.target.value); setCertPage(1); }} placeholder="Search name, ref no., purpose..." className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all" />
                    {certSearch && (<button type="button" onClick={() => setCertSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-0"><X className="w-4 h-4" /></button>)}
                  </div>
                  <button type="button" onClick={exportCertToExcel} className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold cursor-pointer transition-colors shadow-sm whitespace-nowrap">📥 Export</button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm" style={{ overflowAnchor: "none" }}>
                {/* w-full and overflow-x-auto guarantee left/right scrolling */}
                <div className="h-[700px] w-full overflow-x-auto overflow-y-auto">
                  {/* min-w-[1000px] forces the table to stay wide so data never squishes */}
                  <table className="w-full min-w-[1000px] border-collapse text-sm text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-300 text-[11px] font-black uppercase tracking-wider text-slate-500">
                        <th className="py-4 px-5">APPLICANT</th>
                        <th className="py-4 px-5">DOCUMENT TYPE</th>
                        <th className="py-4 px-5">PURPOSE</th>
                        <th className="py-4 px-5">SCHEDULE</th>
                        <th className="py-4 px-5">STATUS</th>
                        <th className="py-4 px-5">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {paginatedCertApps.length === 0 ? (
                        <tr><td colSpan={6} className="py-12 text-center text-slate-400 font-medium">No certificate requests match your search.</td></tr>
                      ) : (
                        paginatedCertApps.map((a) => (
                          <tr key={a.ref} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-5">
                              <div className="font-black text-slate-900">{a.fullName || "Unnamed"}</div>
                              <div className="text-xs text-slate-500 font-mono mt-1">{a.ref}</div>
                            </td>
                            <td className="py-4 px-5 font-bold text-[#0B2C6B]">{a.docType}</td>
                            <td className="py-4 px-5 font-bold text-slate-700 uppercase text-xs">{a.purpose}</td>
                            <td className="py-4 px-5">
                              <div className="font-bold text-slate-900">{a.chosenDate}</div>
                              <div className="text-[11px] font-bold text-slate-500 mt-1">⏰ {a.chosenTime || "Morning Batch"}</div>
                            </td>
                            <td className="py-4 px-5">
                              <span className={`inline-block px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider ${a.status === "Ready for Pickup" || a.status === "Claimed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                                {a.status}
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              <div className="flex flex-wrap items-center gap-2">
                                <button type="button" onClick={() => setViewDetails(a)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"><FileText className="w-3.5 h-3.5" /><span>View</span></button>
                                <button type="button" onClick={() => { setSavedScroll(window.scrollY); setViewCert(a); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-bold text-xs cursor-pointer border-0 transition-colors"><Eye className="w-3.5 h-3.5" /><span>Print</span></button>
                                <button type="button" disabled={a.status === "Ready for Pickup" || a.status === "Claimed"} onClick={() => updateStatus(a.ref, "Ready for Pickup")} className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs cursor-pointer border-0 transition-colors">{a.status === "Ready for Pickup" || a.status === "Claimed" ? "✓ Ready" : "Mark Ready"}</button>
                                <button type="button" disabled={a.status !== "Ready for Pickup" || a.status === "Claimed"} onClick={() => updateStatus(a.ref, "Claimed")} className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-300 disabled:border-slate-200 disabled:cursor-not-allowed text-slate-700 font-bold text-xs cursor-pointer transition-colors">{a.status === "Claimed" ? "✓ Claimed" : "Claim"}</button>

                                {/* 👇 NEW ARCHIVE BUTTON FOR CERTIFICATES 👇 */}
                                <button
                                  type="button"
                                  onClick={() => archiveApplication(a._id)}
                                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer transition-colors border-0"
                                >
                                  Archive
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* ALWAYS SHOW PAGINATION */}
                <div className="flex items-center justify-between px-5 py-4 border-t border-slate-300 bg-slate-50 shrink-0">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Page {certPage} of {totalCertPages}</span>
                  <div className="flex gap-2">
                    <button type="button" disabled={certPage === 1} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setCertPage((p) => p - 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
                    <button type="button" disabled={certPage === totalCertPages} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setCertPage((p) => p + 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. BARANGAY BLOTTER REPORT & LOGBOOK */}
            <div className={cardBoxClass}>
              <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 pb-5 mb-6">
                <div>
                  <div className="flex items-center gap-2 text-[#0B2C6B]">
                    <FileText className="w-6 h-6" />
                    <h3 className="m-0 text-xl font-black tracking-tight">Barangay Blotter Report</h3>
                  </div>
                  <p className="m-0 mt-1.5 text-sm text-slate-500 font-medium">Encode incident details below to preview and print an official Barangay 532 Blotter Report.</p>
                </div>
              </div>
              {/* COMPLAINANT DETAILS BOX */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-300 space-y-4">
                  <h4 className="m-0 text-xs font-black uppercase tracking-widest text-[#0B2C6B]">Complainant Details</h4>
                  <div><label className={labelClass}>COMPLAINANT NAME</label><input placeholder="Full Name" value={blotterForm.complainant} onChange={(e) => setBlotterForm({ ...blotterForm, complainant: e.target.value })} className={inputClass} /></div>
                  <div><label className={labelClass}>COMPLAINANT ADDRESS</label><input placeholder="House No., Street, Barangay 532" value={blotterForm.complainantAddress} onChange={(e) => setBlotterForm({ ...blotterForm, complainantAddress: e.target.value })} className={inputClass} /></div>
                  <div>
                    <label className={labelClass}>COMPLAINANT CONTACT</label>
                    <input
                      type="text"
                      maxLength="11"
                      placeholder="09XX XXX XXXX"
                      value={blotterForm.complainantContact}
                      onChange={(e) => {
                        //Instantly strips out any typed letters or symbols
                        const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                        // Updates the existing blotterForm state
                        setBlotterForm({ ...blotterForm, complainantContact: onlyNums });
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>
                {/* RESPONDENT DETAILS BOX */}
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-300 space-y-4">
                  <h4 className="m-0 text-xs font-black uppercase tracking-widest text-[#0B2C6B]">Respondent Details</h4>
                  <div><label className={labelClass}>RESPONDENT NAME</label><input placeholder="Full Name" value={blotterForm.respondent} onChange={(e) => setBlotterForm({ ...blotterForm, respondent: e.target.value })} className={inputClass} /></div>
                  <div><label className={labelClass}>RESPONDENT ADDRESS</label><input placeholder="House No., Street, Barangay 532" value={blotterForm.respondentAddress} onChange={(e) => setBlotterForm({ ...blotterForm, respondentAddress: e.target.value })} className={inputClass} /></div>
                  <div>
                    <label className={labelClass}>RESPONDENT CONTACT</label>
                    <input
                      type="text"
                      maxLength="11"
                      placeholder="09XX XXX XXXX"
                      value={blotterForm.respondentContact}
                      onChange={(e) => {
                        const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                        setBlotterForm({ ...blotterForm, respondentContact: onlyNums });
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5">
                <div><label className={labelClass}>INCIDENT DATE</label><input type="date" value={blotterForm.date} onChange={(e) => setBlotterForm({ ...blotterForm, date: e.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>INCIDENT TIME</label><input placeholder="e.g. 2:30 PM" value={blotterForm.time} onChange={(e) => setBlotterForm({ ...blotterForm, time: e.target.value })} className={inputClass} /></div>
                <div><label className={labelClass}>INCIDENT PLACE</label><input placeholder="e.g. Matimyas St., Sampaloc" value={blotterForm.place} onChange={(e) => setBlotterForm({ ...blotterForm, place: e.target.value })} className={inputClass} /></div>
              </div>

              <div className="mb-6">
                <label className={labelClass}>NARRATIVE REPORT</label>
                <textarea rows={5} placeholder="Write the full incident narrative report here..." value={blotterForm.narrative} onChange={(e) => setBlotterForm({ ...blotterForm, narrative: e.target.value })} className={`${inputClass} resize-y`} />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={handleSaveAndPreviewBlotter} className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-black tracking-wide text-sm cursor-pointer transition-all shadow-md hover:shadow-lg border-0">
                  <Eye className="w-4 h-4" /><span>Save & Preview Blotter</span>
                </button>
                <button type="button" onClick={() => setBlotterForm(EMPTY_BLOTTER)} className="px-6 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm cursor-pointer transition-colors">Clear Form</button>
              </div>

              <div className="border-t border-slate-200 mt-10 pt-8">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                  <div>
                    <h4 className="m-0 text-lg font-black text-[#0B2C6B]">Saved Blotter Records Logbook</h4>
                    <p className="m-0 text-sm text-slate-500 mt-1 font-medium">Showing <b className="text-[#0B2C6B]">{paginatedBlotters.length}</b> of <b>{blotters.length}</b> recorded cases</p>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input type="text" value={blotterSearch} onChange={(e) => { setBlotterSearch(e.target.value); setBlotterPage(1); }} placeholder="Search case no., complainant..." className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all" />
                      {blotterSearch && (<button type="button" onClick={() => setBlotterSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-0"><X className="w-4 h-4" /></button>)}
                    </div>
                    <button type="button" onClick={exportBlotterToExcel} className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold cursor-pointer transition-colors shadow-sm whitespace-nowrap">📥 Export</button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm" style={{ overflowAnchor: "none" }}>
                  <div className="h-[700px] overflow-y-auto">
                    <table className="w-full border-collapse text-sm text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-300 text-[11px] font-black uppercase tracking-wider text-slate-500">
                          <th className="py-4 px-5">CASE NO.</th>
                          <th className="py-4 px-5">COMPLAINANT vs RESPONDENT</th>
                          <th className="py-4 px-5">INCIDENT DETAILS</th>
                          <th className="py-4 px-5">STATUS</th>
                          <th className="py-4 px-5">ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {paginatedBlotters.length === 0 ? (
                          <tr><td colSpan={5} className="py-12 text-center text-slate-400 font-medium">No blotter reports recorded yet.</td></tr>
                        ) : (
                          paginatedBlotters.map((b) => {
                            const recordId = b._id || b.caseNo || b.id;
                            return (
                              <tr key={recordId} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-5">
                                  <div className="font-mono font-black text-[#0B2C6B]">{b.caseNo || b.id}</div>
                                  <div className="text-[11px] text-slate-500 font-medium mt-1">
                                    Encoded: {formatEncodedDate(b.createdAt)}
                                  </div>
                                </td>
                                <td className="py-4 px-5">
                                  <div className="font-bold text-slate-900">{b.complainant} <span className="text-slate-400 font-normal">vs.</span> {b.respondent}</div>
                                  <div className="text-xs text-slate-500 font-medium mt-1">📞 {b.complainantContact || "N/A"} / {b.respondentContact || "N/A"}</div>
                                </td>
                                <td className="py-4 px-5">
                                  <div className="font-bold text-slate-900">{b.date} {b.time ? `• ${b.time}` : ""}</div>
                                  <div className="text-xs text-slate-500 font-medium mt-1">📍 {b.place}</div>
                                </td>
                                <td className="py-4 px-5">
                                  <span className={`inline-block px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider ${b.status === "Settled" ? "bg-emerald-100 text-emerald-800" : b.status === "Endorsed to Lupon" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                                    {b.status}
                                  </span>
                                </td>
                                <td className="py-4 px-5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button type="button" onClick={() => { setSavedScroll(window.scrollY); setViewBlotter(b); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-bold text-xs cursor-pointer border-0 transition-colors"><Eye className="w-3.5 h-3.5" /><span>Reprint</span></button>
                                    <button type="button" disabled={b.status !== "Recorded"} onClick={() => updateBlotterStatus(b.caseNo, "Settled")} className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs cursor-pointer border-0 transition-colors">{b.status === "Settled" ? "✓ Settled" : "Settle"}</button>
                                    <button type="button" disabled={b.status !== "Recorded"} onClick={() => updateBlotterStatus(b.caseNo, "Endorsed to Lupon")} className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 disabled:bg-slate-50 disabled:text-slate-300 disabled:border-slate-200 disabled:cursor-not-allowed text-red-600 font-bold text-xs cursor-pointer transition-colors">Endorse</button>
                                    <button
                                      type="button"
                                      onClick={() => archiveBlotter(b.caseNo)}
                                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer transition-colors border-0"
                                    >
                                      Archive
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* ALWAYS SHOW PAGINATION */}
                  <div className="flex items-center justify-between px-5 py-4 border-t border-slate-300 bg-slate-50 shrink-0">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Page {blotterPage} of {totalBlotterPages}</span>
                    <div className="flex gap-2">
                      <button type="button" disabled={blotterPage === 1} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setBlotterPage((p) => p - 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
                      <button type="button" disabled={blotterPage === totalBlotterPages} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setBlotterPage((p) => p + 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* --- STAFF ACCOUNTS MANAGEMENT (SECRETARY ONLY) --- */}
            {userRole === "Secretary" && (
              <div className="w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm mt-8 mb-10">
                <div className="border-b border-slate-100 pb-4 mb-6">
                  <h3 className="m-0 text-[#0B2C6B] text-xl font-black tracking-tight">Manage Staff Accounts</h3>
                  <p className="text-xs text-slate-500 m-0 mt-1 font-medium">Create secure logins for other barangay officials.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <h4 className="text-sm font-black text-slate-800 mb-4 uppercase tracking-wide">Create New Account</h4>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                      <div>
                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Username</label>
                        <input type="text" required value={newUsername} onChange={(e) => setNewUsername(e.target.value)} placeholder="e.g. treasurer_maria" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2C6B]" />
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Password</label>
                        <div className="relative">
                          <input
                            type={showNewPassword ? "text" : "password"}
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Strong password"
                            className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B2C6B]"
                          />
                          <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-1">
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1.5 font-medium leading-tight">Must contain 8+ characters, 1 uppercase, 1 lowercase, 1 number, and 1 special character.</p>
                      </div>

                      {/* --- FIXED SYSTEM ROLE DROPDOWN --- */}
                      <div>
                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5">System Role</label>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setOpenDropdownKey(openDropdownKey === "systemRole" ? null : "systemRole")}
                            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-bold text-[#0B2C6B] bg-slate-50 hover:bg-slate-100 flex justify-between items-center transition-all cursor-pointer shadow-sm"
                          >
                            <span>{STAFF_ROLES.find((r) => r.value === newRole)?.label || "General Staff"}</span>
                            <svg className={`w-4 h-4 text-slate-500 transition-transform ${openDropdownKey === "systemRole" ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </button>

                          {openDropdownKey === "systemRole" && (
                            <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden py-1">
                              {STAFF_ROLES.map((roleOption) => (
                                <div
                                  key={roleOption.value}
                                  onClick={() => {
                                    setNewRole(roleOption.value);
                                    setOpenDropdownKey(null);
                                  }}
                                  className="px-4 py-3 text-sm font-bold text-[#0B2C6B] hover:bg-[#0B2C6B] hover:text-white cursor-pointer transition-colors"
                                >
                                  {roleOption.label}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {userMsg && <div className={`p-3 rounded-xl text-xs font-bold text-center ${userMsg.includes('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>{userMsg}</div>}
                      <button type="submit" className="w-full py-3.5 bg-[#0B2C6B] hover:bg-blue-900 text-white rounded-xl text-sm font-black tracking-wide cursor-pointer transition-all shadow-md border-0">+ Create Account</button>
                    </form>
                  </div>

                  <div className="lg:col-span-2">
                    <h4 className="text-sm font-black text-slate-800 mb-4 uppercase tracking-wide">Active System Accounts</h4>
                    <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-sm" style={{ overflowAnchor: "none" }}>
                      <div className="h-[400px] overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-[10px] uppercase tracking-widest text-slate-500">
                              <th className="p-4 font-black border-b border-slate-200">Username</th>
                              <th className="p-4 font-black border-b border-slate-200">Role Level</th>
                              <th className="p-4 font-black border-b border-slate-200">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedStaff.length === 0 ? (
                              <tr><td colSpan="3" className="p-4 text-center text-sm text-slate-500">Loading accounts...</td></tr>
                            ) : (
                              paginatedStaff.map((user) => (
                                <tr key={user._id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                                  <td className="p-4 text-sm font-bold text-[#0B2C6B]">{user.username}</td>
                                  <td className="p-4">
                                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${user.role === 'Secretary' ? 'bg-amber-100 text-amber-800' : user.role === 'Captain' ? 'bg-blue-100 text-blue-800' : user.role === 'Treasurer' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                                      {user.role}
                                    </span>
                                  </td>
                                  <td className="p-4 text-xs font-bold text-emerald-600">● Active</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                      {/* ALWAYS SHOW PAGINATION */}
                      <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Page {staffPage} of {totalStaffPages}</span>
                        <div className="flex gap-2">
                          <button type="button" disabled={staffPage === 1} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setStaffPage((p) => p - 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
                          <button type="button" disabled={staffPage === totalStaffPages} onClick={(e) => { e.preventDefault(); e.currentTarget.blur(); setStaffPage((p) => p + 1); }} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {/* FOOTER */}
        <div className="text-center pt-2 text-xs text-slate-400 font-medium">
          <p className="m-0">🏛️ Barangay 532, Zone 53 – Sampaloc, Manila • Official Secretary Panel</p>
        </div>
      </div>

      {/* RESIDENT FULL INFORMATION MODAL (FULL SCREEN RESPONSIVE) */}
      {
        viewDetails && (
          <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col w-full h-full transition-all">
            <div className="bg-[#0B2C6B] text-white px-6 sm:px-10 py-5 sm:py-6 flex items-center justify-between shrink-0">
              <div>
                <p className="m-0 text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-amber-300">
                  Applicant Full Record
                </p>
                <h3 className="m-0 text-2xl sm:text-3xl font-black mt-1 tracking-tight">
                  {viewDetails.fullName || "Unnamed Applicant"}
                </h3>
                <div className="text-blue-200 text-sm font-semibold mt-1.5 flex items-center gap-1.5">
                  <svg className="w-4 h-4 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Application Received: {viewDetails.createdAt
                    ? new Date(viewDetails.createdAt).toLocaleString("en-PH", {
                      timeZone: "Asia/Manila",
                      month: "long",
                      day: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true
                    })
                    : "N/A"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewDetails(null)}
                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2.5 cursor-pointer transition-colors border-0"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-10 flex justify-center items-start">
              <div className="w-full max-w-[1000px] bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-10">
                <div className="p-6 sm:p-10 space-y-6">

                  <div className="flex flex-col sm:flex-row gap-4 mb-2">
                    <div className="flex-1 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                        Reference No.
                      </span>
                      <strong className="font-mono text-[#0B2C6B] text-lg sm:text-xl">
                        {viewDetails.ref}
                      </strong>
                    </div>
                    <div className="flex-1 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                        Status
                      </span>
                      <strong className="text-lg sm:text-xl text-slate-900 uppercase tracking-wide">
                        {viewDetails.status}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8 pt-6 border-t border-slate-100">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Date of Birth</span>
                      <p className="m-0 font-bold text-[15px] text-slate-900">{viewDetails.dob || "Not provided"}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Age</span>
                      <p className="m-0 font-bold text-[15px] text-slate-900">{viewDetails.age ? `${viewDetails.age} years old` : "Not provided"}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Mobile No.</span>
                      <p className="m-0 font-bold text-[15px] text-[#0B2C6B]">{viewDetails.mobile || "Not provided"}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Residency Start Date</span>
                      <p className="m-0 font-bold text-[15px] text-slate-900">{viewDetails.dateStarted || "Not provided"}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Full Address</span>
                    <p className="m-0 font-bold text-[15px] text-slate-900">{viewDetails.address || "Not provided"}</p>
                  </div>

                  <div className="pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Transaction Type</span>
                      <p className="m-0 font-bold text-[15px] capitalize text-slate-900">
                        {viewDetails.type === "certificate" ? viewDetails.docType : `${viewDetails.type} Assistance`}
                      </p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Chosen Schedule</span>
                      <p className="m-0 font-bold text-[15px] text-[#0B2C6B]">
                        {viewDetails.chosenDate} {viewDetails.chosenTime ? `• ${viewDetails.chosenTime}` : ""}
                      </p>
                    </div>
                  </div>

                  {viewDetails.purpose && (
                    <div className="pt-6 border-t border-slate-100">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Purpose</span>
                      <p className="m-0 font-bold text-[15px] uppercase text-slate-900">{viewDetails.purpose}</p>
                    </div>
                  )}

                  {viewDetails.type === "educational" && (
                    <div className="pt-6 border-t border-slate-100">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">School Details</span>
                      <p className="m-0 font-bold text-[15px] text-slate-900">{viewDetails.schoolName || "N/A"}</p>
                      <p className="m-0 font-medium text-sm text-slate-500 mt-1">{viewDetails.grade || "N/A"} ({viewDetails.schoolYear || "N/A"})</p>
                    </div>
                  )}

                  {viewDetails.type === "medical" && (
                    <div className="pt-6 border-t border-slate-100">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Medical Details</span>
                      <p className="m-0 font-bold text-[15px] text-slate-900">{viewDetails.hospital || "N/A"}</p>
                      <p className="m-0 font-medium text-sm text-slate-500 mt-1">{viewDetails.diagnosis || "N/A"}</p>
                    </div>
                  )}

                  {viewDetails.requirements && viewDetails.requirements.length > 0 && (
                    <div className="pt-6 border-t border-slate-100">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Checked Requirements</span>
                      <ul className="m-0 pl-0 list-none space-y-3">
                        {viewDetails.requirements.map((req) => (
                          <li key={req} className="font-bold text-[15px] text-slate-800 flex items-center gap-2">
                            {req}
                            {viewDetails.requirementNotes?.[req] && (
                              <span className="font-normal text-slate-500 text-sm">— {viewDetails.requirementNotes[req]}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Full Width Footer */}
            <div className="px-6 sm:px-10 py-5 bg-white border-t border-slate-300 flex justify-end shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
              <button
                type="button"
                onClick={() => setViewDetails(null)}
                className="px-8 py-3 rounded-xl bg-[#0B2C6B] hover:bg-blue-900 text-white font-black tracking-wide text-sm cursor-pointer border-0 transition-all shadow-md hover:shadow-lg"
              >
                Close Record
              </button>
            </div>
          </div>
        )
      }
    </div >
  )
}