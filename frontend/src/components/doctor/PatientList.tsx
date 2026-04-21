"use client";

import { useEffect, useState, useCallback } from "react";
import { User, ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider } from "ethers";

interface PatientMetadata {
    address: string;
    firstName: string;
    lastName: string;
    email: string;
    hasAccess: boolean;
}

export default function PatientList({ onSelect, refreshTrigger }: { onSelect: (p: any) => void, refreshTrigger?: number }) {
    const { address: doctorAddress } = useWeb3();
    const [patients, setPatients] = useState<PatientMetadata[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPatients = useCallback(async () => {
        if (!window.ethereum || !doctorAddress) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            const allAddresses: string[] = await contract.getAllUsers();
            
            const patientData: PatientMetadata[] = [];
            for (const addr of allAddresses) {
                const user = await contract.getUserByAddress(addr);
                if (Number(user.role) === Role.Patient) {
                    const hasAccess = await contract.patientToDoctorAccess(addr, doctorAddress);
                    patientData.push({
                        address: addr,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
                        hasAccess: hasAccess
                    });
                }
            }
            setPatients(patientData);
        } catch (err) {
            console.error("Error fetching patients from blockchain:", err);
        } finally {
            setLoading(false);
        }
    }, [doctorAddress]);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients, refreshTrigger]);

    if (loading) {
        return (
            <div className="bg-white rounded-3xl p-12 shadow-xl border border-slate-100 flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
                <p className="text-slate-400 font-bold">Synchronisation avec la Blockchain...</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <h3 className="text-xl font-black text-slate-800">Patients Enregistrés</h3>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-500">
                    {patients.length} Total
                </span>
            </div>
            <div className="divide-y divide-slate-50 max-h-[600px] overflow-y-auto">
                {patients.length > 0 ? patients.map((patient) => (
                    <div 
                        key={patient.address} 
                        className="p-5 hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between group"
                        onClick={() => onSelect(patient)}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${patient.hasAccess ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                                <User className="w-7 h-7" />
                            </div>
                            <div>
                                <p className="font-extrabold text-slate-800 text-lg uppercase tracking-tight">{patient.firstName} {patient.lastName}</p>
                                <p className="text-sm text-slate-500 font-medium">{patient.email}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    {patient.hasAccess ? (
                                        <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100 text-[10px] font-black uppercase tracking-widest">
                                            <ShieldCheck className="w-3 h-3" />
                                            Accès Autorisé
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-600 rounded-md border border-rose-100 text-[10px] font-black uppercase tracking-widest">
                                            <ShieldAlert className="w-3 h-3" />
                                            Accès Restreint
                                        </div>
                                    )}
                                    <code className="text-[9px] text-slate-300 font-mono">{patient.address.slice(0, 14)}...</code>
                                </div>
                            </div>
                        </div>
                        <button className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all ${
                            patient.hasAccess 
                            ? "bg-blue-600 text-white shadow-lg shadow-blue-200 group-hover:scale-105" 
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}>
                            {patient.hasAccess ? "Gérer Dossier" : "Demander Accès"}
                        </button>
                    </div>
                )) : (
                    <div className="p-20 text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mb-6">
                            <User className="w-10 h-10" />
                        </div>
                        <p className="text-slate-400 font-bold text-lg">Aucun patient trouvé sur le réseau.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
