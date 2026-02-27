import Link from "next/link";
import { TreeDeciduous, MapPin, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function TreeCard({ tree }) {
  const { t } = useLanguage();
  const latestImage = tree.instants?.[0]?.images?.[0];

  return (
    <Link href={`/trees/${tree._id}`}>
      <div className="bg-white border border-forest-100 rounded-2xl p-4 hover:border-forest-200 transition-all active:scale-[0.98] shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex space-x-4">
            <div className="h-16 w-16 rounded-xl bg-forest-50 flex items-center justify-center text-forest-600 shrink-0 overflow-hidden border border-forest-100">
              {latestImage ? (
                <img src={latestImage} alt={tree.species} className="w-full h-full object-cover" />
              ) : (
                <TreeDeciduous size={32} />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-forest-900 text-lg leading-tight">{tree.species}</h3>
              <div className="flex items-center text-gray-500 text-xs">
                <MapPin size={12} className="mr-1" />
                {tree.locationName || t("locationNotSpecified")}
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-forest-50 flex justify-between items-center text-xs text-gray-400">
          <div className="flex items-center">
            <Calendar size={12} className="mr-1" />
            {t("planted")}: {tree.plantedDate ? new Date(tree.plantedDate).toLocaleDateString() : t("notSpecified")}
          </div>
          <div className="text-forest-600 font-bold uppercase tracking-wider text-[10px]">{t("allRecords")} →</div>
        </div>
      </div>
    </Link>
  );
}
