import { NavLink } from "react-router-dom";
import logo from "../../assets/grootin-logo.png";
import { FiDisc, FiPlus } from "react-icons/fi";
import "./Sidebar.css";

type SidebarProps = { collapsed: boolean; onNavigate: () => void };

export default function Sidebar({ collapsed, onNavigate }: SidebarProps) {
  const hiddenOnMobile = collapsed && window.matchMedia("(max-width: 650px)").matches;
  return (
    <aside
      id="workspace-navigation"
      className={`app-sidebar${collapsed ? " app-sidebar--collapsed" : ""}`}
      aria-label="Workspace navigation"
      aria-hidden={hiddenOnMobile || undefined}
      inert={hiddenOnMobile || undefined}
    >
      <NavLink className="app-sidebar__brand" to="/new-release" onClick={onNavigate}>
        <img src={logo} alt="Grootin" />
      </NavLink>
      <p className="app-sidebar__label">WORKSPACE</p>
      <nav className="app-sidebar__nav" aria-label="Main navigation">
        <NavLink onClick={onNavigate} className={({ isActive }) => `app-sidebar__link${isActive ? " app-sidebar__link--active" : ""}`} to="/new-release">
          <FiPlus aria-hidden="true" /> <span>New release</span>
        </NavLink>
        <NavLink onClick={onNavigate} className={({ isActive }) => `app-sidebar__link${isActive ? " app-sidebar__link--active" : ""}`} to="/my-releases">
          <FiDisc aria-hidden="true" /> <span>My releases</span>
        </NavLink>
      </nav>
      <div className="app-sidebar__user">
        <span className="app-sidebar__avatar">A</span>
        <div>
          <strong>Artist account</strong>
          <small>Grootin Studio</small>
        </div>
      </div>
    </aside>
  );
}
