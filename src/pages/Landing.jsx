import "./prayer.css"
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Sparkles, Shield, Sunrise, ArrowRight, Users, Star, Quote } from "lucide-react";
import { Wordmark } from "@/components/Logo";

const HERO_BG = "/chapter.webp";

const PROFILES = [
  { name: "Sarah, 24", img: "/image3.jpg" },
  { name: "David, 27", img: "/image4.jpg" },
  { name: "Chloe, 26", img: "/image5.jpg" },
];

const STORIES = [
  { name: "Maya & Jordan", quote: "We both came here looking for a fresh start. A year later, we're engaged and walking through life together — the way we always hoped.", city: "Austin · matched in 2025" },
  { name: "Ava & Daniel", quote: "I almost gave up on finding someone real. XXXTA reminded me that kindness and depth still exist.", city: "Brooklyn · matched in 2025" },
  { name: "Imani & Sam", quote: "We talked for weeks before meeting. By then, we already knew this was something different.", city: "Atlanta · matched in 2024" },
];

const VALUES = [
  { word: "Hope", color: "from-[#D4AF37] to-[#F2D77A]" },
  { word: "Respect", color: "from-[#8B1E2D] to-[#C95B6B]" },
  { word: "Integrity", color: "from-[#5E7AA8] to-[#9CB4D4]" },
  { word: "Kindness", color: "from-[#D4AF37] to-[#B89220]" },
  { word: "Acceptance", color: "from-[#8B1E2D] to-[#5A1018]" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0F0F10] text-white overflow-x-hidden" data-testid="landing-page">
      <nav className="sticky top-0 inset-x-0 z-50 px-6 md:px-12 py-5 flex items-center justify-between glass-dark">
        <Link to="/" data-testid="nav-home"><Wordmark /></Link>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm text-white/70 hover:text-white px-4 py-2" data-testid="nav-signin">Sign in</Link>
          <Link to="/auth?mode=signup" className="text-sm font-medium bg-white text-[#0F0F10] px-5 py-2.5 rounded-full hover:bg-[#F7EAEA] transition" data-testid="nav-getstarted">
            Join free
          </Link>
        </div>
      </nav>

      <section id="prayer" aria-label="The Sinner's Prayer" data-testid="sinners-prayer-section">
        <div className="mercy-scene">
          <blockquote className="font-serif-x" data-testid="prayer-text">
            <strong>Dear Jesus,</strong>
            I repent of my sins and surrender my life. I've turned around. I believe that in my heart and make confession with my mouth, that Jesus is my Savior and Lord. I receive eternal life, in Jesus name, <em>Amen.</em>
          </blockquote>
        </div>
        <div className="text-center px-6 pb-12">
          <div className="mt-14 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-[#D4AF37]/40" />
            <span className="text-xs uppercase tracking-[0.4em] text-[#D4AF37]/80">Welcome home</span>
            <span className="h-px w-12 bg-[#D4AF37]/40" />
          </div>

          <p className="mt-8 text-sm md:text-base text-white/55 max-w-xl mx-auto leading-relaxed">
            If you prayed these words for the first time, your story is just beginning. Every heart is welcome here — wherever you are on the journey.
          </p>
        </div>
      </section>
      <section className="relative min-h-screen flex items-end pb-24 pt-32 px-6 md:px-12 grain">
        <img loading="lazy" fetchPriority="low" src={HERO_BG} alt="" className="absolute inset-0 w-full h-full object-cover object-center opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F10] via-[#0F0F10]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F10] via-[#0F0F10]/40 to-[#0F0F10]/20" />
        <div className="relative z-10 max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.32em] text-[#D4AF37] mb-8" data-testid="hero-eyebrow">
              <Sunrise className="w-3.5 h-3.5" /> A new chapter starts here
            </span>
            <h1 className="font-serif-x text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight mb-8 max-w-4xl">
              Everyone deserves<br/>
              <span className="text-gold-gradient italic">a second chance</span> at love.
            </h1>
            <p className="text-lg md:text-xl text-white/75 max-w-2xl font-light mb-10 leading-relaxed">
              A modern, faith-inspired dating platform for hopeful hearts. Built for people from every background who believe in transformation, kindness, and meaningful connection.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/auth?mode=signup" className="group inline-flex items-center justify-center gap-2 bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] font-semibold px-8 py-4 rounded-full halo-gold transition-transform hover:scale-[1.02]" data-testid="hero-cta-primary">
                Start your new chapter <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/auth" className="inline-flex items-center justify-center gap-2 border border-white/20 text-white px-8 py-4 rounded-full backdrop-blur hover:bg-white/5 transition" data-testid="hero-cta-secondary">
                I already have an account
              </Link>
            </div>
            <p className="text-xs text-white/40 mt-6">Open to everyone · All backgrounds welcome · Free to join</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 1 }} className="hidden lg:block absolute right-12 bottom-24 z-10">
          <div className="relative w-72 h-96 rounded-3xl overflow-hidden glow-crimson animate-floaty">
            <img loading="lazy" fetchPriority="low" src={PROFILES[0].img} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-2">Nashville · new beginning</div>
              <div className="font-serif-x text-3xl">{PROFILES[0].name}</div>
              <div className="text-sm text-white/70 mt-1 italic">"Looking for something real this time."</div>
            </div>
          </div>
        </motion.div>
      </section>


      {/* Mission */}
      <section className="relative py-32 px-6 md:px-12 bg-gradient-to-b from-[#0F0F10] to-[#15101A] grain">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-rose text-[#D4AF37] text-xs uppercase tracking-[0.3em] mb-10" data-testid="mission-eyebrow">
            <Heart className="w-3 h-3" /> Our Mission
          </div>
          <p className="font-serif-x text-3xl md:text-5xl leading-[1.2] italic text-white/95 mb-8" data-testid="mission-statement">
            We believe transformation is possible, healing is real, and love finds those who are ready for it again.
          </p>
          <p className="text-base md:text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            XXXTA is a relationship platform built around hope, respect, and meaningful human connection — for people of every background, faith, and story.
          </p>
        </div>
      </section>


      {/* Why Join */}
      <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="mb-20 max-w-2xl">
          <div className="text-xs uppercase tracking-[0.32em] text-[#D4AF37] mb-4">Why XXXTA</div>
          <h2 className="font-serif-x text-4xl md:text-6xl tracking-tight">A safe place for hopeful hearts.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: "Safe & respectful", desc: "Verified profiles and a community that values kindness above all. We protect what matters." },
            { icon: Heart, title: "Genuine connection", desc: "Built for people who want depth — not games. Meaningful conversations, intentional matches." },
            { icon: Sparkles, title: "AI that helps you open up", desc: "Thoughtful conversation starters and bio assistance so you can show up as your truest self." },
            { icon: Sunrise, title: "Second chances welcome", desc: "Divorced, healing, starting over, never been in love — wherever you are, you belong here." },
            { icon: Users, title: "All backgrounds welcome", desc: "Inspired by faith, open to all. Every story, every culture, every journey is honored." },
            { icon: Star, title: "Built for real outcomes", desc: "From first message to forever — designed for relationships that last, not swipes that don't." },
          ].map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="glass-dark rounded-3xl p-8 hover:border-[#D4AF37]/30 transition" data-testid={`feature-card-${i}`}>
              <f.icon className="w-7 h-7 text-[#D4AF37] mb-6" strokeWidth={1.4} />
              <h3 className="font-serif-x text-2xl mb-3">{f.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Profile gallery marquee */}
      <section className="py-24 overflow-hidden">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-[0.32em] text-[#D4AF37] mb-3">Meet the community</div>
          <h2 className="font-serif-x text-4xl md:text-5xl">Real people. Real intentions.</h2>
        </div>
        <div className="flex gap-6 animate-marquee">
          {[...PROFILES, ...PROFILES, ...PROFILES, ...PROFILES].map((p, i) => (
            <div key={i} className="relative flex-shrink-0 w-56 h-72 rounded-2xl overflow-hidden">
              <img loading="lazy" fetchPriority="low" src={p.img} alt={p.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent" />
              <div className="absolute bottom-4 left-4 font-serif-x text-xl">{p.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-32 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="mb-16 text-center">
          <div className="text-xs uppercase tracking-[0.32em] text-[#D4AF37] mb-3">Stories of transformation</div>
          <h2 className="font-serif-x text-4xl md:text-6xl">Love really does find a way.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {STORIES.map((s, i) => (
            <div key={i} className="glass-dark rounded-3xl p-8" data-testid={`story-${i}`}>
              <Quote className="w-6 h-6 text-[#D4AF37] mb-5" />
              <p className="font-serif-x text-lg italic leading-snug mb-5">"{s.quote}"</p>
              <div className="text-sm font-medium">{s.name}</div>
              <div className="text-xs text-white/40 mt-1">{s.city}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="py-24 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-[0.32em] text-[#D4AF37] mb-3">What we stand for</div>
          <h2 className="font-serif-x text-4xl md:text-5xl">Community values.</h2>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5">
          {VALUES.map((v, i) => (
            <span key={i} className={`font-serif-x text-3xl md:text-5xl italic px-5 py-2 bg-gradient-to-br ${v.color} bg-clip-text text-transparent`}>{v.word}</span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 md:px-12">
        <div className="max-w-4xl mx-auto relative rounded-[2rem] overflow-hidden p-12 md:p-20 text-center grain" style={{ background: "linear-gradient(135deg, #8B1E2D 0%, #5A1018 100%)" }}>
          <Sunrise className="w-10 h-10 text-[#D4AF37] mx-auto mb-6" />
          <h2 className="font-serif-x text-4xl md:text-6xl mb-6">Your next chapter<br/>begins today.</h2>
          <p className="text-white/80 max-w-xl mx-auto mb-10">Join a community that believes in healing, growth, and finding your person — wherever you're starting from.</p>
          <Link to="/auth?mode=signup" className="inline-flex items-center gap-2 bg-white text-[#0F0F10] px-10 py-4 rounded-full font-semibold hover:scale-[1.02] transition" data-testid="cta-bottom">
            Create your free account <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <Wordmark />
          <div className="text-xs text-white/40 text-center md:text-right">
            <div>© 2026 XXXTA. Hope. Connection. New beginnings.</div>
            <div className="mt-1">A faith-inspired, universally welcoming relationship platform.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
