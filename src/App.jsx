import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";
import Landing from "@/pages/Landing";
import AuthPage from "@/pages/Auth";
import Onboarding from "@/pages/Onboarding";
import Discover from "@/pages/Discover";
import Matches from "@/pages/Matches";
import Chat from "@/pages/Chat";
import Profile from "@/pages/Profile";
import Premium from "@/pages/Premium";
import Settings from "@/pages/Settings";
import AppShell from "@/pages/AppShell";
import PrayerWall from "@/pages/PrayerWall";
import Churches from "@/pages/Churches";
import Admin from "@/pages/Admin";


function Protected({ children, requireOnboarded = true }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#0F0F10] flex items-center justify-center text-white/40">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (requireOnboarded && !user.onboarded) return <Navigate to="/onboarding" replace />;
  return children;
}

function App() {
  useEffect(() => { document.documentElement.classList.add("dark"); }, []);
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/onboarding" element={<Protected requireOnboarded={false}><Onboarding /></Protected>} />
          <Route path="/app" element={<Protected><AppShell /></Protected>}>
            <Route index element={<Navigate to="discover" replace />} />
            <Route path="discover" element={<Discover />} />
            <Route path="matches" element={<Matches />} />
            <Route path="chat/:matchId" element={<Chat />} />
            <Route path="profile" element={<Profile />} />
            <Route path="premium" element={<Premium />} />
            <Route path="settings" element={<Settings />} />
            <Route path="prayers" element={<PrayerWall />} />
            <Route path="churches" element={<Churches />} />
            <Route path="admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" theme="dark" richColors />
    </AuthProvider>
  );
}

export default App;
