"use client";

import { useState, useEffect } from "react";
import { Leaf, Search, Scan, History, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import TreeCard from "@/components/TreeCard";
import { useLanguage } from "@/lib/LanguageContext";

export default function Home() {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchTrees = async () => {
      try {
        const res = await fetch("/api/trees");
        if (!res.ok) throw new Error("Failed to fetch trees");
        const data = await res.json();
        setTrees(data.slice(0, 3));
      } catch (error) {
        console.error("Home page fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrees();
  }, []);

  return (
    <div className="space-y-10 mt-16 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <section className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 bg-forest-50 border border-forest-100 px-4 py-2 rounded-full text-forest-700 text-xs font-bold uppercase tracking-widest animate-in fade-in zoom-in duration-1000">
          <Leaf size={14} /> {t("researchSuite")}
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-forest-900 sm:text-5xl lg:text-6xl">
          Precision <span className="text-forest-600">{t("precisionMonitoring")}</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed px-4">
          {t("homeSubtitle")}
        </p>
      </section>

      {/* Stats / Quick Links */}
      <div className="grid grid-cols-1 gap-4">
        <Link href="/scan" className="bg-white border border-forest-100 p-6 rounded-2xl shadow-sm hover:border-forest-300 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-forest-50 flex items-center justify-center text-forest-600">
              <Scan size={20} />
            </div>
            <h2 className="text-xl font-bold text-forest-900">{t("quickScan")}</h2>
          </div>
          <p className="text-gray-600 text-sm mb-4">{t("quickScanDesc")}</p>
          <div className="w-full bg-forest-600 group-hover:bg-forest-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md text-center">
            {t("openScanner")}
          </div>
        </Link>

        {/* Home Page Trees Display */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">{t("recentInventory")}</h3>
            <Link href="/trees" className="text-forest-600 text-xs font-bold flex items-center gap-1 hover:underline">
              {t("viewAll")} <ArrowRight size={12} />
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-forest-500" size={24} />
              </div>
            ) : trees.length > 0 ? (
              trees.map(tree => (
                <TreeCard key={tree._id} tree={tree} />
              ))
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-2xl border border-forest-50">
                <p className="text-sm text-gray-500">{t("noPlantsRegistered")}</p>
              </div>
            )}
          </div>
        </div>

        <Link href="/history" className="bg-white border border-forest-100 p-6 rounded-2xl shadow-sm hover:border-forest-300 transition-all group mt-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600">
              <History size={20} />
            </div>
            <h2 className="text-xl font-bold text-forest-900">{t("myActivity")}</h2>
          </div>
          <p className="text-gray-600 text-sm mb-4">{t("historyDesc")}</p>
          <div className="w-full bg-gray-50 group-hover:bg-gray-100 text-forest-600 font-bold py-3 px-6 rounded-xl border border-forest-100 transition-all text-center">
            {t("viewHistory")}
          </div>
        </Link>
      </div>
    </div>
  );
}

