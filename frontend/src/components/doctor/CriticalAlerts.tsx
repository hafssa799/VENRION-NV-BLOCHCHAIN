"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Database, Link as LinkIcon, Activity } from "lucide-react";

export default function CriticalAlerts() {
    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 flex flex-col h-full bg-gradient-to-br from-white to-blue-50/20">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
                Sécurité Réseau Web3
            </h3>
            
            <div className="space-y-4">
                <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-[2rem] flex items-start gap-4">
                    <div className="p-3 bg-white text-blue-600 rounded-xl shadow-sm">
                        <Database className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Stockage Immuable</p>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed">
                            Toutes les données sont ancrées dans le Smart Contract. Aucune suppression n'est possible.
                        </p>
                    </div>
                </div>

                <div className="p-5 bg-emerald-50/50 border border-emerald-100 rounded-[2rem] flex items-start gap-4">
                    <div className="p-3 bg-white text-emerald-600 rounded-xl shadow-sm">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-1">Confidentialité</p>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed">
                            L'accès aux dossiers est géré par les permissions on-chain du patient.
                        </p>
                    </div>
                </div>

                <div className="p-5 bg-slate-50/50 border border-slate-100 rounded-[2rem] flex items-start gap-4 opacity-50">
                    <div className="p-3 bg-white text-slate-400 rounded-xl shadow-sm">
                        <Activity className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Statut Synchronisation</p>
                        <p className="text-sm font-bold text-slate-500">
                            Connecté au nœud Ethereum local.
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="mt-auto pt-6">
                <div className="bg-slate-900 p-6 rounded-[2rem] text-center">
                    <LinkIcon className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Technologie</p>
                    <p className="text-white font-bold text-xs mt-1">MediChain Decentralized Infrastructure</p>
                </div>
            </div>
        </div>
    );
}
