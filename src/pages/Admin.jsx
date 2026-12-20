import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Users, Heart, DollarSign, ShieldAlert, MessageCircle, Crown, Ban, Check } from "lucide-react";
import { toast } from "sonner";
import { Navigate } from "react-router-dom";

export default function Admin() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    if (user?.is_admin) {
      api.get("/admin/stats").then(r=>setStats(r.data)).catch(()=>{});
      api.get("/admin/users").then(r=>setUsers(r.data)).catch(()=>{});
      api.get("/admin/reports").then(r=>setReports(r.data)).catch(()=>{});
      api.get("/admin/verifications").then(r=>setVerifications(r.data)).catch(()=>{});
    }
  }, [user]);

  const decide = async (vid, decision) => {
    try {
      await api.post(`/admin/verifications/${vid}/decision?decision=${decision}`);
      toast.success(`Verification ${decision}`);
      const { data } = await api.get("/admin/verifications");
      setVerifications(data);
    } catch { toast.error("Failed"); }
  };

  if (loading) return <div className="text-white/40 p-8">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!user.is_admin) return <Navigate to="/app/discover" replace />;

  const toggleBan = async (u) => {
    try {
      await api.post(`/admin/users/${u.id}/${u.banned ? "unban" : "ban"}`);
      toast.success(u.banned ? "Unbanned" : "Banned");
      api.get("/admin/users").then(r=>setUsers(r.data));
    } catch { toast.error("Failed"); }
  };

  const cards = stats ? [
    { icon: Users, label: "Total users", value: stats.users_total, sub: `${stats.users_real} real`},
    { icon: Heart, label: "Matches", value: stats.matches, sub: `${stats.swipes} swipes` },
    { icon: MessageCircle, label: "Messages", value: stats.messages },
    { icon: DollarSign, label: "Revenue", value: `$${stats.revenue_usd}`, sub: `${stats.premium_users} premium` },
    { icon: Crown, label: "Premium users", value: stats.premium_users },
    { icon: ShieldAlert, label: "Open reports", value: stats.open_reports },
  ] : [];

  return (
    <div className="max-w-6xl mx-auto px-4 pt-8 pb-24">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-[#D4AF37] mb-2">Mission Control</div>
          <h1 className="font-serif-x text-5xl">Admin Dashboard</h1>
        </div>
        <div className="flex gap-2 glass-dark p-1 rounded-full">
          {["overview","users","reports","verifications"].map(t => (
            <button key={t} onClick={()=>setTab(t)} data-testid={`admin-tab-${t}`} className={`px-4 py-2 rounded-full text-sm capitalize ${tab===t ? "bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10]" : "text-white/60"}`}>{t}</button>
          ))}
        </div>
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4" data-testid="admin-stats">
          {cards.map((c, i) => (
            <div key={i} className="glass-dark rounded-3xl p-6">
              <c.icon className="w-6 h-6 text-[#D4AF37] mb-4" strokeWidth={1.4} />
              <div className="font-serif-x text-4xl mb-1">{c.value}</div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/40">{c.label}</div>
              {c.sub && <div className="text-xs text-white/30 mt-1">{c.sub}</div>}
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.id} className="glass-dark rounded-2xl p-4 flex items-center gap-4" data-testid={`admin-user-${u.id}`}>
              {u.photo_url ? <img src={u.photo_url} className="w-12 h-12 rounded-full object-cover" alt="" /> : <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center font-serif-x">{(u.name||"?")[0]}</div>}
              <div className="flex-1 min-w-0">
                <div className="font-medium flex items-center gap-2">
                  {u.name} {u.is_admin && <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  {u.premium_tier !== "free" && <span className="text-[10px] uppercase bg-[#D4AF37]/15 text-[#D4AF37] px-2 py-0.5 rounded-full">{u.premium_tier}</span>}
                  {u.is_seed && <span className="text-[10px] uppercase bg-white/10 text-white/50 px-2 py-0.5 rounded-full">seed</span>}
                </div>
                <div className="text-xs text-white/40">{u.email} · {u.city || "—"}</div>
              </div>
              {!u.is_admin && (
                <button onClick={()=>toggleBan(u)} className={`px-3 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5 ${u.banned ? "bg-white/10" : "bg-[#8B1E2D]/20 text-[#C95B6B]"}`} data-testid={`admin-ban-${u.id}`}>
                  {u.banned ? <><Check className="w-3 h-3"/> Unban</> : <><Ban className="w-3 h-3"/> Ban</>}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div className="space-y-2">
          {reports.length === 0 ? <div className="text-white/40 text-center py-10">No reports — community is healthy 🙏</div> :
            reports.map(r => (
              <div key={r.id} className="glass-dark rounded-2xl p-4" data-testid={`admin-report-${r.id}`}>
                <div className="text-xs text-white/40 mb-1">Target: {r.target_id}</div>
                <div className="text-sm">{r.reason}</div>
                <div className="text-xs text-[#D4AF37] mt-2">Status: {r.status}</div>
              </div>
            ))}
        </div>
      )}
      {tab === "verifications" && (
        <div className="space-y-3" data-testid="admin-verifications-list">
          {verifications.length === 0 ? <div className="text-white/40 text-center py-10">No pending verifications.</div> :
            verifications.map(v => (
              <div key={v.id} className="glass-dark rounded-2xl p-4 flex items-center gap-4" data-testid={`admin-verif-${v.id}`}>
                {v.user?.photo_url && <img src={v.user.photo_url} className="w-16 h-16 rounded-2xl object-cover" alt="" />}
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{v.user?.name || "Unknown"}</div>
                  <div className="text-xs text-white/40 truncate">Selfie: {v.selfie_url}</div>
                  <div className="text-xs text-[#D4AF37] mt-1">Status: {v.status}</div>
                </div>
                {v.status === "pending" && (
                  <div className="flex gap-2">
                    <button onClick={()=>decide(v.id, "approved")} className="px-3 py-1.5 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs" data-testid={`verif-approve-${v.id}`}>Approve</button>
                    <button onClick={()=>decide(v.id, "rejected")} className="px-3 py-1.5 rounded-full bg-[#8B1E2D]/20 text-[#C95B6B] text-xs" data-testid={`verif-reject-${v.id}`}>Reject</button>
                  </div>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
