import { Activity, Leaf } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

const getHealthColor = (status) => {
  switch (status) {
    case "Excellent": return "text-green-400 bg-green-400/10 border-green-400/30";
    case "Good": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/30";
    case "Fair": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
    case "Poor": return "text-orange-400 bg-orange-400/10 border-orange-400/30";
    case "Critical": return "text-red-400 bg-red-400/10 border-red-400/30";
    default: return "text-gray-400 bg-gray-400/10 border-gray-400/30";
  }
};

export default function InstantCard({ instant }) {
  const { t } = useLanguage();
  const healthStyle = getHealthColor(instant.healthStatus);

  const healthTranslations = {
    Excellent: t("excellent"),
    Good: t("good"),
    Fair: t("fair"),
    Poor: t("poor"),
    Critical: t("critical")
  };

  return (
    <div className="bg-white border border-forest-100 rounded-3xl p-5 space-y-4 shadow-sm">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest leading-none">
            {new Date(instant.createdAt).toLocaleDateString(undefined, {
              weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
            })}
          </p>
          <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold border inline-block ${healthStyle}`}>
            {healthTranslations[instant.healthStatus] || instant.healthStatus}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
           <div className="flex items-center text-xs text-gray-500">
             <Activity size={12} className="mr-1" /> {t("height")}
           </div>
           <p className="text-xl font-black text-forest-900">{instant.height}<span className="text-xs ml-1 text-gray-400">cm</span></p>
        </div>
        <div className="space-y-1">
           <div className="flex items-center text-xs text-gray-500">
             <Leaf size={12} className="mr-1" /> {t("width")}
           </div>
           <p className="text-xl font-black text-forest-900">{instant.width}<span className="text-xs ml-1 text-gray-400">cm</span></p>
        </div>
      </div>

      {instant.notes && (
        <p className="text-sm text-gray-600 line-clamp-2 italic border-l-2 border-forest-100 pl-3">
          "{instant.notes}"
        </p>
      )}

      {instant.images?.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {instant.images.map((img, idx) => (
            <div key={idx} className="h-24 w-24 rounded-2xl overflow-hidden shrink-0 border border-forest-50">
              <img src={img} alt="Tree" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>

  );
}
