"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { QrCode as QrCodeIcon } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function QRDisplay({ id }) {
  const [qrSrc, setQrSrc] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);
  const { t } = useLanguage();

// ... (effect stays same)
  useEffect(() => {
    if (id) {
      const url = `${window.location.origin}/trees/${id}`;
      QRCode.toDataURL(url, {
        width: 300,
        margin: 1,
        color: {
          dark: "#438043",
          light: "#00000000",
        },
      }).then(setQrSrc);
    }
  }, [id]);

  return (
    <>
      <div 
        onClick={() => setIsZoomed(true)}
        className="bg-white p-2 rounded-xl border border-forest-100 shadow-sm group cursor-pointer hover:bg-forest-50 transition-all"
      >
        {qrSrc ? (
          <img src={qrSrc} alt="QR Code" className="w-16 h-16 sm:w-20 sm:h-20" />
        ) : (
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center text-forest-600">
             <QrCodeIcon size={24} className="animate-pulse" />
          </div>
        )}
      </div>

      {isZoomed && (
        <div 
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in zoom-in duration-300"
          onClick={() => setIsZoomed(false)}
        >
          <div 
            className="bg-white p-8 rounded-[40px] shadow-2xl text-center space-y-6 max-w-sm w-full border-4 border-forest-500"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-black text-forest-900">{t("plantQrAccess")}</h3>
            <div className="bg-forest-50 p-6 rounded-3xl inline-block">
              {qrSrc && <img src={qrSrc} alt="QR Code" className="w-64 h-64 mix-blend-multiply" />}
            </div>
            <p className="text-sm text-gray-500 font-medium">{t("scanQrDescription")}</p>
            
            <div className="space-y-3">
              <a 
                href={qrSrc} 
                download={`tree-qr-${id}.png`}
                className="w-full py-4 bg-forest-600 text-white rounded-2xl font-bold uppercase tracking-wider shadow-lg shadow-forest-200 flex items-center justify-center gap-2 hover:bg-forest-700 transition-all"
              >
                {t("downloadImage")}
              </a>
              <button 
                onClick={() => setIsZoomed(false)}
                className="w-full py-4 bg-gray-50 text-gray-400 rounded-2xl font-bold uppercase tracking-wider hover:bg-gray-100 transition-all"
              >
                {t("closePreview")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

