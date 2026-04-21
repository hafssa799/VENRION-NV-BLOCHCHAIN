"use client";

import React, { useState, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { ethers, BrowserProvider } from "ethers";
import { BarChart3, Users, FileText, Calendar, Activity, Zap, Shield, TrendingUp } from "lucide-react";

export default function SystemReports() {
    const { address } = useWeb3();
    const [stats, setStats] = useState({ users: 0, records: 0, appointments: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!address || !window.ethereum) return;
            try {
                const provider = new BrowserProvider((window as any).ethereum);
                const contract = getMediChainContract(provider);
                const [users, records, apps] = await contract.getSystemStats();
                
                setStats({
                    users: Number(users),
                    records: Number(records),
                    appointments: Number(apps)
                });
            } catch (err) {
                console.error("Failed to fetch stats:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
    }, [address]);

    if (isLoading) {
        return <div className="animate-pulse flex space-x-4 p-8">...</div>;
    }

    const cards = [
        { title: "Utilisateurs", value: stats.users, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
        { title: "Documents IPFS", value: stats.records, icon: FileText, color: "text-emerald-600", bg: "bg-emerald-50" },
        { title: "Rendez-vous", value: stats.appointments, icon: Calendar, color: "text-amber-600", bg: "bg-amber-50" },
        { title: "Transactions", value: stats.records + stats.users + stats.appointments, icon: Zap, color: "text-purple-600", bg: "bg-purple-50" },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Rapports Système</h2>
                    <p className="text-slate-500">Statistiques globales et performance de la plateforme.</p>
                </div>
                <div className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                    <TrendingUp size={16} /> LIVE
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card, i) => (
                    <div key={i} className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`${card.bg} ${card.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-6`}>
                            <card.icon size={28} />
                        </div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{card.title}</p>
                        <h4 className="text-4xl font-black text-slate-800">{card.value}</h4>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-slate-900 rounded-[40px] p-10 text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-2xl font-bold mb-4">Santé du Réseau</h3>
                        <div className="flex items-center gap-4 mb-8">
                            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full w-[95%] bg-emerald-400"></div>
                            </div>
                            <span className="font-bold text-emerald-400">95% Optimisé</span>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                <p className="text-xs text-white/40 uppercase mb-1">Temps de réponse</p>
                                <p className="text-xl font-bold">1.2s</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                <p className="text-xs text-white/40 uppercase mb-1">Uptime</p>
                                <p className="text-xl font-bold">99.9%</p>
                            </div>
                        </div>
                    </div>
                    <Activity className="absolute -right-20 -bottom-20 text-white/5" size={300} />
                </div>

                <div className="bg-white border border-slate-100 rounded-[40px] p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                            <Shield size={24} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Sécurité Blockchain</h3>
                    </div>
                    <p className="text-slate-500 leading-relaxed mb-8">
                        Toutes les données sensibles sont hachées et stockées sur le ledger. Les documents volumineux sont décentralisés via IPFS pour garantir une intégrité totale et une disponibilité permanente.
                    </p>
                    <button className="w-full py-4 border-2 border-slate-100 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                        Vérifier l'intégrité <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}

const ArrowRight = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
);
