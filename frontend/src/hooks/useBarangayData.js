import { useState, useEffect, useCallback } from "react";
import { initialSettings } from "../data/assistanceData"; // Adjust path if needed

export function useBarangayData(apiUrl) {
  const [residentsList, setResidentsList] = useState([]);
  const [applications, setApplications] = useState([]);
  const [settings, setSettings] = useState(initialSettings);

  const fetchBackendData = useCallback(async () => {
    try {
      const resResidents = await fetch(`${apiUrl}/residents`);
      if (resResidents.ok) {
        const dbResidents = await resResidents.json();
        setResidentsList(dbResidents.map((r) => ({
          ...r,
          id: r._id,
          fullName: `${r.firstName || ""} ${r.middleName || ""} ${r.lastName || ""}`.replace(/\s+/g, " ").trim(),
        })));
      }

      const resSettings = await fetch(`${apiUrl}/assistance/settings`);
      if (resSettings.ok) {
        const dbSettings = await resSettings.json();
        if (Object.keys(dbSettings).length > 0) setSettings((prev) => ({ ...prev, ...dbSettings }));
      }

      const resApps = await fetch(`${apiUrl}/requests`);
      if (resApps.ok) setApplications(await resApps.json());
    } catch (error) {
      console.error("Database connection error:", error);
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchBackendData();
  }, [fetchBackendData]);

  // Expose the state and functions to whoever calls this hook
  return { 
    residentsList, 
    applications, 
    setApplications, 
    settings, 
    setSettings, 
    fetchBackendData 
  };
}