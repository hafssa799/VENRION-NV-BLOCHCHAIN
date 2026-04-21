"use client";

import { useEffect, useState, useCallback } from "react";
import { 
    Share2, X, ShieldCheck, UserCheck, UserX, 
    Loader2, Search, Globe, CheckCircle2, AlertCircle,
    Stethoscope, Clock
} from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider, JsonRpcProvider } from "ethers";

interface DoctorMetadata {
    address: string;
    firstName: string;
    lastName: string;
    email: string;
    hasAccess: boolean;
}

export default function ShareAccessModal({ onClose }: { onClose: () => void }) {
    const { address, isConnected } = useWeb3();
    const [doctors, setDoctors] = useState<DoctorMetadata[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [actionStatus, setActionStatus] = useState<{ [key: string]: "loading" | "granted" | "revoked" | null }>({});
    const [activeTab, setActiveTab] = useState<"grant" | "revoke">("grant");

    const fetchDoctors = useCallback(async () => {
        if (!address || !window.ethereum) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            
            const allAddresses: string[] = await contract.getAllUsers();
            const doctorList: DoctorMetadata[] = [];

            for (const addr of allAddresses) {
                const user = await contract.getUserByAddress(addr);
                if (Number(user.role) === Role.Doctor) {
                    const hasAccess = await contract.patientToDoctorAccess(address, addr);
                    doctorList.push({
                        address: addr,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
                        hasAccess: hasAccess
                    });
                }
            }
            setDoctors(doctorList);
        } catch (err) {
            console.error("Error fetching doctors from blockchain:", err);
        } finally {
            setLoading(false);
        }
    }, [address]);

    useEffect(() => {
        fetchDoctors();
    }, [fetchDoctors]);

    const handleToggleAccess = async (doctorAddress: string, currentlyHasAccess: boolean) => {
        setActionStatus(prev => ({ ...prev, [doctorAddress]: "loading" }));
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);

            let tx;
            if (currentlyHasAccess) {
                tx = await contract.revokeAccess(doctorAddress);
            } else {
                tx = await contract.grantAccess(doctorAddress);
            }

            await tx.wait();
            
            // Update local state
            setDoctors(prev => prev.map(d => 
                d.address === doctorAddress ? { ...d, hasAccess: !currentlyHasAccess } : d
            ));

            setActionStatus(prev => ({ ...prev, [doctorAddress]: currentlyHasAccess ? "revoked" : "granted" }));
            setTimeout(() => setActionStatus(prev => ({ ...prev, [doctorAddress]: null })), 2000);
        } catch (err: any) {
            console.error("Blockchain Access Error:", err);
            alert("Erreur Blockchain: " + (err.reason || err.message));
            setActionStatus(prev => ({ ...prev, [doctorAddress]: null }));
        }
    };

    const filteredDoctors = doctors.filter(d =>
        `${d.firstName} ${d.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.address.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const doctorsWithAccess = doctors.filter(d => d.hasAccess);

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 md:p-10 animate-fade-in">
            <div className="bg-slate-50 w-full h-full max-w-5xl rounded-[50px] shadow-2xl border border-white/20 overflow-hidden flex flex-col animate-slide-up">

                {/* Header */}
                <header className="p-8 md:px-12 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                            <Share2 className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900">Gestion des Accès Web3</h2>
                            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-0.5">Contrôle direct sur la Blockchain</p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-4 bg-slate-100 hover:bg-rose-500 hover:text-white rounded-2xl transition-all text-slate-500"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-8">

                    {/* Info Banner */}
                    <div className="bg-purple-50 border border-purple-100 rounded-[25px] p-6 flex items-center gap-4">
                        <ShieldCheck className="w-8 h-8 text-purple-600 shrink-0" />
                        <div>
                            <p className="font-black text-purple-800 text-sm">Propriété totale de vos données</p>
                            <p className="text-purple-600 text-xs font-medium mt-1">Chaque autorisation ou révocation est une transaction sécurisée sur le réseau décentralisé.</p>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="bg-white p-2 rounded-[25px] border border-slate-100 flex gap-2 shadow-lg">
                        <button
                            onClick={() => setActiveTab("grant")}
                            className={`flex-1 py-3.5 rounded-[18px] font-black text-sm transition-all flex items-center justify-center gap-2 ${activeTab === "grant" ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50"}`}
                        >
                            <UserCheck className={`w-4 h-4 ${activeTab === "grant" ? "text-emerald-400" : ""}`} />
                            Tous les Médecins
                            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === "grant" ? "bg-white/20" : "bg-slate-100"}`}>{doctors.length}</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("revoke")}
                            className={`flex-1 py-3.5 rounded-[18px] font-black text-sm transition-all flex items-center justify-center gap-2 ${activeTab === "revoke" ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50"}`}
                        >
                            <UserX className={`w-4 h-4 ${activeTab === "revoke" ? "text-rose-400" : ""}`} />
                            Accès Actifs
                            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === "revoke" ? "bg-white/20" : "bg-slate-100"}`}>{doctorsWithAccess.length}</span>
                        </button>
                    </div>

                    {activeTab === "grant" && (
                        <div className="space-y-5">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                <input
                                    type="text"
                                    placeholder="Rechercher par nom, email ou adresse 0x..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white border-2 border-slate-100 pl-14 pr-6 py-4 rounded-[20px] font-bold text-slate-700 outline-none focus:border-purple-300 transition-colors"
                                />
                            </div>

                            {loading ? (
                                <div className="text-center py-20">
                                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-purple-500 mb-4" />
                                    <p className="text-slate-400 font-bold">Extraction des données de la blockchain...</p>
                                </div>
                            ) : filteredDoctors.length === 0 ? (
                                <div className="text-center py-20">
                                    <Stethoscope className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                                    <p className="text-slate-400 font-bold">Aucun médecin enregistré sur le contrat</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {filteredDoctors.map(doctor => {
                                        const status = actionStatus[doctor.address];
                                        return (
                                            <div key={doctor.address} className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-md flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl flex items-center justify-center">
                                                        <Stethoscope className="w-7 h-7 text-purple-500" />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-800">{doctor.firstName} {doctor.lastName}</p>
                                                        <p className="text-slate-400 text-xs font-medium">{doctor.email}</p>
                                                        <code className="text-[9px] text-slate-300 font-mono">{doctor.address.slice(0, 20)}...</code>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 shrink-0">
                                                    {doctor.hasAccess && (
                                                        <span className="px-3 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[10px] font-black uppercase tracking-widest">
                                                            ✅ Accès Actif
                                                        </span>
                                                    )}

                                                    {status === "loading" ? (
                                                        <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center">
                                                            <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
                                                        </div>
                                                    ) : status === "granted" ? (
                                                        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                                                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleToggleAccess(doctor.address, doctor.hasAccess)}
                                                            className={`px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-md ${doctor.hasAccess 
                                                                ? "bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-100"
                                                                : "bg-purple-600 text-white hover:bg-purple-700 shadow-purple-200"
                                                            }`}
                                                        >
                                                            {doctor.hasAccess ? "Révoquer" : "Donner Accès"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "revoke" && (
                        <div className="space-y-4">
                            {doctorsWithAccess.length === 0 ? (
                                <div className="text-center py-20">
                                    <Globe className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                                    <p className="font-bold text-slate-400 text-lg">Aucun accès actif trouvé</p>
                                    <p className="text-slate-300 text-sm mt-2">Partagez votre dossier avec un médecin pour qu'il apparaisse ici.</p>
                                </div>
                            ) : (
                                doctorsWithAccess.map(doctor => {
                                    const status = actionStatus[doctor.address];
                                    return (
                                        <div key={doctor.address} className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-md border-l-8 border-l-purple-600 flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-5">
                                                <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center">
                                                    <UserCheck className="w-7 h-7 text-purple-600" />
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-800">{doctor.firstName} {doctor.lastName}</p>
                                                    <p className="text-slate-400 text-xs font-medium">{doctor.email}</p>
                                                    <code className="text-[9px] text-slate-300 font-mono block mt-1">{doctor.address}</code>
                                                </div>
                                            </div>
                                            
                                            {status === "loading" ? (
                                                <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center">
                                                    <Loader2 className="w-5 h-5 animate-spin text-rose-500" />
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleToggleAccess(doctor.address, true)}
                                                    className="px-6 py-3 bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-100 rounded-2xl font-black text-sm transition-all"
                                                >
                                                    Révoquer
                                                </button>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
