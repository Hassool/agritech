"use client";

import { useState, useEffect } from "react";
import TreeCard from "@/components/TreeCard";
import { Search, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function TreesPage() {
  const [trees, setTrees] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

// ... (fetch trees stays same)
  useEffect(() => {
    fetchTrees();
  }, []);

  const fetchTrees = async (q = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/trees?query=${q}`);
      if (!res.ok) throw new Error("Failed to fetch trees");
      const data = await res.json();
      setTrees(data);
    } catch (error) {
      console.error("Error fetching trees:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrees(query);
  };

  return (
    <div className="space-y-6 mt-16 animate-in fade-in duration-500">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-forest-900">{t("browseTrees")}</h1>
        <p className="text-sm text-gray-500">{t("inventorySubtitle")}</p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          placeholder={t("searchInventoryPlaceholder")}
          className="w-full bg-white border border-forest-100 rounded-2xl py-4 pl-12 pr-4 text-forest-900 placeholder-gray-400 focus:ring-2 focus:ring-forest-500 outline-none transition-all shadow-sm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-forest-600" size={32} />
        </div>
      ) : trees.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {trees.map((tree) => (
            <TreeCard key={tree._id} tree={tree} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 space-y-2 bg-gray-50 rounded-3xl border border-forest-100 border-dashed">
          <p className="text-gray-500">{t("noTreesFound")}</p>
          <button onClick={() => { setQuery(""); fetchTrees(""); }} className="text-forest-600 text-sm font-bold uppercase tracking-wider">
            {t("clearFilters")}
          </button>
        </div>
      )}

    </div>
  );
}
