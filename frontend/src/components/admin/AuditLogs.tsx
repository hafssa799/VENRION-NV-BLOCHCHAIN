"use client";

import React, { useState, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { ethers, BrowserProvider } from "ethers";
import { Shield, Clock, User, Activity, ArrowRight, ShieldCheck } from "lucide-react";

interface AuditLog {
    id: number;
    actor: string;
    action: string;
    timestamp: number;
    target: string;
}

export default function AuditLogs() {
    const { address } = useWeb3();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            if (!address || !window.ethereum) return;
            try {
                const provider = new BrowserProvider((window as any).ethereum);
                const contract = getMediChainContract(provider);
                const data = await contract.getAuditLogs();
                
                const formatted = data.map((log: any) => ({
                    id: Number(log.id),
                    actor: log.actor,
                    action: log.action,
                    timestamp: Number(log.timestamp),
                    target: log.target
                })).reverse(); // Newest first
                
                setLogs(formatted);
            } catch (err) {
                console.error("Failed to fetch logs:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchLogs();
    }, [address]);

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Journaux d'Audit</h2>
                    <p className="text-slate-500">Surveillance en temps réel de toutes les actions sur la blockchain.</p>
                </div>
                <div className="bg-slate-100 px-4 py-2 rounded-full text-xs font-bold text-slate-500 flex items-center gap-2">
                    <ShieldCheck size={14} /> IMMUABLE
                </div>
            </div>

            <div className="space-y-4">
                {logs.map((log) => (
                    <div key={log.id} className="bg-white border border-slate-100 rounded-2xl p-5 hover:border-slate-300 transition-all shadow-sm flex flex-col md:flex-row md:items-center gap-4">
                        <div className="bg-slate-50 p-3 rounded-xl text-slate-400">
                            <Clock size={20} />
                        </div>
                        
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="font-black text-slate-800 text-sm uppercase tracking-tight">{log.action}</span>
                                <span className="text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-0.5 rounded">ID #{log.id}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                <span className="flex items-center gap-1"><User size={12} /> Par: {log.actor.slice(0, 8)}...{log.actor.slice(-6)}</span>
                                {log.target !== "0x0000000000000000000000000000000000000000" && (
                                    <span className="flex items-center gap-1"><ArrowRight size={12} /> Cible: {log.target.slice(0, 8)}...{log.target.slice(-6)}</span>
                                )}
                            </div>
                        </div>

                        <div className="text-right">
                            <p className="text-xs font-bold text-slate-400">{new Date(log.timestamp * 1000).toLocaleDateString()}</p>
                            <p className="text-[10px] text-slate-300">{new Date(log.timestamp * 1000).toLocaleTimeString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
