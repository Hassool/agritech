"use client";

import { useState, useEffect } from "react";
import { Loader2, ArrowLeft, Eye, Calendar, MapPin, User, History } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/lib/LanguageContext";

export default function AdminVisitsPage() {
  const { data: session } = useSession();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  const isAdmin = session?.user?.role === "admin";

  useEffect(() => {
    if (isAdmin) {
      fetchVisits();
    }
  }, [isAdmin]);

  const fetchVisits = async () => {
    try {
      const res = await fetch("/api/admin/visits");
      if (!res.ok) throw new Error("Failed to fetch visits");
      const data = await res.json();
      setVisits(data);
    } catch (error) {
      console.error("Error fetching admin visits:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return <div className="mt-20 text-center text-red-500 font-bold">{t("unauthorizedAccess")}</div>;
  }

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <Loader2 className="animate-spin text-forest-400" size={32} />
    </div>
  );

  return (
    <div className="space-y-6 mt-16 animate-in fade-in duration-500 pb-12 max-w-4xl mx-auto px-4">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard"
            className="p-2 bg-white border border-forest-100 rounded-xl text-forest-600 hover:bg-forest-50 transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="space-y-0.5">
            <h1 className="text-2xl font-black text-forest-900 leading-tight">{t("visitAnalytics")}</h1>
            <p className="text-xs font-bold text-forest-600 uppercase tracking-widest">{t("globalPlantTraffic")}</p>
          </div>
        </div>
        <div className="h-10 w-10 bg-forest-50 rounded-2xl flex items-center justify-center text-forest-600 border border-forest-100">
           <Eye size={20} />
        </div>
      </div>

      {/* Summary Chips */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-forest-100 rounded-3xl p-5 shadow-sm space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t("recentVisits")}</p>
            <p className="text-2xl font-black text-forest-900">{visits.length}</p>
        </div>
        <div className="bg-white border border-forest-100 rounded-3xl p-5 shadow-sm space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t("activeTracking")}</p>
            <p className="text-2xl font-black text-forest-900 text-emerald-500">{t("enabled")}</p>
        </div>
      </div>

      {/* Visits List */}
      <section className="space-y-4">
        {visits.length > 0 ? (
          <div className="bg-white border border-forest-100 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-forest-50/50 border-b border-forest-100">
                  <th className="px-6 py-4 text-[10px] font-black text-forest-900 uppercase tracking-widest">{t("plant")}</th>
                  <th className="px-6 py-4 text-[10px] font-black text-forest-900 uppercase tracking-widest">{t("visitorId")}</th>
                  <th className="px-6 py-4 text-[10px] font-black text-forest-900 uppercase tracking-widest">{t("dateTime")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-50">
                {visits.map((visit) => (
                  <tr key={visit._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <Link href={`/trees/${visit.tree?._id}`} className="block group">
                        <p className="font-bold text-forest-900 group-hover:text-forest-600 transition-colors">{visit.tree?.species || t("unknown")}</p>
                        <p className="text-[10px] text-gray-400 flex items-center gap-1">
                          <MapPin size={10} /> {visit.tree?.locationName || t("noLocation")}
                        </p>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 overflow-hidden shrink-0 border border-gray-200">
                           {visit.user?.image ? (
                             <img src={visit.user.image} alt={visit.user.name} className="w-full h-full object-cover" />
                           ) : (
                             <User size={14} />
                           )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-700">{visit.user?.name || t("guestUser")}</p>
                          <p className="text-[10px] font-mono text-gray-400 truncate max-w-[100px]" title={visit.visitorId}>
                            {visit.visitorId.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-[10px] font-bold text-gray-600 mb-0.5">
                        {new Date(visit.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Calendar size={10} />
                        {new Date(visit.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-forest-100 border-dashed space-y-2">
            <History size={32} className="mx-auto text-gray-200" />
            <p className="text-gray-500 font-medium">{t("noVisitsRecorded")}</p>
          </div>
        )}
      </section>

      <div className="text-center pt-4">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">{t("trafficMonitoringActive")}</p>
      </div>
    </div>
  );
}
