"use client";

import React, { useState, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, AppointmentStatus } from "@/lib/contract";
import { ethers, BrowserProvider } from "ethers";
import { Pill, Calendar, Clock, Activity, AlertCircle, CheckCircle2 } from "lucide-react";

interface Treatment {
    id: number;
    patient: string;
    medicine: string;
    dosage: string;
    frequency: string;
    startDate: number;
    endDate: number;
    isActive: boolean;
}

export default function PatientTreatments() {
    const { address } = useWeb3();
    const [treatments, setTreatments] = useState<Treatment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTreatments = async () => {
            if (!address || !window.ethereum) return;
            try {
                const provider = new BrowserProvider((window as any).ethereum);
                const signer = await provider.getSigner();
                const contract = getMediChainContract(signer);
                const data = await contract.getPatientTreatments(address);
                
                const formatted = data.map((t: any) => ({
                    id: Number(t.id),
                    patient: t.patient,
                    medicine: t.medicine,
                    dosage: t.dosage,
                    frequency: t.frequency,
                    startDate: Number(t.startDate),
                    endDate: Number(t.endDate),
                    isActive: t.isActive
                }));
                setTreatments(formatted);
            } catch (err) {
                console.error("Failed to fetch treatments:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTreatments();
    }, [address]);

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Mes Traitements</h2>
                    <p className="text-slate-500">Suivi de vos prescriptions et médicaments en cours.</p>
                </div>
                <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium">
                    <Activity size={16} />
                    {treatments.filter(t => t.isActive).length} Actifs
                </div>
            </div>

            {treatments.length === 0 ? (
                <div className="bg-white/50 backdrop-blur-md border border-slate-200 rounded-3xl p-12 text-center">
                    <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Pill className="text-slate-400" size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-700">Aucun traitement trouvé</h3>
                    <p className="text-slate-500 max-w-xs mx-auto">Vos traitements apparaîtront ici une fois qu'un médecin les aura ajoutés à votre dossier.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {treatments.map((treatment) => (
                        <div key={treatment.id} className="group relative bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
                            <div className="absolute top-6 right-6">
                                {treatment.isActive ? (
                                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                        <CheckCircle2 size={12} /> ACTIF
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">
                                        TERMINÉ
                                    </span>
                                )}
                            </div>
                            
                            <div className="flex items-start gap-4">
                                <div className="bg-emerald-500/10 p-4 rounded-2xl text-emerald-600">
                                    <Pill size={24} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xl font-bold text-slate-800 mb-1">{treatment.medicine}</h4>
                                    <p className="text-slate-500 text-sm flex items-center gap-2 mb-4">
                                        <Clock size={14} /> {treatment.frequency} • {treatment.dosage}
                                    </p>
                                    
                                    <div className="space-y-2 border-t border-slate-50 pt-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-400 flex items-center gap-1"><Calendar size={14}/> Début</span>
                                            <span className="text-slate-700 font-medium">
                                                {new Date(treatment.startDate * 1000).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-400 flex items-center gap-1"><Calendar size={14}/> Fin prévue</span>
                                            <span className="text-slate-700 font-medium">
                                                {new Date(treatment.endDate * 1000).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>

                                    {!treatment.isActive && (
                                        <div className="mt-4 p-3 bg-slate-50 rounded-xl flex items-center gap-2 text-xs text-slate-500 italic">
                                            <AlertCircle size={14} /> Ce traitement est terminé ou a été arrêté.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
