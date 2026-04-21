"use client";

import { useEffect, useState, useCallback } from "react";
import { ClipboardList, Stethoscope, AlertCircle, Calendar, ShieldCheck, User as UserIcon } from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { BrowserProvider } from "ethers";

interface BlockchainRecord {
    id: number;
    ipfsHash: string;
    doctorOrHospital: string;
    doctorName?: string;
    timestamp: number;
    summary: string;
}

export default function HistoryTimeline() {
    const { address } = useWeb3();
    const [history, setHistory] = useState<BlockchainRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchHistory = useCallback(async () => {
        if (!window.ethereum || !address) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            const data = await contract.getPatientRecords(address);
            
            const formatted: BlockchainRecord[] = [];
            for (const r of data) {
                // Try to get doctor name
                let doctorName = "Anonyme";
                try {
                    const docInfo = await contract.getUserByAddress(r.doctorOrHospital);
                    if (docInfo.isRegistered) {
                        doctorName = `${docInfo.firstName} ${docInfo.lastName}`;
                    }
                } catch {}

                formatted.push({
                    id: Number(r.id),
                    ipfsHash: r.ipfsHash,
                    doctorOrHospital: r.doctorOrHospital,
                    doctorName: doctorName,
                    timestamp: Number(r.timestamp) * 1000,
                    summary: r.summary
                });
            }
            // Sort by latest
            setHistory(formatted.sort((a, b) => b.timestamp - a.timestamp));
        } catch (err) {
            console.error("Error fetching blockchain history:", err);
        } finally {
            setLoading(false);
        }
    }, [address]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    if (loading) return (
        <div className="p-20 bg-white rounded-[40px] text-center">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full animate-spin flex items-center justify-center mx-auto mb-6 border-4 border-dashed border-blue-200">
                <ClipboardList className="w-8 h-8" />
            </div>
            <p className="font-extrabold text-slate-400">Interrogation de la Blockchain...</p>
        </div>
    );

    return (
        <div className="bg-white p-8 md:p-12 rounded-[50px] shadow-xl border border-slate-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
                <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                    <ClipboardList className="w-9 h-9 text-blue-600" />
                    Mon Journal Santé Web3
                </h2>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 text-xs font-black uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4" />
                    Données Immuables
                </div>
            </div>

            <div className="space-y-12 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-1 before:bg-slate-50">
                {history.length > 0 ? history.map((item) => (
                    <div key={item.id} className="relative pl-16 group">
                        <div className="absolute left-0 top-1 w-12 h-12 bg-blue-600 text-white rounded-[1.25rem] flex items-center justify-center shadow-lg transition-all group-hover:scale-110 group-hover:rotate-6">
                            <Stethoscope className="w-6 h-6" />
                        </div>
                        
                        <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 group-hover:bg-white group-hover:shadow-2xl group-hover:border-blue-100 transition-all">
                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400">
                                        <UserIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Praticien / Émetteur</p>
                                        <h4 className="text-lg font-black text-slate-800">{item.doctorName}</h4>
                                    </div>
                                </div>
                                <span className="px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-bold text-slate-400 flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(item.timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </span>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Sommaire de l'acte</p>
                                    <p className="text-slate-700 text-lg font-bold leading-relaxed">{item.summary || "Diagnostic Médical"}</p>
                                </div>
                                
                                <div className="pt-6 border-t border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Preuve de Stockage (IPFS)</p>
                                    <code className="block bg-white p-3 rounded-xl text-[10px] text-blue-400 font-mono break-all border border-slate-100">
                                        {item.ipfsHash}
                                    </code>
                                </div>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-100">
                        <ClipboardList className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                        <p className="text-slate-400 font-bold text-lg">Aucun enregistrement trouvé sur la Blockchain.</p>
                        <p className="text-slate-300 text-sm mt-2">Vos futures consultations apparaîtront ici.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
