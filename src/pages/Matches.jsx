import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Heart, MessageCircle } from "lucide-react";
import { resolveUrl } from "@/components/PhotoUploader";

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/matches").then(r => setMatches(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 pt-8 pb-12">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-[0.3em] text-[#D4AF37] mb-2">Sacred connections</div>
        <h1 className="font-serif-x text-5xl">Your Matches</h1>
      </div>

      {loading ? (
        <div className="text-white/40">Loading…</div>
      ) : matches.length === 0 ? (
        <div className="glass-dark rounded-3xl p-10 text-center" data-testid="matches-empty">
          <Heart className="w-10 h-10 text-[#D4AF37] mx-auto mb-4" />
          <h3 className="font-serif-x text-2xl mb-2">No matches yet</h3>
          <p className="text-white/55 text-sm mb-6">Keep swiping — your future is being written.</p>
          <Link to="/app/discover" className="inline-block bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold px-6 py-3 rounded-full" data-testid="matches-go-discover">Start discovering</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map(m => (
            <Link key={m.match_id} to={`/app/chat/${m.match_id}`} className="flex items-center gap-4 glass-dark rounded-2xl p-3 hover:border-[#D4AF37]/30 transition" data-testid={`match-row-${m.match_id}`}>
              <img src={resolveUrl(m.user.photo_url)} alt={m.user.name} className="w-16 h-16 rounded-2xl object-cover" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif-x text-xl">{m.user.name}, {m.user.age}</h3>
                  <span className="text-xs text-[#D4AF37]">{m.user.denomination}</span>
                </div>
                <p className="text-sm text-white/55 truncate">
                  {m.last_message ? m.last_message.text : "Say hi 🙏 — start the conversation"}
                </p>
              </div>
              <MessageCircle className="w-5 h-5 text-white/30" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
