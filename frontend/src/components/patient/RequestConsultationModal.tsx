"use client";

import { useEffect, useState, useCallback } from "react";
import { 
    X, ShieldCheck,
    Loader2, Search, CheckCircle2,
    Stethoscope, Clock, Send
} from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider, JsonRpcProvider } from "ethers";

interface DoctorMetadata {
    address: string;
    firstName: string;
    lastName: string;
    email: string;
}

export default function RequestConsultationModal({ onClose }: { onClose: () => void }) {
    const { address } = useWeb3();
    const [doctors, setDoctors] = useState<DoctorMetadata[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [actionStatus, setActionStatus] = useState<{ [key: string]: "loading" | "requested" | null }>({});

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
                // Only list doctors
                if (Number(user.role) === Role.Doctor) {
                    doctorList.push({
                        address: addr,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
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

    const handleRequestConsultation = async (doctorAddress: string) => {
        setActionStatus(prev => ({ ...prev, [doctorAddress]: "loading" }));
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);

            const tx = await contract.requestConsultation(doctorAddress);
            await tx.wait();
            
            setActionStatus(prev => ({ ...prev, [doctorAddress]: "requested" }));
            
            // Revert button text after 3 seconds
            setTimeout(() => {
                setActionStatus(prev => ({ ...prev, [doctorAddress]: null }));
                onClose(); // Optional: close modal automatically after successful request
            }, 3000);
            
        } catch (err: any) {
            console.error("Blockchain Consultation Error:", err);
            alert("Erreur Blockchain: " + (err.reason || err.message));
            setActionStatus(prev => ({ ...prev, [doctorAddress]: null }));
        }
    };

    const filteredDoctors = doctors.filter(d =>
        `${d.firstName} ${d.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.address.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4 md:p-10 animate-fade-in">
            <div className="bg-slate-50 w-full h-full max-w-5xl rounded-[50px] shadow-2xl border border-white/20 overflow-hidden flex flex-col animate-slide-up">

                {/* Header */}
                <header className="p-8 md:px-12 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                            <Clock className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900">Demander une Consultation</h2>
                            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-0.5">Contact direct via Smart Contract</p>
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
                    <div className="bg-indigo-50 border border-indigo-100 rounded-[25px] p-6 flex items-center gap-4">
                        <ShieldCheck className="w-8 h-8 text-indigo-600 shrink-0" />
                        <div>
                            <p className="font-black text-indigo-800 text-sm">Communication pair-à-pair</p>
                            <p className="text-indigo-600 text-xs font-medium mt-1">Vos demandes sont inscrites sur la blockchain et envoyées directement au médecin. Aucun intermédiaire.</p>
                        </div>
                    </div>

                    <div className="space-y-5">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                            <input
                                type="text"
                                placeholder="Rechercher par nom, email ou adresse 0x..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white border-2 border-slate-100 pl-14 pr-6 py-4 rounded-[20px] font-bold text-slate-700 outline-none focus:border-indigo-300 transition-colors"
                            />
                        </div>

                        {loading ? (
                            <div className="text-center py-20">
                                <Loader2 className="w-10 h-10 animate-spin mx-auto text-indigo-500 mb-4" />
                                <p className="text-slate-400 font-bold">Recherche de médecins sur la blockchain...</p>
                            </div>
                        ) : filteredDoctors.length === 0 ? (
                            <div className="text-center py-20">
                                <Stethoscope className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                                <p className="text-slate-400 font-bold">Aucun médecin trouvé</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredDoctors.map(doctor => {
                                    const status = actionStatus[doctor.address];
                                    return (
                                        <div key={doctor.address} className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-md flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-5">
                                                <div className="w-14 h-14 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl flex items-center justify-center">
                                                    <Stethoscope className="w-7 h-7 text-indigo-500" />
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-800">Dr. {doctor.firstName} {doctor.lastName}</p>
                                                    <p className="text-slate-400 text-xs font-medium">{doctor.email}</p>
                                                    <code className="text-[9px] text-slate-300 font-mono">{doctor.address.slice(0, 20)}...</code>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                {status === "loading" ? (
                                                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                                                        <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                                                    </div>
                                                ) : status === "requested" ? (
                                                    <div className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center gap-2 font-black text-sm border border-emerald-100">
                                                        <CheckCircle2 className="w-5 h-5" />
                                                        Demande Envoyée
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => handleRequestConsultation(doctor.address)}
                                                        className="px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-md bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 flex items-center gap-2"
                                                    >
                                                        <Send className="w-4 h-4" />
                                                        Demander
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
