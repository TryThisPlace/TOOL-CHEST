import { useState, useEffect, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import EntryPortal from "@/components/EntryPortal";
import ControlRoom from "@/components/ControlRoom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

function App() {
  const [entered, setEntered] = useState(false);
  const [tools, setTools] = useState([]);
  const [links, setLinks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [toolsRes, linksRes, statsRes] = await Promise.all([
        axios.get(`${API}/tools`),
        axios.get(`${API}/links`),
        axios.get(`${API}/dashboard`),
      ]);
      setTools(toolsRes.data);
      setLinks(linksRes.data);
      setStats(statsRes.data);
    } catch (e) {
      console.error("Failed to fetch data:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEnter = () => {
    setEntered(true);
  };

  const handleExit = () => {
    setEntered(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="*"
          element={
            !entered ? (
              <EntryPortal onEnter={handleEnter} loading={loading} />
            ) : (
              <ControlRoom
                tools={tools}
                links={links}
                stats={stats}
                onExit={handleExit}
                onRefresh={fetchData}
              />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
