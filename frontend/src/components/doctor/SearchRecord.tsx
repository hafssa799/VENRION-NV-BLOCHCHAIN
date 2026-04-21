"use client";

import { useState, useCallback } from "react";
import { Search, Loader2, FileText, User, ChevronRight, Share2, History, FlaskConical, AlertTriangle, ShieldCheck, ShieldAlert } from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider } from "ethers";

interface BlockchainRecord {
    id: number;
    ipfsHash: string;
    doctorOrHospital: string;
    timestamp: number;
    summary: string;
}

export default function SearchRecord({ onSelectPatient }: { onSelectPatient: (p: any) => void }) {
    const { address: doctorAddress } = useWeb3();
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [records, setRecords] = useState<BlockchainRecord[]>([]);

    const handleSearch = async () => {
        if (!query || !window.ethereum) return;
        setLoading(true);
        setError("");
        setSelectedPatient(null);
        setRecords([]);

        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            
            // Search by exact address for now (Standard Web3 practice)
            if (!query.startsWith("0x") || query.length !== 42) {
                throw new Error("Veuillez saisir une adresse Ethereum (0x...) valide.");
            }

            const user = await contract.getUserByAddress(query);
            if (!user.isRegistered) {
                throw new Error("Aucun patient trouvé à cette adresse.");
            }
            if (Number(user.role) !== Role.Patient) {
                throw new Error("Cette adresse correspond à un " + Role[Number(user.role)] + ".");
            }

            const hasAccess = await contract.patientToDoctorAccess(query, doctorAddress);
            setSelectedPatient({
                address: query,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                hasAccess: hasAccess
            });

            if (hasAccess) {
                const data = await contract.getPatientRecords(query);
                const formatted = data.map((r: any) => ({
                    id: Number(r.id),
                    ipfsHash: r.ipfsHash,
                    doctorOrHospital: r.doctorOrHospital,
                    timestamp: Number(r.timestamp) * 1000,
                    summary: r.summary
                }));
                setRecords(formatted.sort((a: any, b: any) => b.timestamp - a.timestamp));
            }
        } catch (err: any) {
            setError(err.message || "Erreur lors de la recherche Blockchain.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-[40px] shadow-xl border border-slate-100 flex flex-col h-full overflow-hidden">
            <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                <Search className="w-7 h-7 text-blue-600" />
                Explorateur Blockchain
            </h3>

            <div className="relative mb-6">
                <input 
                    type="text" 
                    placeholder="Adresse 0x du patient..." 
                    className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-[25px] pr-14 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none font-medium"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                <button 
                    onClick={handleSearch}
                    disabled={loading}
                    className="absolute right-3 top-3 p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                </button>
            </div>

            {error && <p className="text-rose-500 text-sm font-bold text-center mb-4">{error}</p>}

            <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar">
                {selectedPatient && (
                    <div className="animate-fade-in space-y-6">
                        {/* Patient Header */}
                        <div className="bg-slate-50 p-6 rounded-[30px] border border-slate-100 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                    <User className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <p className="font-black text-slate-800 uppercase tracking-tight">{selectedPatient.firstName} {selectedPatient.lastName}</p>
                                    <code className="text-[10px] text-slate-400 font-mono">{selectedPatient.address.slice(0, 18)}...</code>
                                </div>
                            </div>
                            {selectedPatient.hasAccess && (
                                <button 
                                    onClick={() => onSelectPatient(selectedPatient)}
                                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-blue-100 hover:scale-105 transition-all"
                                >
                                    Consulter
                                </button>
                            )}
                        </div>

                        {!selectedPatient.hasAccess ? (
                            <div className="p-10 text-center flex flex-col items-center bg-rose-50 border-2 border-dashed border-rose-100 rounded-[40px]">
                                <ShieldAlert className="w-12 h-12 text-rose-500 mb-4" />
                                <h4 className="font-black text-rose-700 uppercase tracking-widest text-sm mb-2">Accès Restreint</h4>
                                <p className="text-rose-600 text-xs font-medium leading-relaxed">
                                    Vous n'avez pas la permission de consulter ce dossier.<br />
                                    Le patient doit vous accorder l'accès via son interface décentralisée.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <h4 className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                                    <History className="w-4 h-4" /> Enregistrements On-Chain
                                </h4>
                                {records.length === 0 ? (
                                    <p className="text-xs text-slate-400 italic text-center py-10 bg-slate-50 rounded-2xl">Dossier vide.</p>
                                ) : (
                                    records.map(r => (
                                        <div key={r.id} className="bg-white p-5 rounded-[25px] border border-slate-100 shadow-sm transition-all hover:bg-slate-50">
                                            <div className="flex justify-between items-center mb-2">
                                                <p className="font-extrabold text-slate-800 text-sm">{r.summary || "Rapport"}</p>
                                                <span className="text-[10px] text-slate-400 font-bold">{new Date(r.timestamp).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                                                <code className="text-[9px] text-slate-300 font-mono truncate">{r.ipfsHash}</code>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                )}

                {!selectedPatient && !loading && !error && (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-50 space-y-4 py-20 px-10">
                        <ShieldCheck className="w-16 h-16 text-slate-200" />
                        <p className="text-sm font-bold text-slate-400 leading-relaxed">
                            Saisissez l'adresse publique d'un patient<br />pour interroger le Smart Contract.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
