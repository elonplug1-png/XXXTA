import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, X, Download } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function FaithStreak() {
  const { user } = useAuth();
  const [streak, setStreak] = useState(user?.streak || 0);
  useEffect(() => {
    api.post("/streak/ping").then(r => setStreak(r.data.streak)).catch(()=>{});
  }, []);
  if (!streak) return null;
  const milestones = [3, 7, 30, 100];
  const next = milestones.find(m => m > streak) || streak;
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-rose border border-[#D4AF37]/30" data-testid="faith-streak">
      <Flame className="w-3.5 h-3.5 text-[#D4AF37]" />
      <span className="text-xs font-semibold text-[#D4AF37]">{streak}-day streak</span>
      <span className="text-[10px] text-white/40">/ next: {next}d</span>
    </div>
  );
}

export function InstallPWAPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("xxxta_install_dismissed")) return;
    const handler = (e) => { e.preventDefault(); setDeferred(e); setShow(true); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    setShow(false);
    localStorage.setItem("xxxta_install_dismissed", "1");
  };
  const dismiss = () => { setShow(false); localStorage.setItem("xxxta_install_dismissed", "1"); };
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-80 z-[60] glass-dark rounded-2xl p-4 border border-[#D4AF37]/30 halo-gold" data-testid="pwa-install-prompt">
          <button onClick={dismiss} className="absolute top-2 right-2 text-white/40"><X className="w-4 h-4" /></button>
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B89220] flex items-center justify-center"><Download className="w-5 h-5 text-[#0F0F10]" /></div>
            <div>
              <div className="font-semibold text-sm">Install XXXTA</div>
              <div className="text-xs text-white/55">Add to home screen for native-app feel.</div>
            </div>
          </div>
          <button onClick={install} className="w-full py-2.5 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] text-sm font-semibold" data-testid="pwa-install-btn">Install</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
