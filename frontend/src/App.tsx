import { useEffect, useMemo, useState } from "react";
import { LoginPage } from "./components/LoginPage";
import { ResumeScreeningApp } from "./components/ResumeScreeningApp";
import "./index.css";
import { SettingsPage } from "./components/SettingsPage";
import { applyThemeFromStoredSettings } from "./utils/settings";

type AppView = "app" | "settings";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState<AppView>("app");
  const apiEndpoint = useMemo(
    () => import.meta.env.VITE_API_ENDPOINT ?? "/api/process-resumes",
    []
  );

  useEffect(() => {
    applyThemeFromStoredSettings();
    const onOpenSettings = () => setView("settings");
    window.addEventListener("open-settings", onOpenSettings as EventListener);
    return () => window.removeEventListener("open-settings", onOpenSettings as EventListener);
  }, []);

  // For now, show login page. You can add authentication logic here
  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  if (view === "settings") {
    return <SettingsPage onBack={() => setView("app")} />;
  }

  return <ResumeScreeningApp apiEndpoint={apiEndpoint} />;
}

export default App;