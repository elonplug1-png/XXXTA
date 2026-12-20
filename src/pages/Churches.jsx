import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { MapPin, Search, ExternalLink } from "lucide-react";

export default function Churches() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const load = (query="") => api.get(`/churches${query ? `?q=${encodeURIComponent(query)}` : ""}`).then(r=>setList(r.data));
  useEffect(() => { load(); }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 pt-8 pb-24">
      <div className="text-xs uppercase tracking-[0.3em] text-[#D4AF37] mb-2">Find your home</div>
      <h1 className="font-serif-x text-5xl mb-8">Church Finder</h1>
      <div className="relative mb-6">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
        <input value={q} onChange={(e)=>{ setQ(e.target.value); load(e.target.value); }} placeholder="Search by city, name, or denomination" className="w-full pl-11 pr-4 py-4 rounded-2xl glass-dark outline-none focus:border-[#D4AF37]" data-testid="church-search-input" />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {list.map((c, i) => (
          <a key={i} href={`https://${c.site}`} target="_blank" rel="noreferrer" className="glass-dark rounded-2xl p-5 hover:border-[#D4AF37]/30" data-testid={`church-${i}`}>
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-serif-x text-xl">{c.name}</h3>
              <ExternalLink className="w-4 h-4 text-white/30" />
            </div>
            <div className="text-xs text-[#D4AF37] mb-1.5">{c.denomination}</div>
            <div className="text-sm text-white/55 inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {c.city}</div>
          </a>
        ))}
        {list.length === 0 && <div className="text-white/40 col-span-2 text-center py-10">No churches match. Try a different search.</div>}
      </div>
    </div>
  );
}
