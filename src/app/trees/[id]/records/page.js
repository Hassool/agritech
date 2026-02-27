"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import InstantCard from "@/components/InstantCard";
import { ChevronDown, Loader2, ArrowLeft, History } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/lib/LanguageContext";

export default function RecordsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tree, setTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  
  // Filter & Sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeHealth, setActiveHealth] = useState("All");
  const [sortType, setSortType] = useState("newest"); // newest, oldest

  useEffect(() => {
    if (id) {
      fetchTree();
    }
  }, [id]);

  const fetchTree = async () => {
    try {
      const res = await fetch(`/api/trees/${id}`);
      if (!res.ok) throw new Error("Failed to fetch tree");
      const data = await res.json();
      setTree(data);
    } catch (error) {
      console.error("Error fetching tree:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <Loader2 className="animate-spin text-forest-400" size={32} />
    </div>
  );

  if (!tree) return (
    <div className="mt-20 text-center text-gray-400">{t("treeNotFound")}</div>
  );

  // Growth records processing
  let processedRecords = [...(tree.instants || [])];

  // 1. Filtering
  processedRecords = processedRecords.filter(record => {
    const matchesHealth = activeHealth === "All" || record.healthStatus === activeHealth;
    const matchesSearch = !searchQuery || 
      record.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.leafCondition?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesHealth && matchesSearch;
  });

  // 2. Sorting
  processedRecords.sort((a, b) => {
    if (sortType === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortType === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    return 0;
  });

  const healthOptions = ["All", "Excellent", "Good", "Fair", "Poor", "Critical"];
  const healthTranslations = {
    All: t("all"),
    Excellent: t("excellent"),
    Good: t("good"),
    Fair: t("fair"),
    Poor: t("poor"),
    Critical: t("critical")
  };

  const sortOptions = [
    { label: t("newest"), value: "newest" },
    { label: t("oldest"), value: "oldest" }
  ];

  return (
    <div className="space-y-6 mt-16 animate-in fade-in duration-500 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <Link 
            href={`/trees/${id}`}
            className="p-2 bg-white border border-forest-100 rounded-xl text-forest-600 hover:bg-forest-50 transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="space-y-0.5">
            <h1 className="text-2xl font-black text-forest-900 leading-tight">{tree.species}</h1>
            <p className="text-xs font-bold text-forest-600 uppercase tracking-widest">{t("growthTimeline")}</p>
          </div>
        </div>
        <div className="h-10 w-10 bg-forest-50 rounded-2xl flex items-center justify-center text-forest-600 border border-forest-100">
           <History size={20} />
        </div>
      </div>

      {/* Filters & Sort */}
      <div className="space-y-4 px-1">
        <div className="relative">
          <input
            type="text"
            placeholder={t("searchRecordsPlaceholder")}
            className="w-full pl-4 pr-4 py-3 bg-white border border-forest-100 rounded-2xl outline-none focus:border-forest-400 transition-all shadow-sm text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("healthStatus")}</p>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
            {healthOptions.map(option => (
              <button
                key={option}
                onClick={() => setActiveHealth(option)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap border ${
                  activeHealth === option 
                  ? "bg-forest-600 text-white border-forest-600 shadow-sm" 
                  : "bg-white text-gray-400 border-forest-100 hover:bg-forest-50"
                }`}
              >
                {healthTranslations[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("sortBy")}</p>
          <div className="flex gap-2">
            {sortOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setSortType(option.value)}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
                  sortType === option.value 
                  ? "bg-forest-50 text-forest-700 border-forest-200 shadow-sm" 
                  : "bg-white text-gray-400 border-forest-50 hover:bg-forest-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-forest-100 rounded-3xl p-5 shadow-sm space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">{t("records")}</p>
            <p className="text-2xl font-black text-forest-900 text-center">{processedRecords.length}</p>
        </div>
        <div className="bg-white border border-forest-100 rounded-3xl p-5 shadow-sm space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">{t("latestHeight")}</p>
            <p className="text-2xl font-black text-forest-900 text-center">{processedRecords[0]?.height || "N/A"}<span className="text-xs ml-1 font-bold text-gray-400">cm</span></p>
        </div>
      </div>

      {/* Timeline */}
      <section className="space-y-4">
        <div className="space-y-4">
          {processedRecords.length > 0 ? (
            processedRecords.map((instant) => (
              <InstantCard key={instant._id} instant={instant} />
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-3xl border border-forest-100 border-dashed space-y-2">
              <p className="text-gray-500 font-medium">{t("noRecordsMatch")}</p>
              <button 
                onClick={() => {setSearchQuery(""); setActiveHealth("All"); setSortType("newest");}}
                className="text-xs font-bold text-forest-600 uppercase tracking-widest"
              >
                {t("resetAll")}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom info */}
      <div className="text-center py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
        {processedRecords.length > 0 ? t("endOfResults") : ""}
      </div>
    </div>
  );
}
