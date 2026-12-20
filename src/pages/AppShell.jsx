import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Flame, Heart, User, Crown, Cross } from "lucide-react";
import { useAuth } from "@/lib/auth";

const TABS = [
  { to: "/app/discover", icon: Flame, label: "Discover", id: "discover" },
  { to: "/app/matches", icon: Heart, label: "Matches", id: "matches" },
  { to: "/app/prayers", icon: Cross, label: "Prayer", id: "prayers" },
  { to: "/app/premium", icon: Crown, label: "Premium", id: "premium" },
  { to: "/app/profile", icon: User, label: "Profile", id: "profile" },
];

export default function AppShell() {
  const { user } = useAuth();
  const loc = useLocation();
  const inChat = loc.pathname.startsWith("/app/chat/");

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0F0F10] text-white pb-24 md:pb-0 md:pl-24">
      <Outlet />
      {!inChat && (
        <nav className="fixed bottom-4 left-4 right-4 md:left-4 md:right-auto md:top-1/2 md:-translate-y-1/2 md:bottom-auto md:flex-col md:w-16 z-50 glass-dark rounded-full md:rounded-3xl flex md:flex-col items-center justify-around md:justify-center md:gap-2 px-2 py-2 md:py-4">
          {TABS.map(t => (
            <NavLink
              key={t.id}
              to={t.to}
              data-testid={`nav-tab-${t.id}`}
              className={({isActive}) =>
                `flex flex-col items-center justify-center w-14 h-14 rounded-full transition ${isActive ? "bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10]" : "text-white/60 hover:text-white"}`
              }
            >
              <t.icon className="w-5 h-5" strokeWidth={1.6} />
              <span className="text-[10px] mt-0.5 font-medium">{t.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
