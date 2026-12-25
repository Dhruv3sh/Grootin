import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import NewReleasePage from "./pages/NewReleasePage/NewReleasePage";
import MyReleasesPage from "./pages/MyReleasesPage/MyReleasesPage";
import Sidebar from "./components/Sidebar/Sidebar";
import "./AppLayout.css";
import { BiMenu } from "react-icons/bi";

function Workspace() {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => window.matchMedia("(max-width: 650px)").matches,
  );
  const isMobile = window.matchMedia("(max-width: 650px)").matches;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 650px)");
    const syncLayout = (event: MediaQueryListEvent) => setSidebarCollapsed(event.matches);
    media.addEventListener("change", syncLayout);
    return () => media.removeEventListener("change", syncLayout);
  }, []);

  const closeMobileSidebar = () => {
    if (isMobile) setSidebarCollapsed(true);
  };

  return (
    <div className={`app-layout workspace-layout${sidebarCollapsed ? " app-layout--sidebar-collapsed" : ""}`}>
      <Sidebar collapsed={sidebarCollapsed} onNavigate={closeMobileSidebar} />
      {isMobile && (
        <button
          className={`app-layout__scrim ${
            !sidebarCollapsed ? "app-layout__scrim--visible" : ""
          }`}
          type="button"
          aria-label="Close navigation menu"
          disabled={sidebarCollapsed}
          onClick={() => setSidebarCollapsed(true)}
        />
      )}
      <div className="app-layout__main workspace-main">
        <header className="app-layout__topbar">
          <button
            className="app-layout__menu-button"
            type="button"
            aria-label={sidebarCollapsed ? "Open navigation menu" : "Close navigation menu"}
            aria-expanded={!sidebarCollapsed}
            aria-controls="workspace-navigation"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            <BiMenu aria-hidden="true" />
          </button>
          <span className="app-layout__topbar-title">
            {location.pathname.startsWith("/my-releases") ? "My releases" : "New release"}
          </span>
        </header>
        <Routes>
          <Route path="/new-release" element={<NewReleasePage />} />
          <Route path="/my-releases" element={<MyReleasesPage />} />
          <Route path="*" element={<Navigate to="/new-release" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Workspace />
    </BrowserRouter>
  );
}
