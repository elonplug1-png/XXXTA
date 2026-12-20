import { useState } from "react";
import { api } from "@/lib/api";
import { Upload, Check, Loader } from "lucide-react";
import { toast } from "sonner";

const BACKEND = process.env.REACT_APP_BACKEND_URL;
export const resolveUrl = (u) => {
  if (!u) return "";
  if (u.startsWith("http")) return u;
  return `${BACKEND}${u}`;
};

export default function PhotoUploader({ value, onChange, accept = "image/jpeg,image/png,image/webp", label = "Upload photo", testid = "photo-uploader" }) {
  const [busy, setBusy] = useState(false);
  const id = `${testid}-input`;

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" }});
      onChange(data.url);
      toast.success("Uploaded");
    } catch (err) {
      toast.error("Upload failed");
    } finally { setBusy(false); }
  };

  return (
    <label htmlFor={id} className="cursor-pointer block">
      <input id={id} type="file" accept={accept} className="hidden" onChange={upload} data-testid={testid} />
      {value ? (
        <div className="relative rounded-3xl overflow-hidden aspect-[3/4] max-w-xs group">
          <img src={resolveUrl(value)} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
            <span className="text-sm font-medium">{busy ? "Uploading…" : "Tap to replace"}</span>
          </div>
          <div className="absolute top-3 right-3 bg-[#D4AF37] text-[#0F0F10] rounded-full p-1.5"><Check className="w-3.5 h-3.5" strokeWidth={3}/></div>
        </div>
      ) : (
        <div className="rounded-3xl border-2 border-dashed border-white/15 hover:border-[#D4AF37] aspect-[3/4] max-w-xs flex flex-col items-center justify-center text-white/50 hover:text-white transition">
          {busy ? <Loader className="w-8 h-8 animate-spin" /> : <Upload className="w-8 h-8 mb-3" strokeWidth={1.4} />}
          <span className="text-sm">{busy ? "Uploading…" : label}</span>
          <span className="text-xs text-white/30 mt-1">JPG, PNG, WEBP · max 15MB</span>
        </div>
      )}
    </label>
  );
}
