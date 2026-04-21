"use client";

import { Bell, Clock, Pill, Calendar, ChevronRight, AlertCircle } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { BrowserProvider } from "ethers";

export default function PatientReminders() {
    const { address } = useWeb3();
    const [reminders, setReminders] = useState<any[]>([]);

    const fetchTreatments = useCallback(async () => {
        if (!address || !window.ethereum) return;
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            const treatments = await contract.getPatientTreatments(address);
            
            const activeReminders = treatments
                .filter((t: any) => Number(t.endDate) * 1000 > Date.now())
                .map((t: any, i: number) => ({
                    id: i,
                    type: "pill",
                    title: t.medicationName,
                    time: "En cours",
                    detail: t.dosage,
                    active: true
                }));
            setReminders(activeReminders);
        } catch (err) {
            console.error("Error fetching treatments for reminders:", err);
        }
    }, [address]);

    useEffect(() => {
        fetchTreatments();
    }, [fetchTreatments]);

    return (
        <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Bell className="text-emerald-500" size={16} /> Rappels du jour
                </h3>
                <span className="w-6 h-6 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-[10px] font-black">
                    {reminders.length}
                </span>
            </div>

            <div className="space-y-4">
                {reminders.length === 0 ? (
                    <div className="text-center py-6">
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Aucun rappel actif</p>
                    </div>
                ) : (
                    reminders.map(rem => (
                        <div key={rem.id} className="group relative p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-emerald-100 hover:bg-emerald-50 transition-all cursor-pointer">
                            <div className="flex items-start gap-4">
                                <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${
                                    rem.type === "pill" ? "bg-white text-emerald-500" : "bg-white text-blue-500"
                                }`}>
                                    {rem.type === "pill" ? <Pill size={18} /> : <Calendar size={18} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className="text-sm font-black text-slate-800 leading-tight">{rem.title}</p>
                                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-100 px-2 py-1 rounded-md">{rem.time}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tighter">{rem.detail}</p>
                                </div>
                            </div>
                            <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ChevronRight size={14} className="text-emerald-300" />
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="pt-4 border-t border-slate-50">
                <button className="w-full py-3 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">
                    <AlertCircle size={14} /> Gérer mes rappels
                </button>
            </div>
        </div>
    );
}
