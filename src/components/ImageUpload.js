"use client";

import { useState } from "react";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";

export default function ImageUpload({ onUpload, images = [] }) {
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        onUpload([...images, data.url]);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onUpload(newImages);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        {images.map((img, idx) => (
          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-forest-800">
            <img src={img} alt="Upload" className="h-full w-full object-cover" />
            <button
              onClick={() => removeImage(idx)}
              className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full hover:bg-black transition-all"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        {images.length < 4 && (
          <label className="aspect-square rounded-xl border border-forest-800 border-dashed flex flex-col items-center justify-center bg-forest-900/20 hover:bg-forest-900/40 transition-all cursor-pointer">
            {loading ? (
              <Loader2 size={20} className="text-forest-400 animate-spin" />
            ) : (
              <>
                <Upload size={20} className="text-forest-400 mb-1" />
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Add</span>
              </>
            )}
            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={loading} />
          </label>
        )}
      </div>
      {images.length === 0 && !loading && (
        <div className="flex items-center gap-2 text-xs text-gray-500 justify-center py-2">
          <ImageIcon size={14} />
          Max 4 high-quality growth photos
        </div>
      )}
    </div>
  );
}
