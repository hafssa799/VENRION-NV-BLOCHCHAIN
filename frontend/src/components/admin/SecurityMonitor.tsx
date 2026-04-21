"use client";

import { Shield, Lock, Eye, AlertTriangle, ShieldCheck, Database, Zap } from "lucide-react";
import { useState, useEffect } from "react";

export default function SecurityMonitor() {
    const [logs, setLogs] = useState([
        { id: 1, event: "Connexion Admin", user: "0xf39...2266", status: "success", time: "À l'instant" },
        { id: 2, event: "Appel Contrat: registerDoctor", user: "0xf39...2266", status: "success", time: "Il y a 5 min" },
        { id: 3, event: "Tentative d'accès non autorisé", user: "0x709...79C8", status: "warning", time: "Il y a 12 min" },
        { id: 4, event: "Synchronisation Nœud", user: "System", status: "info", time: "Il y a 20 min" },
    ]);

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatusCard 
                    icon={ShieldCheck} 
                    label="Protection Réseau" 
                    value="Active" 
                    color="text-emerald-500" 
                    bg="bg-emerald-50" 
                />
                <StatusCard 
                    icon={Lock} 
                    label="Chiffrement" 
                    value="AES-256" 
                    color="text-blue-500" 
                    bg="bg-blue-50" 
                />
                <StatusCard 
                    icon={Zap} 
                    label="Latence Nœud" 
                    value="12ms" 
                    color="text-purple-500" 
                    bg="bg-purple-50" 
                />
            </div>

            <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                        <Eye className="text-purple-600" /> Logs de Sécurité Temps Réel
                    </h3>
                    <span className="flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 text-emerald-600 rounded-full text-xs font-black uppercase tracking-widest">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Live Monitor
                    </span>
                </div>
                <div className="p-8">
                    <div className="space-y-4">
                        {logs.map(log => (
                            <div key={log.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        log.status === "success" ? "bg-emerald-100 text-emerald-600" :
                                        log.status === "warning" ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
                                    }`}>
                                        {log.status === "warning" ? <AlertTriangle size={18} /> : <Shield size={18} />}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 text-sm">{log.event}</p>
                                        <p className="text-xs text-slate-400 font-mono">{log.user}</p>
                                    </div>
                                </div>
                                <span className="text-xs font-bold text-slate-400">{log.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatusCard({ icon: Icon, label, value, color, bg }: any) {
    return (
        <div className={`p-8 rounded-[35px] ${bg} border border-white flex flex-col items-center text-center shadow-sm`}>
            <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mb-4 shadow-inner`}>
                <Icon className={color} size={28} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-2xl font-black ${color}`}>{value}</p>
        </div>
    );
}
