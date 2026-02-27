"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Camera, RefreshCw, Loader2, XCircle } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

// Dynamically import Scanner to prevent SSR issues
const Scanner = dynamic(() => import("@yudiel/react-qr-scanner").then((mod) => mod.Scanner), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center bg-forest-900/10">
      <Loader2 className="animate-spin text-forest-600" size={32} />
    </div>
  )
});


export default function ScanPage() {
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(true);
  const [envError, setEnvError] = useState(null);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    // Check if we are in a secure context (localhost or HTTPS)
    const isSecure = window.isSecureContext;
    const hasMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    if (!hasMedia) {
      setEnvError(t("envErrorDescription"));
    } else if (!isSecure && window.location.hostname !== "localhost") {
      setEnvError(t("secureContextRequired"));
    }
  }, [t]);

  const handleScan = (result, error) => {

    if (!!result) {
      setScanning(false);
      const url = result?.text;
      console.log("Scanned URL:", url);
      
      if (url && url.includes("/trees/")) {
        const id = url.split("/trees/")[1];
        router.push(`/trees/${id}`);
      } else {
        setError(t("invalidQr") + (url || "empty"));
        setScanning(true);
      }
    }

    if (error) {
      // NORMAL case: scanning is active but no code is in view
      if (error?.name === "N" || error?.name === "NotFoundException") return;
      
      console.error("Scanner Error:", error);
      
      if (error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError") {
        setError(t("cameraPermissionDenied"));
      } else if (error?.name === "NotFoundError" || error?.name === "DevicesNotFoundError") {
        setError(t("noCameraFound"));
      } else if (error?.name === "NotReadableError" || error?.name === "TrackStartError") {
        setError(t("cameraInUse"));
      }
    }
  };


  return (
    <div className="space-y-8 mt-16 animate-in fade-in duration-500 pb-12">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-forest-900">{t("scanTitle")}</h1>
        <p className="text-sm text-gray-500 px-4">{t("scanSubtitle")}</p>
      </div>

      <div className="relative max-w-sm mx-auto aspect-square rounded-[2rem] overflow-hidden bg-black border-4 border-white shadow-xl">
        {envError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-50 p-8 text-center space-y-4">
             <XCircle className="text-red-500" size={48} />
             <p className="text-sm font-bold text-red-900 leading-tight">{envError}</p>
             <button 
               onClick={() => window.location.reload()}
               className="px-6 py-2 bg-red-600 text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-lg"
             >
               {t("retry")}
             </button>
          </div>
        ) : scanning ? (
          <Scanner
            onScan={(result) => {
              if (result && result.length > 0) {
                handleScan({ text: result[0].rawValue });
              }
            }}
            onError={(error) => {
              if (error) handleScan(null, error);
            }}
            constraints={{ facingMode: "environment" }}
            styles={{
              container: { width: "100%", height: "100%" },
              video: { width: "100%", height: "100%", objectFit: "cover" }
            }}
            components={{
              audio: false,
              finder: false,
            }}
          />
        ) : (

          <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
             <Loader2 className="animate-spin text-forest-600" size={48} />
          </div>
        )}

        {/* Scanner UI Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-64 border-2 border-forest-400/30 rounded-3xl relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-forest-500 rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-forest-500 rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-forest-500 rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-forest-500 rounded-br-xl" />
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-forest-500/50 animate-scan" />
          </div>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 max-w-sm mx-auto animate-in slide-in-from-top-2 shadow-sm">
          <XCircle className="text-red-500 shrink-0" size={20} />
          <p className="text-xs text-red-600 font-medium flex-1">{error}</p>
          <button onClick={() => setError(null)} className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{t("dismiss")}</button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
           <div className="flex items-center gap-2 text-forest-600">
             <Camera size={20} />
             <span className="text-sm font-bold uppercase tracking-wider">{t("positionTag")}</span>
           </div>
           <button 
             onClick={() => window.location.reload()}
             className="p-3 bg-gray-50 border border-forest-100 rounded-full text-forest-600 hover:text-forest-700 hover:bg-forest-50 transition-all active:rotate-180 duration-500 shadow-sm"
           >
             <RefreshCw size={24} />
           </button>
        </div>
      )}


      <style jsx global>{`
        @keyframes scan {
          from { top: 10%; }
          to { top: 90%; }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
