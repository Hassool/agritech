"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { User, Mail, Shield, Camera, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import ImageUpload from "@/components/ImageUpload";

export default function AccountPage() {
  const { data: session, update } = useSession();
  const [formData, setFormData] = useState({
    name: "",
    image: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: '' }

  useEffect(() => {
    if (session?.user) {
      setFormData({
        name: session.user.name || "",
        image: session.user.image || ""
      });
      setLoading(false);
    }
  }, [session]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        const updatedUser = await res.json();
        // Update local session
        await update({
          ...session,
          user: {
            ...session.user,
            name: updatedUser.name,
            image: updatedUser.image
          }
        });
        setStatus({ type: "success", message: "Profile updated successfully!" });
      } else {
        const error = await res.json();
        throw new Error(error.message || "Update failed");
      }
    } catch (error) {
      console.error("Update error:", error);
      setStatus({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <Loader2 className="animate-spin text-forest-500" size={32} />
    </div>
  );

  return (
    <div className="max-w-xl mx-auto space-y-8 mt-16 animate-in fade-in duration-500 pb-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-forest-900">Your Account</h1>
        <p className="text-sm text-gray-600">Personalize your botanical profile</p>
      </div>

      <div className="bg-white border border-forest-100 rounded-[2.5rem] p-8 shadow-xl shadow-forest-50/50 space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <div className="h-32 w-32 rounded-full bg-forest-50 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center text-forest-600 font-bold text-4xl">
              {formData.image ? (
                <img src={formData.image} alt={formData.name} className="w-full h-full object-cover" />
              ) : (
                formData.name[0]
              )}
            </div>
            <div className="absolute bottom-0 right-0 p-2 bg-forest-600 text-white rounded-full shadow-md">
              <Camera size={18} />
            </div>
          </div>
          
          <div className="w-full">
            <ImageUpload 
              onUpload={(url) => setFormData({ ...formData, image: url })}
              label="Change Profile Picture"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                <User size={12} /> Full Name
              </label>
              <input
                required
                className="w-full px-5 py-4 bg-gray-50 border border-forest-100 rounded-2xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm font-medium"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-1 opacity-60">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                <Mail size={12} /> Email Address
              </label>
              <div className="w-full px-5 py-4 bg-gray-100 border border-gray-200 rounded-2xl text-sm font-medium text-gray-500 cursor-not-allowed">
                {session?.user?.email}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                <Shield size={12} /> Role
              </label>
              <div className="inline-flex px-3 py-1 bg-forest-50 text-forest-700 border border-forest-100 rounded-lg text-[10px] font-black uppercase tracking-tighter">
                {session?.user?.role}
              </div>
            </div>
          </div>

          {status && (
            <div className={`p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
              status.type === "success" ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"
            }`}>
              {status.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <p className="text-xs font-bold leading-tight">{status.message}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-forest-600 hover:bg-forest-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-forest-100 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 className="animate-spin" size={20} /> : "Save Changes"}
          </button>
        </form>
      </div>

      <div className="px-4 text-center">
        <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
          Your botanical contributions across the platform will be updated with your new details automatically.
        </p>
      </div>
    </div>
  );
}
