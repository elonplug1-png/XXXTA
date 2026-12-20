import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Sparkles, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { Wordmark } from "@/components/Logo";
import PhotoUploader from "@/components/PhotoUploader";

const DENOMINATIONS = ["Non-denominational", "Baptist", "Catholic", "Methodist", "Pentecostal", "Anglican", "Presbyterian", "Lutheran", "Orthodox", "Other"];
const GOALS = ["Marriage", "Serious dating", "Faith friendship", "Fellowship"];
const DEPTHS = [
  { id: "seeker", label: "Seeker", desc: "Exploring faith" },
  { id: "growing", label: "Growing", desc: "New in the Word" },
  { id: "devoted", label: "Devoted", desc: "Daily walk with Christ" },
  { id: "leader", label: "Leader", desc: "Serving / discipling others" },
];
const INTERESTS = ["Worship", "Bible Study", "Mission Work", "Hiking", "Coffee", "Reading", "Travel", "Music", "Cooking", "Photography", "Running", "Yoga", "Theology", "Volunteering"];

export default function Onboarding() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    age: 25, gender: "", looking_for: "", denomination: "", relationship_goal: "",
    faith_depth: "", interests: [], faith_statement: "", favorite_scripture: "",
    bio: "", photo_url: "", city: "",
  });
  const [busy, setBusy] = useState(false);

  const update = (patch) => setData({ ...data, ...patch });
  const toggleInterest = (i) => {
    const has = data.interests.includes(i);
    update({ interests: has ? data.interests.filter(x => x !== i) : [...data.interests, i] });
  };

  const steps = [
    { title: "About you", key: "basic" },
    { title: "Your walk", key: "faith" },
    { title: "What you love", key: "interests" },
    { title: "Your story", key: "bio" },
    { title: "Your photo", key: "photo" },
  ];

  const canNext = () => {
    if (step === 0) return data.age >= 18 && data.gender && data.looking_for && data.city;
    if (step === 1) return data.denomination && data.relationship_goal && data.faith_depth;
    if (step === 2) return data.interests.length >= 3;
    if (step === 3) return data.bio.length >= 20;
    if (step === 4) return data.photo_url.length > 10;
    return true;
  };

  const finish = async () => {
    setBusy(true);
    try {
      const { data: updated } = await api.put("/profile/me", { ...data, onboarded: true });
      setUser(updated);
      toast.success("Profile complete 🙏 Welcome to XXXTA");
      navigate("/app/discover");
    } catch (e) {
      toast.error("Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const aiBio = async () => {
    setBusy(true);
    try {
      const { data: r } = await api.post("/ai/bio-suggestion", { keywords: data.interests.join(", ") });
      update({ bio: r.bio });
      toast.success("AI bio drafted — edit to your taste");
    } catch { toast.error("AI bio unavailable"); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-[#0F0F10] text-white">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-10">
          <Wordmark />
          <div className="text-xs uppercase tracking-[0.3em] text-white/40" data-testid="onboarding-step-indicator">Step {step+1} of {steps.length}</div>
        </div>

        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-12">
          <motion.div className="h-full bg-gradient-to-r from-[#D4AF37] to-[#8B1E2D]" animate={{ width: `${((step+1)/steps.length)*100}%` }} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity:0, x: 20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }} transition={{ duration: 0.3 }}>
            <h2 className="font-serif-x text-4xl md:text-5xl mb-2">{steps[step].title}</h2>

            {step === 0 && (
              <div className="mt-8 space-y-6">
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50">Your age: <span className="text-[#D4AF37] text-base font-medium normal-case tracking-normal">{data.age}</span></label>
                  <input type="range" min="18" max="65" value={data.age} onChange={(e)=>update({age: parseInt(e.target.value)})} className="w-full mt-3 accent-[#D4AF37]" data-testid="onb-age-input" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">I am</label>
                  <div className="grid grid-cols-2 gap-3">
                    {["male","female"].map(g => (
                      <button key={g} type="button" onClick={()=>update({gender:g})} data-testid={`onb-gender-${g}`} className={`py-4 rounded-2xl border transition ${data.gender===g ? "border-[#D4AF37] bg-[#D4AF37]/10 text-white" : "border-white/10 text-white/60"}`}>{g === "male" ? "Man" : "Woman"}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">Looking for</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[{v:"male",l:"Men"},{v:"female",l:"Women"}].map(g => (
                      <button key={g.v} type="button" onClick={()=>update({looking_for:g.v})} data-testid={`onb-looking-${g.v}`} className={`py-4 rounded-2xl border transition ${data.looking_for===g.v ? "border-[#D4AF37] bg-[#D4AF37]/10 text-white" : "border-white/10 text-white/60"}`}>{g.l}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">City</label>
                  <input value={data.city} onChange={(e)=>update({city:e.target.value})} placeholder="e.g. Nashville, TN" className="w-full px-4 py-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark" data-testid="onb-city-input" />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="mt-8 space-y-8">
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">Denomination</label>
                  <div className="flex flex-wrap gap-2">
                    {DENOMINATIONS.map(d => (
                      <button key={d} type="button" onClick={()=>update({denomination:d})} data-testid={`onb-denom-${d}`} className={`px-4 py-2 rounded-full border text-sm transition ${data.denomination===d ? "border-[#D4AF37] bg-[#D4AF37]/10 text-white" : "border-white/10 text-white/60 hover:border-white/30"}`}>{d}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">Relationship goal</label>
                  <div className="grid grid-cols-2 gap-3">
                    {GOALS.map(g => (
                      <button key={g} type="button" onClick={()=>update({relationship_goal:g})} data-testid={`onb-goal-${g}`} className={`py-3 rounded-2xl border text-sm transition ${data.relationship_goal===g ? "border-[#D4AF37] bg-[#D4AF37]/10" : "border-white/10 text-white/60"}`}>{g}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">Faith depth</label>
                  <div className="space-y-2">
                    {DEPTHS.map(d => (
                      <button key={d.id} type="button" onClick={()=>update({faith_depth:d.id})} data-testid={`onb-depth-${d.id}`} className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between ${data.faith_depth===d.id ? "border-[#D4AF37] bg-[#D4AF37]/10" : "border-white/10 hover:border-white/30"}`}>
                        <div>
                          <div className="font-medium">{d.label}</div>
                          <div className="text-xs text-white/50">{d.desc}</div>
                        </div>
                        {data.faith_depth===d.id && <Check className="w-5 h-5 text-[#D4AF37]" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mt-8">
                <p className="text-white/55 text-sm mb-6">Pick at least 3 — these help us match you with kindred souls.</p>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map(i => (
                    <button key={i} type="button" onClick={()=>toggleInterest(i)} data-testid={`onb-interest-${i}`} className={`px-4 py-2.5 rounded-full border text-sm transition ${data.interests.includes(i) ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white" : "border-white/10 text-white/60 hover:border-white/30"}`}>{i}</button>
                  ))}
                </div>
                <p className="text-xs text-white/40 mt-4">{data.interests.length} selected</p>
              </div>
            )}

            {step === 3 && (
              <div className="mt-8 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs uppercase tracking-[0.25em] text-white/50">Your bio</label>
                    <button onClick={aiBio} disabled={busy} type="button" className="text-xs inline-flex items-center gap-1.5 text-[#D4AF37] hover:text-[#F2D77A]" data-testid="onb-ai-bio-btn">
                      <Sparkles className="w-3.5 h-3.5" /> AI assist
                    </button>
                  </div>
                  <textarea value={data.bio} onChange={(e)=>update({bio:e.target.value})} rows={4} placeholder="Share who you are, your faith, what you're seeking…" className="w-full p-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark resize-none" data-testid="onb-bio-input" />
                  <p className="text-xs text-white/40 mt-2">{data.bio.length} / 200 — minimum 20 characters</p>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">Favorite scripture (optional)</label>
                  <input value={data.favorite_scripture} onChange={(e)=>update({favorite_scripture:e.target.value})} placeholder="Jeremiah 29:11" className="w-full px-4 py-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark" data-testid="onb-scripture-input" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.25em] text-white/50 mb-3 block">Faith statement (optional)</label>
                  <input value={data.faith_statement} onChange={(e)=>update({faith_statement:e.target.value})} placeholder="Saved by grace at 18. Walking daily." className="w-full px-4 py-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark" data-testid="onb-faith-input" />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="mt-8 space-y-6">
                <p className="text-white/55 text-sm">Upload a clear, recent headshot. This is the first thing future matches will see.</p>
                <PhotoUploader value={data.photo_url} onChange={(url)=>update({photo_url: url})} testid="onb-photo-input" label="Upload your photo" />
                <div className="text-xs text-white/40">
                  No photo handy?
                  <button type="button" onClick={()=>update({photo_url: "/image6.jpg"})} className="text-[#D4AF37] ml-2 underline" data-testid="onb-demo-photo">Use demo photo</button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 flex items-center justify-between">
          {step > 0 ? (
            <button onClick={()=>setStep(step-1)} className="inline-flex items-center gap-2 text-white/60 hover:text-white" data-testid="onb-back-btn">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : <span />}
          {step < steps.length - 1 ? (
            <button disabled={!canNext()} onClick={()=>setStep(step+1)} className="inline-flex items-center gap-2 bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold px-7 py-3.5 rounded-full disabled:opacity-40" data-testid="onb-next-btn">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button disabled={!canNext() || busy} onClick={finish} className="inline-flex items-center gap-2 bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold px-7 py-3.5 rounded-full disabled:opacity-40" data-testid="onb-finish-btn">
              {busy ? "Saving…" : "Enter XXXTA"} <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
