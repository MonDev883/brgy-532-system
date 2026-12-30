import { useState, useEffect, useCallback, useRef } from "react";
import { initialSettings } from "../data/assistanceData"; 

// 1. Accept `token` as the second parameter
export function useBarangayData(apiUrl, token, onUnauthorized) {
  const [residentsList, setResidentsList] = useState([]);
  const [applications, setApplications] = useState([]);
  const [settings, setSettings] = useState({
    ...initialSettings,
    holidays: { closedDates: [] },
  });
  const [slotCounts, setSlotCounts] = useState({
    educational: 0,
    medical: 0,
    financial: 0,
  });

// Keep latest callback in a ref to avoid re-triggering fetchProtectedData
const onUnauthorizedRef = useRef(onUnauthorized);
useEffect(() => {
onUnauthorizedRef.current = onUnauthorized;
 }, [onUnauthorized]);

// 2. PUBLIC LOAD: Fetch settings AND slot-counts
 const fetchPublicSettings = useCallback(async () => {
    try {
      const [resSettings, resCounts] = await Promise.all([
        fetch(`${apiUrl}/assistance/settings`),
        fetch(`${apiUrl}/requests/slot-counts`),
      ]);

      if (resSettings.ok) {
        const dbSettings = await resSettings.json();
        if (dbSettings && Object.keys(dbSettings).length > 0) {
          setSettings((prev) => ({
            ...prev,
            ...dbSettings,
            holidays: {
              closedDates: Array.isArray(dbSettings?.holidays?.closedDates)
                ? dbSettings.holidays.closedDates
                : prev?.holidays?.closedDates || [],
            },
          }));
        }
      }

      if (resCounts.ok) {
        const dbCounts = await resCounts.json();
        setSlotCounts((prev) => ({ ...prev, ...dbCounts }));
      }
    } catch (error) {
      console.error("Failed to fetch public settings:", error);
    }
  }, [apiUrl]);

  // 3. PROTECTED LOAD: Runs ONLY when a Secretary/official token exists
  const fetchProtectedData = useCallback(async () => {
    if (!token) {
      // Clear sensitive lists on public visits or after logout
      setResidentsList([]);
      setApplications([]);
      return;
    }

    try {
      const authHeaders = {
        Authorization: `Bearer ${token}`,
      };

      const [resResidents, resApps] = await Promise.all([
        fetch(`${apiUrl}/residents`, { headers: authHeaders }),
        fetch(`${apiUrl}/requests`, { headers: authHeaders }),
      ]);

// Handle expired/invalid JWT immediately
      if (resResidents.status === 401 || resApps.status === 401) {
        setResidentsList([]);
        setApplications([]);
        if (onUnauthorizedRef.current) {
          onUnauthorizedRef.current();
        }
        return;
      }

      if (resResidents.ok) {
        const dbResidents = await resResidents.json();
        setResidentsList(
          dbResidents.map((r) => ({
            ...r,
            id: r._id,
            fullName: `${r.firstName || ""} ${r.middleName || ""} ${r.lastName || ""}`
              .replace(/\s+/g, " ")
              .trim(),
          }))
        );
      } else if (resResidents.status === 403) {
        setResidentsList([]);
      }

      if (resApps.ok) {
        setApplications(await resApps.json());
      } else if (resApps.status === 403) {
        setApplications([]);
      }
    } catch (error) {
      console.error("Database connection error:", error);
    }
  }, [apiUrl, token]);

  // 4. Keep `fetchBackendData` so existing callers (after add/edit/delete) still work
  const fetchBackendData = useCallback(async () => {
    await fetchPublicSettings();
    if (token) {
      await fetchProtectedData();
    }
  }, [fetchPublicSettings, fetchProtectedData, token]);

  // Effect A: Always load public settings on first load
  useEffect(() => {
    fetchPublicSettings();
  }, [fetchPublicSettings]);

  // Effect B: Automatically load (or clear) residents & applications when token changes
  useEffect(() => {
    fetchProtectedData();
  }, [fetchProtectedData]);

  return {
    residentsList,
    applications,
    setApplications,
    settings,
    setSettings,
    slotCounts,
    fetchBackendData,
    fetchPublicSettings,
    fetchProtectedData,
  };
}