import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ArrowLeft, Send, Sparkles, Mic, Square, BookOpen, X } from "lucide-react";
import { toast } from "sonner";
import { resolveUrl } from "@/components/PhotoUploader";

const BACKEND = process.env.REACT_APP_BACKEND_URL;

export default function Chat() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [other, setOther] = useState(null);
  const [text, setText] = useState("");
  const [icebreakers, setIcebreakers] = useState([]);
  const [loadingAi, setLoadingAi] = useState(false);
  const [recording, setRecording] = useState(false);
  const [showScripture, setShowScripture] = useState(false);
  const [scripRef, setScripRef] = useState("");
  const [scripText, setScripText] = useState("");
  const [devotional, setDevotional] = useState(null);
  const [devAnswer, setDevAnswer] = useState("");
  const wsRef = useRef(null);
  const scrollRef = useRef(null);
  const mediaRef = useRef(null);

  // Initial load
  useEffect(() => {
    (async () => {
      const { data: d } = await api.get(`/messages/${matchId}`);
      setMessages(d.messages || []);
      const otherId = d.match.users.find(u => u !== user.id);
      const { data: p } = await api.get(`/profile/${otherId}`);
      setOther(p);
      try { const { data: dv } = await api.get(`/devotional/${matchId}`); setDevotional(dv); } catch {}
    })();
  }, [matchId, user.id]);

  const shareScripture = async () => {
    if (!scripRef.trim() || !scripText.trim()) return;
    try {
      await api.post("/messages/scripture", { match_id: matchId, reference: scripRef, text: scripText });
      setScripRef(""); setScripText(""); setShowScripture(false);
    } catch { toast.error("Could not share"); }
  };

  const submitDevAnswer = async () => {
    if (!devAnswer.trim()) return;
    try {
      await api.post("/devotional/answer", { match_id: matchId, answer: devAnswer });
      const { data: dv } = await api.get(`/devotional/${matchId}`);
      setDevotional(dv); setDevAnswer("");
      toast.success("Answer shared 🙏");
    } catch { toast.error("Could not save"); }
  };

  // WebSocket
  useEffect(() => {
    const token = localStorage.getItem("xxxta_token");
    if (!token) return;
    const wsUrl = BACKEND.replace(/^http/, "ws") + `/api/ws/chat/${matchId}?token=${token}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data.type === "message") setMessages(m => [...m, data.message]);
      } catch {}
    };
    ws.onerror = () => {};
    return () => { try { ws.close(); } catch {} };
  }, [matchId]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const send = (msg, audioUrl) => {
    const body = (msg ?? text).trim();
    if (!body && !audioUrl) return;
    const payload = { text: body, audio_url: audioUrl };
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
      if (!audioUrl) setText("");
    } else {
      toast.error("Connection lost — reconnecting…");
    }
  };

  const fetchIcebreakers = async () => {
    if (!other) return;
    setLoadingAi(true);
    try {
      const { data: r } = await api.post("/ai/icebreakers", { target_id: other.id });
      setIcebreakers(r.icebreakers || []);
    } catch { toast.error("AI offline"); }
    finally { setLoadingAi(false); }
  };

  const startRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const fd = new FormData();
        fd.append("file", blob, "voice.webm");
        try {
          const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" }});
          send("", data.url);
        } catch { toast.error("Upload failed"); }
      };
      mediaRef.current = mr;
      mr.start();
      setRecording(true);
    } catch { toast.error("Mic access denied"); }
  };

  const stopRecord = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  return (
    <div className="max-w-2xl mx-auto h-screen flex flex-col">
      <header className="flex items-center gap-4 p-4 glass-dark border-b border-white/5">
        <button onClick={()=>navigate("/app/matches")} className="text-white/60 hover:text-white" data-testid="chat-back-btn">
          <ArrowLeft className="w-5 h-5" />
        </button>
        {other && (
          <>
            <img src={resolveUrl(other.photo_url)} alt={other.name} className="w-11 h-11 rounded-full object-cover" />
            <div className="flex-1 min-w-0">
              <div className="font-serif-x text-xl">{other.name}</div>
              <div className="text-xs text-[#D4AF37]">{other.denomination} · {other.city}</div>
            </div>
          </>
        )}
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-3 no-scrollbar" data-testid="chat-messages">
        {devotional && (
          <div className="glass-rose rounded-2xl p-4 mb-2 border border-[#D4AF37]/20" data-testid="devotional-widget">
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37] mb-1">Couple Devotional · {devotional.date}</div>
            <p className="font-serif-x text-lg italic mb-1">"{devotional.prompt.text}"</p>
            <p className="text-xs text-white/50 mb-3">— {devotional.prompt.verse}</p>
            <p className="text-sm text-white/80 mb-3">{devotional.prompt.prompt}</p>
            {devotional.answers?.length > 0 && (
              <div className="space-y-1 mb-3">
                {devotional.answers.map((a, i) => (
                  <div key={i} className="text-xs"><span className="text-[#D4AF37]">{a.user_name}:</span> <span className="text-white/70">{a.answer}</span></div>
                ))}
              </div>
            )}
            {!devotional.answers?.some(a => a.user_id === user.id) && (
              <div className="flex gap-2">
                <input value={devAnswer} onChange={(e)=>setDevAnswer(e.target.value)} placeholder="Your answer…" className="flex-1 px-3 py-2 rounded-full bg-white/5 border border-white/10 outline-none text-sm" data-testid="dev-answer-input" />
                <button onClick={submitDevAnswer} className="px-4 py-2 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] text-xs font-semibold" data-testid="dev-answer-submit">Share</button>
              </div>
            )}
          </div>
        )}
        {messages.length === 0 && other && (
          <div className="text-center py-10">
            <img src={resolveUrl(other.photo_url)} className="w-24 h-24 rounded-full object-cover mx-auto mb-4" alt="" />
            <p className="font-serif-x text-2xl mb-1">You matched with {other.name}</p>
            <p className="text-white/50 text-sm">Send a thoughtful first message — it sets the tone 🙏</p>
          </div>
        )}
        {messages.map(m => {
          const mine = m.sender_id === user.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`} data-testid={`msg-${m.id}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${mine ? "bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] rounded-br-sm" : "glass-dark rounded-bl-sm"}`}>
                {m.audio_url ? (
                  <audio controls src={resolveUrl(m.audio_url)} className="max-w-[200px]" />
                ) : (
                  <p className="text-sm leading-snug whitespace-pre-wrap">{m.text}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {icebreakers.length > 0 && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar" data-testid="icebreakers-row">
          {icebreakers.map((ib, i) => (
            <button key={i} onClick={()=>{ send(ib); setIcebreakers([]); }} className="flex-shrink-0 px-4 py-2.5 rounded-full glass-rose text-sm border border-[#D4AF37]/30 hover:bg-[#D4AF37]/10 max-w-xs" data-testid={`icebreaker-${i}`}>{ib}</button>
          ))}
        </div>
      )}

      <div className="p-4 border-t border-white/5 glass-dark flex items-center gap-2">
        <button onClick={fetchIcebreakers} disabled={loadingAi} className="w-11 h-11 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center hover:bg-[#D4AF37]/25 disabled:opacity-50" data-testid="chat-ai-btn" title="AI icebreakers">
          <Sparkles className="w-4 h-4" />
        </button>
        <button onClick={()=>setShowScripture(!showScripture)} className="w-11 h-11 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center" data-testid="chat-scripture-btn" title="Share scripture">
          <BookOpen className="w-4 h-4 text-[#D4AF37]" />
        </button>
        {recording ? (
          <button onClick={stopRecord} className="w-11 h-11 rounded-full bg-[#8B1E2D] text-white flex items-center justify-center animate-pulse" data-testid="chat-stop-record-btn">
            <Square className="w-4 h-4 fill-current" />
          </button>
        ) : (
          <button onClick={startRecord} className="w-11 h-11 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center" data-testid="chat-record-btn" title="Voice note">
            <Mic className="w-4 h-4" />
          </button>
        )}
        <input
          value={text}
          onChange={(e)=>setText(e.target.value)}
          onKeyDown={(e)=> e.key === "Enter" && send()}
          placeholder={recording ? "Recording…" : "Type a faith-filled message…"}
          disabled={recording}
          className="flex-1 px-4 py-3 rounded-full bg-white/5 border border-white/10 focus:border-[#D4AF37] outline-none text-sm"
          data-testid="chat-input"
        />
        <button onClick={()=>send()} disabled={!text.trim()} className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] flex items-center justify-center disabled:opacity-40" data-testid="chat-send-btn">
          <Send className="w-4 h-4" />
        </button>
      </div>
      {showScripture && (
        <div className="absolute bottom-20 left-4 right-4 max-w-2xl mx-auto glass-dark rounded-2xl p-4 z-30 border border-[#D4AF37]/30" data-testid="scripture-sheet">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs uppercase tracking-[0.3em] text-[#D4AF37]">Share Scripture</div>
            <button onClick={()=>setShowScripture(false)} className="text-white/40"><X className="w-4 h-4"/></button>
          </div>
          <input value={scripRef} onChange={(e)=>setScripRef(e.target.value)} placeholder="e.g. Jeremiah 29:11" className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none mb-2 text-sm" data-testid="scripture-ref-input" />
          <textarea value={scripText} onChange={(e)=>setScripText(e.target.value)} rows={2} placeholder="Paste the verse text…" className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 outline-none resize-none text-sm mb-2" data-testid="scripture-text-input" />
          <button onClick={shareScripture} className="w-full py-2 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] text-sm font-semibold" data-testid="scripture-share-btn">Send verse</button>
        </div>
      )}
    </div>
  );
}
