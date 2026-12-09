
import { useState } from "react";
import {
  BrowserRouter, Routes, Route, Navigate,
  NavLink, useNavigate
} from "react-router-dom";


import Dashboard from "./pages/Dashboard";
import Assessments from "./pages/Assessments";
import Coding from "./pages/Coding";
import Analytics from "./pages/Analytics";
import Recommendations from "./pages/Recommendations";
import Tutor from "./pages/Tutor";
import Login from "./pages/Login";

import {
  LayoutDashboard,
  ClipboardList,
  Code2,
  ChartNoAxesCombined,
  BookOpen,
  Bot,
  LogOut,
  GraduationCap,
  FileText
} from "lucide-react";

import StudyChat from "./pages/StudyChat";
const navigation = [
  ["/", "Dashboard", LayoutDashboard],
  ["/assessments", "Assessments", ClipboardList],
  ["/coding", "Coding Lab", Code2],
  ["/analytics", "Analytics", ChartNoAxesCombined],
  ["/recommendations", "Learning Plan", BookOpen],
  ["/tutor", "AI Tutor", Bot],
  ["/study-chat", "PDF Study Chat", FileText],
];

function Layout({ children }) {
  const navigate = useNavigate();
  const user = JSON.parse(
    localStorage.getItem("intelli_user") || "{}"
  );

  function logout() {
    localStorage.removeItem("intelli_token");
    localStorage.removeItem("intelli_user");
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <GraduationCap size={27} />
          <span>IntelliAssess</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        {navigation.map(([path, label, Icon]) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {(user.name || "S")[0].toUpperCase()}
            </div>
            <div>
              <strong>{user.name || "Student"}</strong>
              <small>{user.role || "student"}</small>
            </div>
          </div>
          <button className="logout" onClick={logout}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-title">Learning Workspace</span>
            <small>AI-powered academic intelligence</small>
          </div>
          <div className="top-avatar">
            {(user.name || "S")[0].toUpperCase()}
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

function ProtectedLayout() {
  return localStorage.getItem("intelli_token")
    ? <Layout><Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assessments" element={<Assessments />} />
        <Route path="/coding" element={<Coding />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/tutor" element={<Tutor />} />
        <Route path="/study-chat" element={<StudyChat />} />
      </Routes></Layout>
    : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>
    </BrowserRouter>
  );
}
