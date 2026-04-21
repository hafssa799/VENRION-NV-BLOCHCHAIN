"use client";

import { useEffect, useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { 
    FileText, Share2, ShieldCheck, Activity, Globe, User, LogOut, 
    Calendar, Pill, Clock, LayoutDashboard, ChevronRight, Bell,
    ArrowRight, MessageSquare, Heart, Settings, Loader2
} from "lucide-react";
import PatientDossier from "@/components/patient/PatientDossier";
import ShareAccessModal from "@/components/patient/ShareAccessModal";
import RequestConsultationModal from "@/components/patient/RequestConsultationModal";
import PatientTreatments from "@/components/patient/PatientTreatments";
import PatientAppointments from "@/components/patient/PatientAppointments";
import PatientReminders from "@/components/patient/PatientReminders";
import { Role, getMediChainContract } from "@/lib/contract";
import { useRouter } from "next/navigation";
import { BrowserProvider } from "ethers";

type Tab = "overview" | "dossier" | "treatments" | "appointments";

export default function PatientDashboard() {
    const { address, isConnected, role, userData, disconnectWallet, isLoading } = useWeb3();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>("overview");
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [isRequestOpen, setIsRequestOpen] = useState(false);

    const [recordCount, setRecordCount] = useState(0);
    const [treatmentCount, setTreatmentCount] = useState(0);
    const [appointmentCount, setAppointmentCount] = useState(0);
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    
    useEffect(() => {
        const fetchStats = async () => {
            if (!address || !window.ethereum || role !== Role.Patient || activeTab !== "overview") return;
            try {
                const provider = new BrowserProvider((window as any).ethereum);
                const signer = await provider.getSigner();
                const contract = getMediChainContract(signer);
                
                const records = await contract.getPatientRecords(address);
                const treatments = await contract.getPatientTreatments(address);
                const appointments = await contract.getMyAppointments();
                
                setRecordCount(records.length);
                setTreatmentCount(treatments.length);
                
                const upcomingApps = appointments.filter((app: any) => Number(app.date) * 1000 > Date.now());
                setAppointmentCount(upcomingApps.length);
                
                // Get the last 2 records for recent activity
                if (records.length > 0) {
                    const sorted = [...records].sort((a: any, b: any) => Number(b.timestamp) - Number(a.timestamp));
                    setRecentActivity(sorted.slice(0, 2));
                }
            } catch (err) { console.error("Error fetching stats:", err); }
        };
        fetchStats();
    }, [address, isConnected, role, activeTab]);

    useEffect(() => {
        if (!isLoading && (!isConnected || role !== Role.Patient)) {
            router.push("/auth/login");
        }
    }, [isConnected, role, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-900 gap-6">
                <Loader2 className="w-16 h-16 animate-spin text-emerald-400" />
                <p className="text-emerald-100 font-black uppercase tracking-[0.3em] text-xs">Initialisation de votre Node Santé...</p>
            </div>
        );
    }

    if (!userData || role !== Role.Patient) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 gap-6">
                <ShieldCheck className="w-16 h-16 text-rose-500" />
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">Accès Non Autorisé</h2>
                <p className="text-slate-400 text-sm max-w-xs text-center">Vous devez être enregistré en tant que patient pour accéder à cet espace.</p>
                <button onClick={() => router.push("/auth/login")} className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black mt-4">Retour Connexion</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0FDF4]">
            {/* Professional Sidebar */}
            <div className="fixed inset-y-0 left-0 w-80 bg-slate-900 border-r border-slate-800 p-8 hidden lg:flex flex-col gap-10">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
                        <Heart className="text-white" size={28} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">MediChain <span className="text-emerald-500">Self</span></h2>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">Your Health Node</p>
                    </div>
                </div>

                <div className="flex-1 space-y-2">
                    <NavBtn active={activeTab === "overview"} icon={LayoutDashboard} label="Vue d'Ensemble" onClick={() => setActiveTab("overview")} />
                    <NavBtn active={activeTab === "dossier"} icon={FileText} label="Mon Dossier Web3" onClick={() => setActiveTab("dossier")} />
                    <NavBtn active={activeTab === "treatments"} icon={Pill} label="Mes Traitements" onClick={() => setActiveTab("treatments")} />
                    <NavBtn active={activeTab === "appointments"} icon={Calendar} label="Mes Rendez-vous" onClick={() => setActiveTab("appointments")} />
                </div>

                <div className="space-y-6 pt-10">
                    <PatientReminders />
                </div>

                <div className="bg-slate-800/50 p-6 rounded-[32px] border border-slate-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center font-black text-emerald-400">P</div>
                        <div>
                            <p className="text-sm font-black text-white">{userData?.firstName}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Membre Vérifié</p>
                        </div>
                    </div>
                    <button 
                        onClick={disconnectWallet}
                        className="w-full py-3 bg-rose-500/10 text-rose-500 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <LogOut size={14} /> Quitter
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="lg:ml-80 min-h-screen p-4 md:p-12">
                <div className="max-w-7xl mx-auto space-y-10">
                    
                    {/* Header Banner */}
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-[50px] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="z-10 relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight mb-2">Bonjour, {userData?.firstName} !</h1>
                                <p className="text-emerald-100 font-medium">Prenez le contrôle total de votre santé grâce à la blockchain.</p>
                            </div>
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setIsShareOpen(true)}
                                    className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-xl"
                                >
                                    <Share2 size={20} /> Partager l'Accès
                                </button>
                                <button 
                                    onClick={() => setIsRequestOpen(true)}
                                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 transition-all hover:bg-black shadow-xl"
                                >
                                    <MessageSquare size={20} /> Nouvelle Demande
                                </button>
                            </div>
                        </div>
                        <Globe className="absolute -right-20 -bottom-20 text-white/5" size={400} />
                    </div>

                    <div className="bg-white rounded-[50px] p-12 border border-slate-100 shadow-xl min-h-[600px] animate-slide-up">
                        {activeTab === "overview" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                <QuickCard title="Dossier Médical" value={`${recordCount} Doc${recordCount > 1 ? 's' : ''}`} icon={FileText} color="emerald" />
                                <QuickCard title="Traitements Actifs" value={`${treatmentCount} Médicament${treatmentCount > 1 ? 's' : ''}`} icon={Pill} color="blue" />
                                <QuickCard title="Rendez-vous" value={`${appointmentCount} à venir`} icon={Calendar} color="purple" />
                                
                                <div className="md:col-span-2 lg:col-span-3 bg-slate-50 p-10 rounded-[40px] border border-slate-100">
                                    <h3 className="text-2xl font-black text-slate-800 mb-6">Dernière Activité Blockchain</h3>
                                    <div className="space-y-4">
                                        {recentActivity.length === 0 ? (
                                            <div className="text-center py-6">
                                                <p className="text-slate-400 font-bold">Aucune activité récente trouvée sur la blockchain.</p>
                                            </div>
                                        ) : (
                                            recentActivity.map((rec: any, idx: number) => (
                                                <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-black">BC</div>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-800 truncate max-w-[250px]">{rec.summary || "Nouveau document ancré"}</p>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                                                {new Date(Number(rec.timestamp) * 1000).toLocaleDateString("fr-FR", { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={18} className="text-slate-300" />
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === "dossier" && <PatientDossier />}
                        {activeTab === "treatments" && <PatientTreatments />}
                        {activeTab === "appointments" && <PatientAppointments />}
                    </div>
                </div>
            </main>

            {isShareOpen && <ShareAccessModal onClose={() => setIsShareOpen(false)} />}
            {isRequestOpen && <RequestConsultationModal onClose={() => setIsRequestOpen(false)} />}
        </div>
    );
}

function NavBtn({ active, icon: Icon, label, onClick }: any) {
    return (
        <button 
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black transition-all ${
                active ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50 scale-105" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
            }`}
        >
            <Icon size={22} />
            <span className="text-sm">{label}</span>
        </button>
    );
}

function QuickCard({ title, value, icon: Icon, color }: any) {
    const colors: any = {
        emerald: "bg-emerald-50 text-emerald-600",
        blue: "bg-blue-50 text-blue-600",
        purple: "bg-purple-50 text-purple-600"
    };
    return (
        <div className="p-8 bg-white border border-slate-100 rounded-[40px] shadow-sm hover:shadow-xl transition-all group">
            <div className={`w-14 h-14 ${colors[color]} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all`}>
                <Icon size={28} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
            <p className="text-2xl font-black text-slate-800">{value}</p>
        </div>
    );
}
