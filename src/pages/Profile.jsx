import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Sparkles, LogOut, Edit3, Save, Shield, Cross, Church } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import PhotoUploader, { resolveUrl } from "@/components/PhotoUploader";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      const { data } = await api.put("/profile/me", draft);
      setUser(data);
      setEditing(false);
      toast.success("Profile updated");
    } catch { toast.error("Save failed"); }
    finally { setBusy(false); }
  };

  const aiBio = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/ai/bio-suggestion", { keywords: (draft.interests || []).join(", ") });
      setDraft({ ...draft, bio: data.bio });
    } catch { toast.error("AI offline"); }
    finally { setBusy(false); }
  };

  if (!user) return null;
  const view = editing ? draft : user;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-8 pb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-[#D4AF37]">Your profile</div>
          <h1 className="font-serif-x text-5xl">{user.name}</h1>
        </div>
        <div className="flex gap-2">
          {!editing ? (
            <button onClick={()=>{ setDraft(user); setEditing(true); }} className="px-4 py-2 rounded-full glass-dark hover:border-white/30 text-sm inline-flex items-center gap-2" data-testid="profile-edit-btn">
              <Edit3 className="w-4 h-4" /> Edit
            </button>
          ) : (
            <>
              <button onClick={()=>setEditing(false)} className="px-4 py-2 rounded-full glass-dark text-sm" data-testid="profile-cancel-btn">Cancel</button>
              <button onClick={save} disabled={busy} className="px-4 py-2 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B89220] text-[#0F0F10] text-sm font-semibold inline-flex items-center gap-2" data-testid="profile-save-btn">
                <Save className="w-4 h-4" /> Save
              </button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <div className="mb-6">
          <PhotoUploader value={draft.photo_url} onChange={(url)=>setDraft({...draft, photo_url: url})} testid="profile-photo-uploader" label="Replace photo" />
        </div>
      ) : view.photo_url ? (
        <div className="rounded-3xl overflow-hidden aspect-[3/4] mb-6 max-w-md">
          <img src={resolveUrl(view.photo_url)} alt={view.name} className="w-full h-full object-cover" />
        </div>
      ) : null}

      <div className="space-y-5">
        <Section label="Bio">
          {editing ? (
            <>
              <textarea value={draft.bio || ""} onChange={(e)=>setDraft({...draft, bio: e.target.value})} rows={4} className="w-full p-4 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark resize-none" data-testid="profile-bio-input" />
              <button onClick={aiBio} disabled={busy} className="mt-2 text-xs inline-flex items-center gap-1.5 text-[#D4AF37]" data-testid="profile-ai-bio">
                <Sparkles className="w-3.5 h-3.5" /> Rewrite with AI
              </button>
            </>
          ) : <p className="text-white/80 leading-relaxed">{user.bio || "—"}</p>}
        </Section>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Age" value={view.age} editing={editing} onChange={(v)=>setDraft({...draft, age: parseInt(v)||18})} type="number" testid="profile-age" />
          <Field label="City" value={view.city} editing={editing} onChange={(v)=>setDraft({...draft, city: v})} testid="profile-city" />
          <Field label="Denomination" value={view.denomination} editing={editing} onChange={(v)=>setDraft({...draft, denomination: v})} testid="profile-denom" />
          <Field label="Occupation" value={view.occupation} editing={editing} onChange={(v)=>setDraft({...draft, occupation: v})} testid="profile-occupation" />
          <Field label="Church" value={view.church} editing={editing} onChange={(v)=>setDraft({...draft, church: v})} testid="profile-church" />
          <Field label="Goal" value={view.relationship_goal} editing={editing} onChange={(v)=>setDraft({...draft, relationship_goal: v})} testid="profile-goal" />
        </div>

        <Section label="Favorite scripture">
          {editing ? <input value={draft.favorite_scripture || ""} onChange={(e)=>setDraft({...draft, favorite_scripture: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark" data-testid="profile-scripture-input" /> : <p className="font-serif-x text-xl italic">{user.favorite_scripture || "—"}</p>}
        </Section>

        <Section label="Faith statement">
          {editing ? <input value={draft.faith_statement || ""} onChange={(e)=>setDraft({...draft, faith_statement: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-white/10 focus:border-[#D4AF37] outline-none glass-dark" data-testid="profile-faith-input" /> : <p className="text-white/80">{user.faith_statement || "—"}</p>}
        </Section>

        {(view.interests || []).length > 0 && (
          <Section label="Interests">
            <div className="flex flex-wrap gap-2">
              {view.interests.map(i => <span key={i} className="px-3 py-1.5 rounded-full bg-white/5 text-sm">{i}</span>)}
            </div>
          </Section>
        )}

        <div className="pt-4 flex flex-col gap-3">
          <Link to="/app/churches" className="flex items-center gap-3 p-4 rounded-2xl glass-dark hover:border-white/30" data-testid="profile-churches-link">
            <Church className="w-5 h-5 text-[#D4AF37]" /> Church finder
          </Link>
          {user.is_admin && (
            <Link to="/app/admin" className="flex items-center gap-3 p-4 rounded-2xl glass-dark hover:border-[#D4AF37]/40" data-testid="profile-admin-link">
              <Shield className="w-5 h-5 text-[#D4AF37]" /> Admin dashboard
            </Link>
          )}
          <Link to="/app/settings" className="block text-center py-3 rounded-2xl glass-dark hover:border-white/30" data-testid="profile-settings-link">Settings</Link>
          <button onClick={() => { logout(); window.location.href = "/"; }} className="text-white/50 hover:text-white inline-flex items-center justify-center gap-2 py-3" data-testid="profile-logout-btn">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-[0.25em] text-white/40 mb-2">{label}</div>
      {children}
    </div>
  );
}

function Field({ label, value, editing, onChange, type = "text", testid }) {
  return (
    <div className="glass-dark rounded-2xl p-4">
      <div className="text-[10px] uppercase tracking-[0.25em] text-white/40 mb-1">{label}</div>
      {editing ? (
        <input type={type} value={value || ""} onChange={(e)=>onChange(e.target.value)} className="w-full bg-transparent outline-none text-base" data-testid={`${testid}-input`} />
      ) : (
        <div className="text-base">{value || "—"}</div>
      )}
    </div>
  );
}
