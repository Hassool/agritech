"use client";

import { useState, useEffect } from "react";
import TreeCard from "@/components/TreeCard";
import { History as HistoryIcon, Clock, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/lib/LanguageContext";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

// ... (fetch history stays same)
  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/history");
        const data = await res.json();
        setHistory(data);
      } catch (error) {
        console.error("History fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <Loader2 className="animate-spin text-forest-500" size={32} />
    </div>
  );

  return (
    <div className="space-y-8 mt-16 animate-in fade-in duration-500 pb-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-forest-900">{t("yourHistory")}</h1>
        <p className="text-sm text-gray-600">{t("historySubtitle")}</p>
      </div>

      <div className="space-y-6">
        {history.length > 0 ? (
          history.map((visit) => (
            <div key={visit._id} className="relative">
              <div className="absolute -left-2 top-0 bottom-0 w-0.5 bg-forest-100 flex flex-col items-center">
                 <div className="h-4 w-4 rounded-full bg-white border-2 border-forest-500 -mt-1 shadow-sm" />
              </div>
              <div className="ml-4 space-y-2">
                <div className="flex items-center text-[10px] font-bold text-forest-600 uppercase tracking-widest gap-2">
                   <Clock size={12} />
                   {new Date(visit.createdAt).toLocaleDateString()} {new Date(visit.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <TreeCard tree={visit.tree} />
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-gray-50/50 rounded-[2.5rem] border border-forest-100 border-dashed space-y-4">
            <div className="mx-auto h-16 w-16 rounded-3xl bg-forest-50 flex items-center justify-center text-forest-700">
               <HistoryIcon size={32} />
            </div>
            <div className="space-y-1">
              <p className="text-forest-900 font-bold">{t("noHistory")}</p>
              <p className="text-xs text-gray-500 max-w-[200px] mx-auto leading-relaxed">{t("historyDescription")}</p>
            </div>
            <Link href="/trees" className="inline-flex items-center gap-2 text-forest-600 text-sm font-bold group">
              {t("startBrowsing")} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}
      </div>

    </div>
  );
}
