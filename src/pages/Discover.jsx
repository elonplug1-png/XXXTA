import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Heart, X, Star, MapPin, Cross, Sparkles, BookOpen, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Wordmark } from "@/components/Logo";
import { resolveUrl } from "@/components/PhotoUploader";
import { FaithStreak, InstallPWAPrompt } from "@/components/Engagement";

function SwipeCard({ user, onSwipe, isTop, zIndex }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0]);

  return (
    <motion.div
      className="swipe-card absolute inset-0 rounded-[2rem] overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ x, rotate, zIndex }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (info.offset.x > 110) onSwipe("like");
        else if (info.offset.x < -110) onSwipe("pass");
      }}
      whileTap={{ scale: isTop ? 0.99 : 1 }}
      initial={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 12 }}
      animate={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 12 }}
      data-testid={`swipe-card-${user.id}`}
    >
      <img src={resolveUrl(user.photo_url)} alt={user.name} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

      <motion.div style={{ opacity: likeOpacity }} className="absolute top-12 left-8 border-4 border-[#D4AF37] text-[#D4AF37] px-5 py-2 rounded-xl rotate-[-18deg] font-serif-x text-3xl tracking-wider">BLESSED</motion.div>
      <motion.div style={{ opacity: nopeOpacity }} className="absolute top-12 right-8 border-4 border-white/70 text-white/80 px-5 py-2 rounded-xl rotate-[18deg] font-serif-x text-3xl tracking-wider">PASS</motion.div>

      <div className="absolute bottom-0 inset-x-0 p-6 md:p-8">
        <div className="flex items-end justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-2">
              <Cross className="w-3 h-3" /> {user.denomination || "Christian"} · {user.faith_depth || "growing"}
            </div>
            <h2 className="font-serif-x text-4xl md:text-5xl text-white leading-tight">
              {user.name}<span className="text-white/70">, {user.age}</span>
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-3 text-white/70 text-sm mb-4">
          <MapPin className="w-3.5 h-3.5" /> {user.city || "Nearby"}
        </div>
        <p className="text-white/85 text-sm leading-relaxed line-clamp-3">{user.bio}</p>
        {user.favorite_scripture && (
          <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#D4AF37]"><BookOpen className="w-3 h-3" /> {user.favorite_scripture}</div>
        )}
      </div>
    </motion.div>
  );
}

