import { useEffect, useState } from "react";
import { Heart, MessageCircle, Send, Plus, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function PrayerWall() {
  const { user } = useAuth();
  const [prayers, setPrayers] = useState([]);
  const [showCompose, setShowCompose] = useState(false);
  const [text, setText] = useState("");
  const [anon, setAnon] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => api.get("/prayers").then(r => setPrayers(r.data));
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (text.trim().length < 5) return toast.error("Share a bit more 🙏");
    setBusy(true);
    try {
      await api.post("/prayers", { text, is_anonymous: anon });
      setText(""); setShowCompose(false);
      toast.success("Prayer posted 🙏");
      load();
    } catch { toast.error("Could not post"); }
    finally { setBusy(false); }
  };

  const like = async (id) => {
    await api.post(`/prayers/${id}/like`);
    load();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-8 pb-24">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-[#D4AF37] mb-2">Community</div>
          <h1 className="font-serif-x text-5xl">Prayer Wall</h1>
        </div>
        <button onClick={()=>setShowCompose(true)} className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] flex items-center justify-center halo-gold" data-testid="prayer-compose-btn">
          <Plus className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </div>

      {showCompose && (
        <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="glass-dark rounded-3xl p-5 mb-6">
          <textarea value={text} onChange={(e)=>setText(e.target.value)} rows={3} placeholder="Share your prayer request… (the body of Christ is listening)" className="w-full bg-transparent outline-none resize-none text-base placeholder:text-white/30" data-testid="prayer-input" />
          <div className="flex items-center justify-between mt-3">
            <label className="text-xs text-white/60 inline-flex items-center gap-2"><input type="checkbox" checked={anon} onChange={(e)=>setAnon(e.target.checked)} data-testid="prayer-anon-check" /> Post anonymously</label>
            <div className="flex gap-2">
              <button onClick={()=>setShowCompose(false)} className="p-2 text-white/60"><X className="w-5 h-5"/></button>
              <button onClick={submit} disabled={busy} className="bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-1.5" data-testid="prayer-submit-btn">
                <Send className="w-3.5 h-3.5" /> Post prayer
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <div className="space-y-4">
        {prayers.length === 0 ? (
          <div className="glass-dark rounded-3xl p-10 text-center text-white/50" data-testid="prayer-empty">Be the first to share a prayer 🙏</div>
        ) : prayers.map(p => (
          <div key={p.id} className="glass-dark rounded-3xl p-5" data-testid={`prayer-${p.id}`}>
            <div className="flex items-center gap-3 mb-3">
              {p.author?.photo_url ? (
                <img src={p.author.photo_url} className="w-9 h-9 rounded-full object-cover" alt="" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#8B1E2D]/30 flex items-center justify-center text-[#D4AF37] font-serif-x">{(p.author?.name || "A")[0]}</div>
              )}
              <div className="text-sm font-medium">{p.is_anonymous ? "Anonymous believer" : (p.author?.name || "Unknown")}</div>
            </div>
            <p className="font-serif-x text-xl leading-snug italic mb-4">"{p.text}"</p>
            <div className="flex items-center gap-5 text-sm">
              <button onClick={()=>like(p.id)} className={`inline-flex items-center gap-1.5 transition ${p.liked ? "text-[#8B1E2D]" : "text-white/50 hover:text-[#C95B6B]"}`} data-testid={`prayer-like-${p.id}`}>
                <Heart className={`w-4 h-4 ${p.liked ? "fill-current" : ""}`} /> {p.like_count}
              </button>
              <span className="inline-flex items-center gap-1.5 text-white/50"><MessageCircle className="w-4 h-4" /> {(p.comments||[]).length}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
