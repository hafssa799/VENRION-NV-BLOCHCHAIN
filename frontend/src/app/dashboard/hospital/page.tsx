"use client";

import { useEffect, useState, useCallback } from "react";
import { 
    Activity, Database, Network, Beaker, Send, CheckCircle2,
    Loader2, Users, Search, X, LogOut, User, ShieldCheck,
    ClipboardList, Globe, Server, TestTube, LayoutDashboard,
    FilePlus, History, BarChart3
} from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import HospitalRecords from "@/components/hospital/HospitalRecords";
import LabResultUploader from "@/components/hospital/LabResultUploader";
import HospitalActivityFlux from "@/components/hospital/HospitalActivityFlux";
import { BrowserProvider } from "ethers";
import { useRouter } from "next/navigation";

type Tab = "records" | "labo" | "stats" | "sih";

export default function HospitalDashboard() {
    const { address, isConnected, role, userData, disconnectWallet, isLoading } = useWeb3();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>("records");

    useEffect(() => {
        if (!isLoading && (!isConnected || role !== Role.Hospital)) {
            router.push("/auth/login");
        }
    }, [isConnected, role, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-teal-900">
                <Loader2 className="w-12 h-12 animate-spin text-teal-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0FDFA]">
            {/* Institution Sidebar */}
            <div className="fixed inset-y-0 left-0 w-80 bg-slate-900 border-r border-slate-800 p-8 hidden lg:flex flex-col gap-10">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-900/50">
                        <Beaker className="text-white" size={28} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">MediChain <span className="text-teal-500">Lab</span></h2>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">Institutional Node</p>
                    </div>
                </div>

                <div className="flex-1 space-y-2">
                    <NavBtn active={activeTab === "records"} icon={ClipboardList} label="Gestion Dossiers" onClick={() => setActiveTab("records")} />
                    <NavBtn active={activeTab === "labo"} icon={TestTube} label="Transmission Labo" onClick={() => setActiveTab("labo")} />
                    <NavBtn active={activeTab === "stats"} icon={BarChart3} label="Flux d'Activité" onClick={() => setActiveTab("stats")} />
                    <NavBtn active={activeTab === "sih"} icon={Server} label="Synchronisation SIH" onClick={() => setActiveTab("sih")} />
                </div>

                <div className="bg-slate-800/50 p-6 rounded-[32px] border border-slate-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-teal-500/20 rounded-full flex items-center justify-center font-black text-teal-400">H</div>
                        <div>
                            <p className="text-sm font-black text-white">{userData?.lastName}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Établissement Certifié</p>
                        </div>
                    </div>
                    <button 
                        onClick={disconnectWallet}
                        className="w-full py-3 bg-teal-500/10 text-teal-400 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-teal-500 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <LogOut size={14} /> Déconnexion
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <main className="lg:ml-80 min-h-screen p-4 md:p-12">
                <div className="max-w-7xl mx-auto space-y-10">
                    
                    {/* Header Banner */}
                    <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-[50px] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="z-10 relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                            <div>
                                <p className="text-teal-100 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Système d'Information Hospitalier (SIH)</p>
                                <h1 className="text-4xl font-black tracking-tight mb-2">Gestion Institutionnelle</h1>
                                <p className="text-teal-50 font-medium opacity-80">Interface unifiée pour les hôpitaux et laboratoires de diagnostic.</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/10">
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                    <span className="text-xs font-black uppercase tracking-widest">Node Healthy</span>
                                </div>
                                <p className="text-[10px] font-mono text-teal-100 opacity-60">{address}</p>
                            </div>
                        </div>
                        <Database className="absolute -right-20 -bottom-20 text-white/5" size={400} />
                    </div>

                    <div className="bg-white rounded-[50px] p-12 border border-slate-100 shadow-xl min-h-[600px] animate-slide-up">
                        {activeTab === "records" && (
                            <div className="space-y-8">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                                        <Users className="text-teal-600" /> Gestion des Dossiers Patients
                                    </h3>
                                </div>
                                <HospitalRecords />
                            </div>
                        )}
                        {activeTab === "labo" && <LabResultUploader />}
                        {activeTab === "stats" && <HospitalActivityFlux />}
                        {activeTab === "sih" && (
                            <div className="space-y-10">
                                <div className="bg-slate-50 p-10 rounded-[40px] border border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-sm">
                                            <Server className="text-teal-600" size={32} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-slate-800">Status de Synchronisation</h4>
                                            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Local Database {"->"} Blockchain</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 text-emerald-600 rounded-2xl font-black uppercase tracking-widest text-xs">
                                        Active & Secure
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

function NavBtn({ active, icon: Icon, label, onClick }: any) {
    return (
        <button 
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black transition-all ${
                active ? "bg-teal-600 text-white shadow-lg shadow-teal-900/50 scale-105" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
            }`}
        >
            <Icon size={22} />
            <span className="text-sm">{label}</span>
        </button>
    );
}
