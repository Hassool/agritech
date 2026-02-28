"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, BarChart3, Database, ChevronRight, Loader2, ArrowUpRight, Users, UserPlus, Shield, Trash2, UserMinus, Eye, User as UserIcon } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import ImageUpload from "@/components/ImageUpload";

import TreeCard from "@/components/TreeCard";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("trees");
  const [trees, setTrees] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  const [showAddTree, setShowAddTree] = useState(false);
  const [formData, setFormData] = useState({
    species: "",
    locationName: "",
    soilType: "",
    irrigationMethod: "",
    plantedDate: new Date().toISOString().split("T")[0],
    description: "",
    // Initial Instant data
    height: "",
    width: "",
    healthStatus: "Excellent",
    leafCondition: "",
    notes: "",
    images: []
  });

  const [submitting, setSubmitting] = useState(false);


  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTreeSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.height && parseFloat(formData.height) <= 0) {
      alert(t("mustBePositive"));
      return;
    }
    if (formData.width && parseFloat(formData.width) <= 0) {
      alert(t("mustBePositive"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/trees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowAddTree(false);
        setFormData({
          species: "",
          locationName: "",
          soilType: "",
          irrigationMethod: "",
          plantedDate: new Date().toISOString().split("T")[0],
          description: "",
          height: "",
          width: "",
          healthStatus: "Excellent",
          leafCondition: "",
          notes: "",
          images: []
        });

        fetchDashboardData();
      }
    } catch (error) {
      console.error("Tree creation error:", error);
    } finally {
      setSubmitting(false);
    }
  };


  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [treesRes, analyticsRes, usersRes] = await Promise.all([
        fetch("/api/trees"),
        fetch("/api/analytics"),
        fetch("/api/users")
      ]);
      
      if (!treesRes.ok) throw new Error("Trees fetch failed");
      if (!analyticsRes.ok) throw new Error("Analytics fetch failed");
      if (!usersRes.ok) throw new Error("Users fetch failed");

      const [treesData, analyticsData, usersData] = await Promise.all([
        treesRes.json(),
        analyticsRes.json(),
        usersRes.json()
      ]);
      setTrees(treesData);
      setAnalytics(analyticsData);
      setUsers(usersData);
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (userId, action) => {
    let confirmMsg = action === "delete" ? t("confirmDeleteUser") : t("confirmPromoteAdmin");
    if (!confirm(confirmMsg)) return;

    try {
      const url = `/api/users/${userId}`;
      const method = action === "delete" ? "DELETE" : "PATCH";
      const body = action === "promote" ? JSON.stringify({ role: "admin" }) : null;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body
      });

      if (res.ok) {
        fetchDashboardData();
      } else {
        const error = await res.json();
        alert(error.message || t("actionFailed"));
      }
    } catch (error) {
      console.error("User action error:", error);
    }
  };



  if (loading) return (

    <div className="flex justify-center items-center min-h-[50vh]">
      <Loader2 className="animate-spin text-forest-500" size={32} />
      <span className="ml-2 text-forest-600 font-bold">{t("loading")}</span>
    </div>
  );

  return (
    <div className="space-y-8 mt-16 animate-in fade-in duration-500 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-forest-900">{t("adminHub")}</h1>
          <p className="text-sm text-gray-500 font-medium">{t("managingGlobalData")}</p>
        </div>
        <button 
          onClick={() => setShowAddTree(!showAddTree)}
          className={`h-12 w-12 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-95 ${
            showAddTree ? "bg-red-500 text-white shadow-red-100 rotate-45" : "bg-forest-600 text-white shadow-forest-200"
          }`}
        >
          <Plus size={24} />
        </button>
      </div>

      {showAddTree && (
        <form onSubmit={handleTreeSubmit} className="bg-white border border-forest-100 p-6 rounded-3xl shadow-xl space-y-4 animate-in slide-in-from-top-4 duration-300">
          <h3 className="text-lg font-bold text-forest-900 mb-4">{t("registerNewPlant")}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("speciesName")}</label>
              <input
                required
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                placeholder="e.g. Olive Tree (Olea europaea)"
                value={formData.species}
                onChange={e => setFormData({...formData, species: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("location")}</label>
              <input
                required
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                placeholder="e.g. Sector B, Row 4"
                value={formData.locationName}
                onChange={e => setFormData({...formData, locationName: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("soilType")}</label>
              <input
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                placeholder="e.g. Sandy Loam"
                value={formData.soilType}
                onChange={e => setFormData({...formData, soilType: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("irrigationMethod")}</label>
              <input
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                placeholder="e.g. Drip Irrigation"
                value={formData.irrigationMethod}
                onChange={e => setFormData({...formData, irrigationMethod: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("plantedDate")}</label>
              <input
                type="date"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                value={formData.plantedDate}
                onChange={e => setFormData({...formData, plantedDate: e.target.value})}
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("description")}</label>
              <textarea
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm min-h-[60px]"
                placeholder="Additional details about the plant..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-forest-50 space-y-4">
            <h4 className="text-xs font-black text-forest-600 uppercase tracking-widest">{t("initialGrowthRecord")}</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("heightCm")}</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                  placeholder="0"
                  value={formData.height}
                  onChange={e => setFormData({...formData, height: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("widthCm")}</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                  placeholder="0"
                  value={formData.width}
                  onChange={e => setFormData({...formData, width: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("healthStatus")}</label>
                <select
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm appearance-none"
                  value={formData.healthStatus}
                  onChange={e => setFormData({...formData, healthStatus: e.target.value})}
                >
                  <option value="Excellent">{t("excellent")}</option>
                  <option value="Good">{t("good")}</option>
                  <option value="Fair">{t("fair")}</option>
                  <option value="Poor">{t("poor")}</option>
                  <option value="Critical">{t("critical")}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("leafCondition")}</label>
                <input
                  className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm"
                  placeholder="e.g. Green, Vibrant"
                  value={formData.leafCondition}
                  onChange={e => setFormData({...formData, leafCondition: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("initialNotes")}</label>
              <textarea
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 outline-none transition-all text-sm min-h-[60px]"
                placeholder="Any observations..."
                value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t("uploadPhotos")}</label>
              <ImageUpload 
                images={formData.images} 
                onUpload={(urls) => setFormData({...formData, images: urls})}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-forest-600 hover:bg-forest-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-forest-100 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <Loader2 className="animate-spin" size={20} /> : t("registerPlant")}
          </button>
        </form>
      )}


      <div className="flex bg-gray-50/80 backdrop-blur-sm p-1.5 rounded-[1.5rem] border border-forest-100 w-full max-w-md mx-auto justify-between items-center shadow-inner relative overflow-hidden">
        <button
          onClick={() => setActiveTab("trees")}
          className={`h-11 transition-all duration-300 flex items-center justify-center gap-2 rounded-[1.1rem] ${
            activeTab === "trees" 
              ? "flex-[2] bg-white text-forest-700 shadow-sm border border-forest-50 px-4" 
              : "flex-1 text-gray-400 hover:text-forest-600"
          }`}
          title={t("inventory")}
        >
          <Database size={20} strokeWidth={activeTab === "trees" ? 2.5 : 2} />
          {activeTab === "trees" && <span className="text-xs font-black uppercase tracking-tight truncate">{t("inventory")}</span>}
        </button>

        <button
          onClick={() => setActiveTab("stats")}
          className={`h-11 transition-all duration-300 flex items-center justify-center gap-2 rounded-[1.1rem] ${
            activeTab === "stats" 
              ? "flex-[2] bg-white text-forest-700 shadow-sm border border-forest-50 px-4" 
              : "flex-1 text-gray-400 hover:text-forest-600"
          }`}
          title={t("analytics")}
        >
          <BarChart3 size={20} strokeWidth={activeTab === "stats" ? 2.5 : 2} />
          {activeTab === "stats" && <span className="text-xs font-black uppercase tracking-tight truncate">{t("analytics")}</span>}
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`h-11 transition-all duration-300 flex items-center justify-center gap-2 rounded-[1.1rem] ${
            activeTab === "users" 
              ? "flex-[2] bg-white text-forest-700 shadow-sm border border-forest-50 px-4" 
              : "flex-1 text-gray-400 hover:text-forest-600"
          }`}
          title={t("community")}
        >
          <Users size={20} strokeWidth={activeTab === "users" ? 2.5 : 2} />
          {activeTab === "users" && <span className="text-xs font-black uppercase tracking-tight truncate">{t("community")}</span>}
        </button>

        <button
          onClick={() => setActiveTab("traffic")}
          className={`h-11 transition-all duration-300 flex items-center justify-center gap-2 rounded-[1.1rem] ${
            activeTab === "traffic" 
              ? "flex-[2] bg-white text-forest-700 shadow-sm border border-forest-50 px-4" 
              : "flex-1 text-gray-400 hover:text-forest-600"
          }`}
          title={t("traffic")}
        >
          <Eye size={20} strokeWidth={activeTab === "traffic" ? 2.5 : 2} />
          {activeTab === "traffic" && <span className="text-xs font-black uppercase tracking-tight truncate">{t("traffic")}</span>}
        </button>

        <button
          onClick={() => setActiveTab("profile")}
          className={`h-11 transition-all duration-300 flex items-center justify-center gap-2 rounded-[1.1rem] ${
            activeTab === "profile" 
              ? "flex-[2] bg-white text-forest-700 shadow-sm border border-forest-50 px-4" 
              : "flex-1 text-gray-400 hover:text-forest-600"
          }`}
          title={t("profile")}
        >
          <UserIcon size={20} strokeWidth={activeTab === "profile" ? 2.5 : 2} />
          {activeTab === "profile" && <span className="text-xs font-black uppercase tracking-tight truncate">{t("profile")}</span>}
        </button>
      </div>

      {activeTab === "trees" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">{t("allRegisteredPlants")} ({trees.length})</span>
          </div>
          <div className="space-y-4">
            {trees.map((tree) => (
              <TreeCard key={tree._id} tree={tree} />
            ))}
          </div>
        </div>
      ) : activeTab === "stats" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-forest-100 p-4 rounded-3xl space-y-1 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t("totalAssets")}</p>
              <p className="text-3xl font-black text-forest-900">{trees.length}</p>
            </div>
            <div className="bg-white border border-forest-100 p-4 rounded-3xl shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t("totalPlantVisits")}</p>
                <p className="text-3xl font-black text-forest-900">{analytics.reduce((acc, curr) => acc + curr.totalVisits, 0)}</p>
              </div>
              <Link href="/dashboard/visits" className="p-3 bg-forest-50 text-forest-600 rounded-2xl hover:bg-forest-100 transition-all group" title={t("details")}>
                <ArrowUpRight size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-forest-900 px-1">{t("topPerformingTrees")}</h3>
            <div className="space-y-3">
              {analytics.map((item) => (
                <div key={item._id} className="bg-white border border-forest-50 p-4 rounded-2xl flex items-center justify-between group hover:border-forest-200 transition-all shadow-sm">
                  <div className="space-y-1">
                    <p className="font-bold text-forest-900 text-sm">{item.treeInfo.species}</p>
                    <p className="text-[10px] text-gray-500 font-medium uppercase">{item.treeInfo.locationName}</p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-black text-forest-600">{item.totalVisits} {t("visits")}</p>
                      <p className="text-[10px] text-gray-400">{t("avgHeight")}: {item.averageHeight?.toFixed(1) || 0}cm</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-300 group-hover:text-forest-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === "traffic" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">{t("liveTrafficLogs")}</span>
            <Link href="/dashboard/visits" className="text-[10px] font-bold text-forest-600 uppercase tracking-widest hover:underline">{t("fullHistory")}</Link>
          </div>
          
          <div className="bg-white border border-forest-100 rounded-3xl overflow-hidden shadow-sm">
             {analytics.length > 0 ? (
               <div className="divide-y divide-forest-50">
                 {analytics.slice(0, 5).map((item) => (
                   <div key={item._id} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                     <div className="flex items-center gap-3">
                       <div className="h-10 w-10 bg-forest-50 rounded-2xl flex items-center justify-center text-forest-600">
                         <Eye size={18} />
                       </div>
                       <div>
                         <p className="text-sm font-bold text-forest-900">{item.treeInfo.species}</p>
                         <p className="text-[10px] text-gray-400">{item.treeInfo.locationName}</p>
                       </div>
                     </div>
                     <div className="text-right">
                        <p className="text-xs font-black text-forest-600">{item.totalVisits} {t("visits")}</p>
                        <Link href={`/dashboard/visits`} className="text-[10px] text-forest-400 hover:text-forest-600 font-bold uppercase">{t("details")}</Link>
                     </div>
                   </div>
                 ))}
                 <div className="p-4 bg-forest-50/30 text-center">
                    <Link href="/dashboard/visits" className="text-xs font-bold text-forest-700 flex items-center justify-center gap-2 group">
                      {t("viewAllVisitorLogs")}
                      <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Link>
                 </div>
               </div>
             ) : (
               <div className="p-12 text-center text-gray-400 italic">{t("noTrafficData")}</div>
             )}
          </div>
        </div>
      ) : activeTab === "users" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">{t("globalCommunity")} ({users.length})</span>
          </div>
          <div className="grid gap-3">
            {users.map((u) => (
              <div key={u._id} className="bg-white border border-forest-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-forest-50 flex items-center justify-center text-forest-600 shrink-0 overflow-hidden font-bold">
                    {u.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-forest-900 text-sm">{u.name}</p>
                      {u.role === "admin" && (
                        <span className="px-1.5 py-0.5 bg-amber-50 text-amber-600 border border-amber-100 rounded-md text-[8px] font-black uppercase tracking-tighter">{t("admin")}</span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 font-medium">{u.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {u.role !== "admin" && (
                    <button 
                      onClick={() => handleUserAction(u._id, "promote")}
                      className="p-2 hover:bg-forest-50 text-forest-600 rounded-lg transition-all border border-transparent hover:border-forest-100"
                      title={t("promoteToAdmin")}
                    >
                      <Shield size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => handleUserAction(u._id, "delete")}
                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-all border border-transparent hover:border-red-100"
                    title={t("deleteUser")}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-300">
           <div className="bg-white border border-forest-100 rounded-[2.5rem] p-8 text-center space-y-4 shadow-sm">
              <div className="h-20 w-20 bg-forest-50 rounded-3xl mx-auto flex items-center justify-center text-forest-600">
                 <UserIcon size={40} />
              </div>
              <div className="space-y-1">
                 <h3 className="text-xl font-bold text-forest-900">{t("manageYourAccount")}</h3>
                 <p className="text-sm text-gray-500">{t("botanicalContributionsUpdated")}</p>
              </div>
              <Link 
                href="/account"
                className="inline-flex items-center gap-2 px-6 py-3 bg-forest-600 text-white rounded-2xl font-bold hover:bg-forest-700 transition-all shadow-md active:scale-95"
              >
                {t("account")}
                <ArrowUpRight size={18} />
              </Link>
           </div>
        </div>
      )}

    </div>
  );
}
