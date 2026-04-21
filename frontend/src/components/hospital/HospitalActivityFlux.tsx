"use client";

import { useEffect, useState, useCallback } from "react";
import { History, FileText, User, Calendar, Hash, ArrowRight, Loader2, Database } from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { BrowserProvider } from "ethers";

export default function HospitalActivityFlux() {
    const { address } = useWeb3();
    const [records, setRecords] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchMyRecords = useCallback(async () => {
        if (!window.ethereum || !address) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            
            // On Hardhat/Local, we iterate through all records
            // In production, we would use Events or a subgraph
            const stats = await contract.getSystemStats();
            const total = Number(stats.totalRecords);
            const myRecords = [];

            // Fetch last 50 records and filter by hospital
            const start = Math.max(0, total - 50);
            for (let i = total - 1; i >= start; i--) {
                const r = await contract.records(i);
                if (r.doctorOrHospital.toLowerCase() === address.toLowerCase()) {
                    myRecords.push({
                        id: Number(r.id),
                        patient: r.patient,
                        ipfsHash: r.ipfsHash,
                        timestamp: Number(r.timestamp),
                        summary: r.summary
                    });
                }
            }
            setRecords(myRecords);
        } catch (err) {
            console.error("Failed to fetch hospital records:", err);
        } finally {
            setLoading(false);
        }
    }, [address]);

    useEffect(() => {
        fetchMyRecords();
    }, [fetchMyRecords]);

    if (loading) {
        return (
            <div className="py-20 flex flex-col items-center justify-center space-y-4 text-slate-400">
                <Loader2 className="animate-spin" size={40} />
                <p className="font-black uppercase tracking-widest text-xs">Synchronisation des Flux...</p>
            </div>
        );
    }

    if (records.length === 0) {
        return (
            <div className="py-20 text-center space-y-6">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                    <Database size={40} />
                </div>
                <div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">Aucune activité enregistrée</h3>
                    <p className="text-slate-400 text-sm font-medium">Les analyses que vous créerez apparaîtront ici.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                    <History className="text-teal-600" /> Flux d'Activité Blockchain
                </h3>
                <span className="px-4 py-1 bg-teal-50 text-teal-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-teal-100">
                    {records.length} Transactions
                </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {records.map((r) => (
                    <div key={r.id} className="bg-white border border-slate-100 rounded-[30px] p-6 hover:shadow-lg hover:border-teal-100 transition-all group">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div className="flex gap-5">
                                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                                    <FileText size={24} />
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-black text-teal-600 uppercase tracking-widest">Analyse #{r.id}</span>
                                        <span className="text-[10px] text-slate-300 font-mono">| Hash: {r.ipfsHash.slice(0, 10)}...</span>
                                    </div>
                                    <h4 className="font-black text-slate-800 group-hover:text-teal-900 transition-colors">{r.summary}</h4>
                                    <div className="flex items-center gap-4 pt-1">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
                                            <User size={12} /> {r.patient.slice(0, 6)}...{r.patient.slice(-4)}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
                                            <Calendar size={12} /> {new Date(r.timestamp * 1000).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <button className="w-full md:w-auto px-6 py-3 bg-slate-50 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2">
                                    Détails <ArrowRight size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
