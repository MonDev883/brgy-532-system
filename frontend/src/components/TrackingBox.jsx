import { useState, useEffect } from "react"
import { Search, CheckCircle2, Clock, XCircle } from "lucide-react"
import { useBarangay } from "../context/BarangayContext"

const CURRENT_YEAR = new Date().getFullYear()

const TYPE_INFO = {
  certificate: {
    name: "Certificate Request",
    prefix: `BRGY532-${CURRENT_YEAR}-0001`,
  },
  educational: {
    name: "Educational Assistance",
    prefix: `EDU532-${CURRENT_YEAR}-0001`,
  },
  medical: {
    name: "Medical Assistance",
    prefix: `MED532-${CURRENT_YEAR}-0001`,
  },
  financial: {
    name: "Financial Assistance",
    prefix: `FIN532-${CURRENT_YEAR}-0001`,
  },
}

export default function TrackingBox({ selectedType }) {
  const { API_URL: apiUrl } = useBarangay()

  const [trackRef, setTrackRef] = useState("")
  const [trackResult, setTrackResult] = useState(null)
  const [isTracking, setIsTracking] = useState(false)

  // Automatically clear the search result when switching between transaction cards
  useEffect(() => {
    setTrackResult(null)
    setTrackRef("")
  }, [selectedType])

  async function handleTrack(e) {
    if (e) e.preventDefault()
    const clean = trackRef.trim().toUpperCase()
    if (!clean) return

    setIsTracking(true)
    setTrackResult(null)

    try {
      const res = await fetch(`${apiUrl}/requests/track/${encodeURIComponent(clean)}`)

      if (res.status === 404) {
        setTrackResult({ notFound: true })
        return
      }

      const data = await res.json()

      if (!res.ok) {
        setTrackResult({
          error: true,
          message: data.message || "Unable to track your request right now. Please try again.",
        })
        return
      }

      // Block reference numbers that belong to a different transaction card
      if (selectedType && data.type !== selectedType) {
        const actualName = TYPE_INFO[data.type]?.name || data.type
        const currentName = TYPE_INFO[selectedType]?.name || selectedType
        setTrackResult({
          wrongType: true,
          message: `Invalid for ${currentName}. Reference No. "${data.ref}" belongs to ${actualName}. Please select the "${actualName}" card below to track this request.`,
        })
        return
      }

      setTrackResult(data)
    } catch (err) {
      setTrackResult({
        error: true,
        message: "Cannot connect to the server. Please check your internet connection and try again.",
      })
    } finally {
      setIsTracking(false)
    }
  }

  const currentTypeInfo = selectedType ? TYPE_INFO[selectedType] : null

  const hasValidResult =
    trackResult && !trackResult.notFound && !trackResult.wrongType && !trackResult.error

  const isReadyOrApproved =
    hasValidResult &&
    ["Ready for Pickup", "Approved", "Released", "Claimed"].includes(trackResult.status)

  const isCompleted =
    hasValidResult && ["Released", "Claimed"].includes(trackResult.status)

  const isRejected =
    hasValidResult &&
    (trackResult.status === "Rejected" || trackResult.status === "REJECTED")

  return (
    <div className="bg-white rounded-[10px] p-6 mt-4 border border-slate-400 border-t-4 border-t-amber-400 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#0B2C6B] font-extrabold text-base">
          <Search className="w-4 h-4 stroke-[2.5]" />
          <span>
            Track Your Request
            {currentTypeInfo ? ` — ${currentTypeInfo.name}` : ""}
          </span>
        </div>

        {currentTypeInfo && (
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0B2C6B] border border-blue-200">
            Tracking: {currentTypeInfo.name} Only
          </span>
        )}
      </div>

      <p className="text-xs text-slate-500 m-0 mt-1 mb-3.5">
        {currentTypeInfo
          ? `Enter your ${currentTypeInfo.name} Reference No. (e.g. ${currentTypeInfo.prefix}).`
          : "Select a transaction type below or enter your Reference No. to check its status."}
      </p>

      <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2.5">
        <input
          value={trackRef}
          onChange={(e) => setTrackRef(e.target.value.toUpperCase())}
          placeholder={
            currentTypeInfo
              ? `E.G. ${currentTypeInfo.prefix}`
              : `E.G. BRGY532-${CURRENT_YEAR}-0001`
          }
          className="flex-1 px-4 py-3 rounded-[10px] border border-slate-400 text-sm text-slate-900 font-mono uppercase placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] focus:border-[#0B2C6B]"
        />
        <button
          type="submit"
          disabled={isTracking || !trackRef.trim()}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0B2C6B] hover:bg-blue-900 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-[10px] font-bold text-sm cursor-pointer transition shrink-0 border-0"
        >
          <Search className="w-4 h-4" />
          <span>{isTracking ? "Tracking..." : "Track"}</span>
        </button>
      </form>

      {trackResult?.notFound && (
        <div className="mt-3.5 p-3 rounded-[10px] bg-red-50 border border-red-300 text-red-700 text-xs font-semibold flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>
            Reference number not found. Please check the spelling and try again.
          </span>
        </div>
      )}

      {trackResult?.error && (
        <div className="mt-3.5 p-3 rounded-[10px] bg-red-50 border border-red-300 text-red-700 text-xs font-semibold flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>{trackResult.message}</span>
        </div>
      )}

      {trackResult?.wrongType && (
        <div className="mt-3.5 p-3 rounded-[10px] bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0 text-amber-700" />
          <span>{trackResult.message}</span>
        </div>
      )}

      {hasValidResult && (
        <div
          className={`mt-4 p-4 rounded-[10px] border text-xs space-y-1.5 ${
            isReadyOrApproved
              ? "bg-emerald-50 border-emerald-300 text-emerald-950"
              : isRejected
              ? "bg-red-50 border-red-300 text-red-950"
              : "bg-blue-50 border-blue-300 text-slate-800"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-black/10">
            <span className="font-mono font-extrabold text-sm text-[#0B2C6B]">
              {trackResult.ref}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-extrabold text-[11px] ${
                isReadyOrApproved
                  ? "bg-emerald-200/80 text-emerald-900"
                  : isRejected
                  ? "bg-red-200/80 text-red-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {trackResult.status}
            </span>
          </div>

          <p className="m-0 pt-1">
            <b>Request:</b>{" "}
            {trackResult.docType ||
              `${(trackResult.type || "").toUpperCase()} ASSISTANCE`}
          </p>

          {trackResult.status === "Ready for Pickup" && (
            <p className="m-0 pt-1 font-bold text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                READY FOR PICKUP — You can now pick up your certificate at
                Barangay Hall 532.
              </span>
            </p>
          )}

          {isCompleted && (
            <p className="m-0 pt-1 font-bold text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                COMPLETED — This request has already been marked{" "}
                {trackResult.status}.
              </span>
            </p>
          )}

          {isRejected && (
            <p className="m-0 pt-1 font-semibold text-red-800">
              <b>Reason / Remarks:</b>{" "}
              {trackResult.remarks ||
                "Incomplete or unclear requirements. Please visit Barangay Hall 532."}
            </p>
          )}

          {trackResult.status !== "Ready for Pickup" && !isCompleted && !isRejected && (
            <p className="m-0 pt-1 text-slate-600 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0B2C6B] shrink-0" />
              <span>
                Schedule: <b>{trackResult.chosenDate}</b>{" "}
                <b>({trackResult.chosenTime || "8:00 AM – 11:30 AM"})</b> •
                Visit Barangay Hall 532 on your chosen schedule.
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}