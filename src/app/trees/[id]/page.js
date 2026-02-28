"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import GrowthChart from "@/components/GrowthChart";
import InstantCard from "@/components/InstantCard";
import CommentSection from "@/components/CommentSection";
import QRDisplay from "@/components/QRDisplay";
import { MapPin, Calendar, Trash2, FileSpreadsheet, PlusCircle, Loader2, X, ChevronDown, Eye } from "lucide-react";
import { useSession } from "next-auth/react";
import ImageUpload from "@/components/ImageUpload";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";


export default function TreeDetailPage() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session } = useSession();
  const [tree, setTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  const [showInstantModal, setShowInstantModal] = useState(false);
  const [submittingInstant, setSubmittingInstant] = useState(false);
  const [instantFormData, setInstantFormData] = useState({
    height: "",
    width: "",
    healthStatus: "Excellent",
    leafCondition: "",
    notes: "",
    images: []
  });

  const isAdmin = session?.user?.role === "admin";

  useEffect(() => {
    fetchTree();
    logVisit();
  }, [id]);

  const logVisit = async () => {
    try {
      const res = await fetch(`/api/trees/${id}/visits`, { method: "POST" });
      if (res.ok) {
        fetchTree(); // Refresh to show new visit count
      }
    } catch (error) {
      console.error("Error logging visit:", error);
    }
  };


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


  const handleExport = () => {
    window.location.href = `/api/trees/${id}/export`;
  };

  const handleDelete = async () => {
    if (!confirm(t("confirmDeleteTree"))) return;
    
    try {
      const res = await fetch(`/api/trees/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard");
      } else {
        alert(t("failedDeleteTree"));
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const handleInstantSubmit = async (e) => {
    e.preventDefault();

    if (parseFloat(instantFormData.height) <= 0 || parseFloat(instantFormData.width) <= 0) {
      alert(t("mustBePositive"));
      return;
    }

    setSubmittingInstant(true);
    try {
      const res = await fetch(`/api/trees/${id}/instants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(instantFormData),
      });

      if (res.ok) {
        setShowInstantModal(false);
        setInstantFormData({
          height: "",
          width: "",
          healthStatus: "Excellent",
          leafCondition: "",
          notes: "",
          images: []
        });
        fetchTree();
      } else {
        alert(t("failedAddRecord"));
      }
    } catch (error) {
      console.error("Instant creation error:", error);
    } finally {
      setSubmittingInstant(false);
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

  return (
    <div className="space-y-8 mt-16 animate-in fade-in duration-500 pb-12">
      {/* Header Info */}
      <section className="bg-white border border-forest-100 rounded-3xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-4">
           <QRDisplay id={tree._id} />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold text-forest-900">{tree.species}</h1>
          <div className="space-y-2 text-gray-600">
            <div className="flex items-center text-sm">
              <MapPin size={16} className="mr-2 text-forest-600" />
              {tree.locationName || t("locationNotSpecified")}
            </div>
            <div className="flex items-center text-sm">
              <Calendar size={16} className="mr-2 text-forest-600" />
              {t("planted")}: {tree.plantedDate ? new Date(tree.plantedDate).toLocaleDateString() : t("dateNotRecorded")}
            </div>
          </div>
          
          <div className="pt-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-forest-50 border border-forest-100 text-forest-700 text-[10px] font-bold uppercase tracking-wider rounded-full">
              {t("soil")}: {tree.soilType || t("notSpecified")}
            </span>
            <span className="px-3 py-1 bg-forest-50 border border-forest-100 text-forest-700 text-[10px] font-bold uppercase tracking-wider rounded-full">
              {t("irrigation")}: {tree.irrigationMethod || t("notSpecified")}
            </span>
            <span className="px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
              <Eye size={12} />
              {tree.visitCount || 0} {t("visitsCount")}
            </span>
          </div>
        </div>

      </section>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        
        {isAdmin && (
          <>
            <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 py-3 bg-forest-50 border border-forest-100 rounded-xl text-forest-700 font-bold uppercase tracking-wider text-xs hover:bg-forest-100 transition-all">
              <FileSpreadsheet size={18} />
              {t("exportGrowthData")}
            </button>
            <button 
              onClick={() => setShowInstantModal(true)}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-forest-600 hover:bg-forest-700 rounded-xl text-white font-bold uppercase tracking-wider text-xs transition-all shadow-md"
            >
              <PlusCircle size={18} />
              {t("newRecord")}
            </button>
            <button 
              onClick={handleDelete}
              className="p-3 bg-red-50 font-bold text-red-500 hover:bg-red-100 rounded-xl transition-all border border-red-100 flex items-center justify-center gap-2"
              title={t("deleteTree")}
            >
              <Trash2 size={18} />
              {t("deleteTree")}
            </button>
          </>
        )}
      </div>

      {/* New Instant Modal */}
      {showInstantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-forest-900">{t("addGrowthRecord")}</h3>
              <button onClick={() => setShowInstantModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-all">
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleInstantSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">{t("heightCm")}</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl outline-none"
                    value={instantFormData.height}
                    onChange={e => setInstantFormData({...instantFormData, height: e.target.value})}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">{t("widthCm")}</label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl outline-none"
                    value={instantFormData.width}
                    onChange={e => setInstantFormData({...instantFormData, width: e.target.value})}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">{t("healthStatus")}</label>
                <select
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl outline-none"
                  value={instantFormData.healthStatus}
                  onChange={e => setInstantFormData({...instantFormData, healthStatus: e.target.value})}
                >
                  <option value="Excellent">{t("excellent")}</option>
                  <option value="Good">{t("good")}</option>
                  <option value="Fair">{t("fair")}</option>
                  <option value="Poor">{t("poor")}</option>
                  <option value="Critical">{t("critical")}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">{t("leafCondition")}</label>
                <input
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl outline-none"
                  value={instantFormData.leafCondition}
                  onChange={e => setInstantFormData({...instantFormData, leafCondition: e.target.value})}
                  placeholder={t("vibrantGreen")}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">{t("observationNotes")}</label>
                <textarea
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl outline-none min-h-[80px]"
                  value={instantFormData.notes}
                  onChange={e => setInstantFormData({...instantFormData, notes: e.target.value})}
                  placeholder={t("notesPlaceholder")}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">{t("uploadPhotos")}</label>
                <ImageUpload 
                  images={instantFormData.images} 
                  onUpload={(urls) => setInstantFormData({...instantFormData, images: urls})}
                />

              </div>

              <button
                type="submit"
                disabled={submittingInstant}
                className="w-full bg-forest-600 hover:bg-forest-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {submittingInstant ? <Loader2 className="animate-spin" size={20} /> : t("recordGrowth")}
              </button>
            </form>
          </div>
        </div>
      )}


      {/* Growth Chart */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-forest-900 px-1">{t("growthInsights")}</h2>
        <div className="bg-white border border-forest-100 rounded-3xl p-4 h-64 shadow-sm">
           <GrowthChart data={tree.instants || []} />
        </div>
      </section>

      {/* Instants Timeline */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xl font-bold text-forest-900">{t("growthHistory")}</h2>
          {tree.instants?.length > 2 && (
            <Link 
              href={`/trees/${tree._id}/records`}
              className="text-xs font-bold text-forest-600 hover:text-forest-700 uppercase tracking-widest flex items-center gap-1 group"
            >
              {t("allRecords")}
              <ChevronDown size={14} className="-rotate-90 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          )}
        </div>
        
        <div className="space-y-4">
          {tree.instants?.length > 0 ? (
            tree.instants.slice(-2).reverse().map((instant) => (
              <InstantCard key={instant._id} instant={instant} />
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">{t("noGrowthRecords")}</p>
          )}
        </div>
      </section>


      {/* Comments */}
      <CommentSection treeId={tree._id} instants={tree.instants || []} />
    </div>
  );
}
