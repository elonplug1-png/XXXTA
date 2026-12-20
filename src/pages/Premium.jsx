import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Crown, Check, Sparkles, Eye, Zap, RotateCcw, EyeOff, Infinity as Inf, Loader } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const TIERS = [
  {
    id: "gold", name: "Gold", price: "$14.99", period: "/month",
    accent: "from-[#D4AF37] to-[#B89220]",
    features: [
      { icon: Inf, text: "Unlimited swipes" },
      { icon: Eye, text: "See who liked you" },
      { icon: RotateCcw, text: "5 Rewinds per day" },
      { icon: Zap, text: "1 Boost per month" },
    ],
  },
  {
    id: "platinum", name: "Platinum", price: "$24.99", period: "/month",
    accent: "from-[#8B1E2D] to-[#5A1018]", popular: true,
    features: [
      { icon: Inf, text: "Everything in Gold" },
      { icon: Sparkles, text: "Priority matching" },
      { icon: EyeOff, text: "Incognito mode" },
      { icon: Crown, text: "Priority likes (10x reach)" },
      { icon: Zap, text: "5 Boosts per month" },
      { icon: Sparkles, text: "Unlimited AI icebreakers" },
    ],
  },
];

export default function Premium() {
  const [busy, setBusy] = useState(null);
  const [params, setParams] = useSearchParams();
  const { user, refresh } = useAuth();

  useEffect(() => {
    const sid = params.get("session_id");
    if (params.get("cancelled")) {
      toast.error("Payment cancelled");
      setParams({});
      return;
    }
    if (!sid) return;
    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const { data } = await api.get(`/payments/status/${sid}`);
        if (data.payment_status === "paid") {
          toast.success("Welcome to Premium 🙏");
          await refresh();
          setParams({});
          return;
        }
        if (attempts < 6) setTimeout(poll, 2000);
        else { toast.error("Payment still processing — check back later"); setParams({}); }
      } catch { setParams({}); }
    };
    poll();
  }, []); // eslint-disable-line

  const checkout = async (tier) => {
    setBusy(tier);
    try {
      const { data } = await api.post("/payments/checkout", { tier, origin_url: window.location.origin });
      window.location.href = data.url;
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not start checkout");
      setBusy(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-8 pb-20">
      <div className="text-center mb-12">
        <Crown className="w-10 h-10 text-[#D4AF37] mx-auto mb-4" />
        <div className="text-xs uppercase tracking-[0.32em] text-[#D4AF37] mb-3">Walk in abundance</div>
        <h1 className="font-serif-x text-5xl md:text-6xl mb-3">XXXTA Premium</h1>
        <p className="text-white/55 max-w-md mx-auto">Unlock the tools to meet your future spouse faster — without compromising your values.</p>
        {user?.premium_tier && user.premium_tier !== "free" && (
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full glass-rose text-[#D4AF37] text-sm" data-testid="current-tier-badge">
            <Crown className="w-4 h-4" /> Current tier: {user.premium_tier.toUpperCase()}
          </div>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {TIERS.map(t => (
          <div key={t.id} className={`relative rounded-3xl p-8 glass-dark ${t.popular ? "halo-gold" : ""}`} data-testid={`tier-${t.id}`}>
            {t.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full">Most chosen</div>}
            <h2 className={`font-serif-x text-4xl mb-2 bg-gradient-to-br ${t.accent} bg-clip-text text-transparent`}>{t.name}</h2>
            <div className="mb-7"><span className="font-serif-x text-5xl">{t.price}</span><span className="text-white/40">{t.period}</span></div>
            <ul className="space-y-3 mb-8">
              {t.features.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full glass-rose flex items-center justify-center flex-shrink-0"><f.icon className="w-4 h-4 text-[#D4AF37]" /></div>
                  {f.text}
                </li>
              ))}
            </ul>
            <button onClick={()=>checkout(t.id)} disabled={busy === t.id || user?.premium_tier === t.id} className={`w-full py-4 rounded-full font-semibold transition-transform hover:scale-[1.02] bg-gradient-to-br ${t.accent} text-[#0F0F10] inline-flex items-center justify-center gap-2 disabled:opacity-60`} data-testid={`upgrade-${t.id}-btn`}>
              {busy === t.id ? <><Loader className="w-4 h-4 animate-spin"/> Redirecting…</> : user?.premium_tier === t.id ? <><Check className="w-4 h-4"/> Active</> : `Upgrade to ${t.name}`}
            </button>
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-white/30 mt-10 max-w-md mx-auto">
        Tithe 10% of every Premium purchase to your home church via our partnership with PushPay. Faith-first, always.
      </p>
    </div>
  );
}
