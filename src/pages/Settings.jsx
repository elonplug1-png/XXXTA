import { useAuth } from "@/lib/auth";
import { useNavigate } from "react-router-dom";
import { Shield, Bell, HelpCircle, LogOut, ArrowLeft } from "lucide-react";

export default function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto px-4 pt-8 pb-12">
      <button onClick={()=>navigate(-1)} className="inline-flex items-center gap-2 text-white/60 hover:text-white text-sm mb-6" data-testid="settings-back-btn">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <h1 className="font-serif-x text-5xl mb-10">Settings</h1>

      <div className="space-y-3">
        {[
          { icon: Shield, label: "Privacy & Safety", desc: "Block, report, blocked list" },
          { icon: Bell, label: "Notifications", desc: "Push, email, devotional reminders" },
          { icon: HelpCircle, label: "Help & Christian conduct", desc: "Community guidelines & support" },
        ].map((row, i) => (
          <button key={i} className="w-full text-left flex items-center gap-4 p-5 glass-dark rounded-2xl hover:border-white/20" data-testid={`settings-row-${i}`}>
            <div className="w-11 h-11 rounded-full glass-rose flex items-center justify-center">
              <row.icon className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <div className="font-medium">{row.label}</div>
              <div className="text-xs text-white/50">{row.desc}</div>
            </div>
          </button>
        ))}

        <button onClick={() => { logout(); window.location.href = "/"; }} className="w-full text-left flex items-center gap-4 p-5 glass-dark rounded-2xl hover:border-[#8B1E2D]/40 text-[#C95B6B]" data-testid="settings-logout-btn">
          <div className="w-11 h-11 rounded-full bg-[#8B1E2D]/15 flex items-center justify-center">
            <LogOut className="w-5 h-5" />
          </div>
          <div className="font-medium">Sign out</div>
        </button>
      </div>
    </div>
  );
}
