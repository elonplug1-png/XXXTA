import Welcome from '@/components/Welcome'
import {localOnly} from '@/lib/supabase'
import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Wordmark } from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { ArrowLeft, Mail, Lock, User as UserIcon } from "lucide-react";

export default function AuthPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [welcome, setWelcome] = useState(null)
  const [busy, setBusy] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (busy || welcome) return
    if (mode === "signup" && name.trim().length < 2) return toast.error("Please enter your first name.")
    setBusy(true);
    try {
      let user;
      if (mode === "signup") user = await signup(email, password, name);
      else user = await login(email, password);
      if (mode === "signup") {
        setPassword("")
        setWelcome(user ? "created" : "confirm")
        return
      }
      toast.success("Welcome back")
      navigate(user.onboarded ? "/app/discover" : "/onboarding");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0F0F10] text-white">
      {welcome && <Welcome name={name.trim()} confirmEmail={welcome === "confirm"}
        onContinue={() => {
          setWelcome(null)
          if (welcome === "confirm") setMode("login")
          else navigate("/onboarding", {replace:true})
        }} />}
      {mode === "signup" && <link rel="preload" as="image" href="/welcome.webp" fetchPriority="low" />}
      {/* Side image */}
      <div className="hidden md:block md:w-1/2 relative grain overflow-hidden">
        <picture><source media="(min-width:768px)" srcSet="/signin.webp" /><img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" className="absolute inset-0 w-full h-full object-cover" alt="" /></picture>
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F0F10]/70 to-[#8B1E2D]/40" />
        <div className="absolute bottom-12 left-12 right-12">
          <p className="font-serif-x text-3xl italic text-white/95 leading-snug">"The best chapter of your life can begin on any ordinary day."</p>
          <p className="text-xs uppercase tracking-[0.3em] text-[#D4AF37] mt-4">— A new beginning</p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 flex flex-col">
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-white/60 hover:text-white text-sm" data-testid="auth-back-home">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <Wordmark />
        </div>
        <div className="flex-1 flex items-center justify-center px-6 pb-12">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
            <h1 className="font-serif-x text-4xl md:text-5xl mb-3" data-testid="auth-title">
              {mode === "signup" ? "Start your new chapter." : "Welcome back."}
            </h1>
            <p className="text-white/55 mb-10 text-sm">
              {mode === "signup" ? "Create your free account in 30 seconds." : "Pick up where you left off."}
            </p>
            <form onSubmit={submit} className="space-y-4">
              {localOnly && <p className="text-sm text-white/70">Local preview · Accounts stay in this browser. Use test details and a unique password.</p>}
              {mode === "signup" && (
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input data-testid="auth-name-input" required minLength={2} value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your first name" className="w-full pl-11 pr-4 py-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none transition glass-dark text-white placeholder:text-white/30" />
                </div>
              )}
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input data-testid="auth-email-input" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email address" className="w-full pl-11 pr-4 py-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none transition glass-dark text-white placeholder:text-white/30" />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input data-testid="auth-password-input" type="password" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Password (min 6 characters)" className="w-full pl-11 pr-4 py-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none transition glass-dark text-white placeholder:text-white/30" />
              </div>
              <button data-testid="auth-submit-btn" disabled={busy} type="submit" className="w-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold py-4 rounded-2xl halo-gold transition-transform hover:scale-[1.01] disabled:opacity-60">
                {busy ? "Please wait…" : (mode === "signup" ? "Create account" : "Sign in")}
              </button>
            </form>
            <button onClick={()=>setMode(mode==="signup"?"login":"signup")} className="mt-8 text-sm text-white/60 hover:text-white w-full text-center" data-testid="auth-toggle-mode">
              {mode === "signup" ? "Already a believer here? Sign in" : "New to XXXTA? Create account"}
            </button>
            <p className="mt-10 text-xs text-white/30 text-center leading-relaxed">By continuing you agree to honor our Christian conduct guidelines and treat every member as a brother or sister in Christ.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}