function MatchModal({ match, onClose, onMessage }) {
  return (
    <AnimatePresence>
      {match && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] flex items-center justify-center px-6" style={{background: "radial-gradient(circle at center, rgba(139,30,45,0.85), rgba(15,15,16,0.95))"}}>
          <motion.div initial={{scale:0.85, y:30}} animate={{scale:1, y:0}} transition={{type:"spring"}} className="text-center max-w-md w-full">
            <p className="font-serif-x text-2xl md:text-3xl italic text-[#D4AF37] mb-3">It's a divine match</p>
            <h1 className="font-serif-x text-6xl md:text-7xl text-gold-gradient mb-2">Blessed!</h1>
            <p className="text-white/70 mb-10">You and {match.matched_user?.name} both said yes 🙏</p>
            <div className="flex justify-center gap-3 mb-10">
              <img src={resolveUrl(match.matched_user?.photo_url)} alt="" className="w-28 h-28 rounded-full object-cover border-4 border-[#D4AF37]" />
            </div>
            <button onClick={()=>onMessage(match.match_id)} className="w-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold py-4 rounded-full mb-3" data-testid="match-modal-message">Send a message</button>
            <button onClick={onClose} className="w-full text-white/60 hover:text-white py-3" data-testid="match-modal-keep">Keep swiping</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Discover() {
  const [showFilters,setShowFilters] = useState(false);
  const [filters,setFilters] = useState({age_min:"",age_max:"",denomination:"",faith_depth:""});
  const [stack, setStack] = useState([]);
  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState(null);
  const [verse, setVerse] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchStack = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/profile/discover");
      setStack(data.filter(p =>
        (!filters.age_min || p.age >= Number(filters.age_min)) &&
        (!filters.age_max || p.age <= Number(filters.age_max)) &&
        (!filters.denomination || p.denomination === filters.denomination) &&
        (!filters.faith_depth || p.faith_depth === filters.faith_depth)
      ));
    } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchStack();
    api.get("/daily-verse").then(r => setVerse(r.data)).catch(()=>{});
  }, []);

  const handleSwipe = async (action) => {
    const top = stack[0];
    if (!top) return;
    setStack(stack.slice(1));
    try {
      const { data } = await api.post("/swipe", { target_id: top.id, action });
      if (data.matched) setMatch(data);
    } catch { toast.error("Swipe failed"); }
    if (stack.length <= 2) fetchStack();
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-4">
        <Wordmark />
        <div className="flex items-center gap-3">
          <FaithStreak />
          <button onClick={()=>setShowFilters(!showFilters)} className="w-9 h-9 rounded-full glass-dark flex items-center justify-center hover:border-[#D4AF37]/40" data-testid="filters-toggle-btn">
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
          </button>
        </div>
      </div>
      <InstallPWAPrompt />

      {showFilters && (
        <div className="glass-dark rounded-2xl p-4 mb-4 space-y-3" data-testid="filters-panel">
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Min age" value={filters.age_min} onChange={(e)=>setFilters({...filters, age_min: e.target.value})} className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none text-sm" data-testid="filter-age-min" />
            <input type="number" placeholder="Max age" value={filters.age_max} onChange={(e)=>setFilters({...filters, age_max: e.target.value})} className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none text-sm" data-testid="filter-age-max" />
          </div>
          <select value={filters.denomination} onChange={(e)=>setFilters({...filters, denomination: e.target.value})} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none text-sm" data-testid="filter-denom">
            <option value="">Any denomination</option>
            {["Non-denominational","Baptist","Catholic","Methodist","Pentecostal","Anglican","Presbyterian"].map(d => <option key={d} value={d} className="bg-[#0F0F10]">{d}</option>)}
          </select>
          <select value={filters.faith_depth} onChange={(e)=>setFilters({...filters, faith_depth: e.target.value})} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none text-sm" data-testid="filter-depth">
            <option value="">Any faith depth</option>
            {["seeker","growing","devoted","leader"].map(d => <option key={d} value={d} className="bg-[#0F0F10]">{d}</option>)}
          </select>
          <button onClick={()=>{ setShowFilters(false); fetchStack(); }} className="w-full py-2.5 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] text-sm font-semibold" data-testid="filters-apply-btn">Apply filters</button>
        </div>
      )}

      {verse && (
        <div className="glass-rose rounded-2xl p-4 mb-5 flex gap-3" data-testid="daily-verse">
          <BookOpen className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-1">Today's Verse · {verse.ref}</div>
            <p className="font-serif-x text-lg italic leading-snug">"{verse.text}"</p>
          </div>
        </div>
      )}

      <div className="relative w-full" style={{ aspectRatio: "3 / 4.4" }}>
        {loading ? (
          <div className="absolute inset-0 rounded-[2rem] glass-dark flex items-center justify-center text-white/40">Finding souls…</div>
        ) : stack.length === 0 ? (
          <div className="absolute inset-0 rounded-[2rem] glass-dark flex flex-col items-center justify-center text-center p-8" data-testid="empty-stack">
            <Sparkles className="w-10 h-10 text-[#D4AF37] mb-4" />
            <h3 className="font-serif-x text-3xl mb-2">You've seen everyone nearby</h3>
            <p className="text-white/50 text-sm mb-6">Expand your search or check back soon — new believers join daily.</p>
            <button onClick={fetchStack} className="px-6 py-3 rounded-full border border-white/15 hover:bg-white/5" data-testid="refresh-stack">Refresh</button>
          </div>
        ) : (
          stack.slice(0, 3).reverse().map((u, i, arr) => {
            const isTop = i === arr.length - 1;
            return <SwipeCard key={u.id} user={u} onSwipe={handleSwipe} isTop={isTop} zIndex={i} />;
          })
        )}
      </div>

      {/* Action buttons */}
      {stack.length > 0 && (
        <div className="flex items-center justify-center gap-5 mt-7" data-testid="swipe-actions">
          <button onClick={()=>handleSwipe("pass")} className="w-14 h-14 rounded-full glass-dark hover:border-white/30 transition flex items-center justify-center" data-testid="swipe-pass-btn">
            <X className="w-6 h-6 text-white/80" strokeWidth={2} />
          </button>
          <button onClick={()=>handleSwipe("superlike")} className="w-16 h-16 rounded-full bg-white text-[#0F0F10] flex items-center justify-center halo-gold" data-testid="swipe-superlike-btn">
            <Star className="w-7 h-7 fill-[#D4AF37] text-[#D4AF37]" strokeWidth={1.5} />
          </button>
          <button onClick={()=>handleSwipe("like")} className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8B1E2D] to-[#5A1018] flex items-center justify-center glow-crimson" data-testid="swipe-like-btn">
            <Heart className="w-6 h-6 text-white fill-white" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <MatchModal
        match={match}
        onClose={()=>setMatch(null)}
        onMessage={(mid)=> { setMatch(null); navigate(`/app/chat/${mid}`); }}
      />
    </div>
  );
}

