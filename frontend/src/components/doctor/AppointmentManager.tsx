"use client";

import React, { useState, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, AppointmentStatus } from "@/lib/contract";
import { ethers, BrowserProvider } from "ethers";
import { Calendar, Clock, User, CheckCircle2, XCircle, Plus, Search, Filter } from "lucide-react";

interface Appointment {
    id: number;
    patient: string;
    doctor: string;
    date: number;
    reason: string;
    status: AppointmentStatus;
}

export default function AppointmentManager() {
    const { address } = useWeb3();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newApp, setNewApp] = useState({ patient: "", date: "", reason: "" });

    useEffect(() => {
        const fetchAppointments = async () => {
            if (!address || !window.ethereum) return;
            try {
                const provider = new BrowserProvider((window as any).ethereum);
                const signer = await provider.getSigner();
                const contract = getMediChainContract(signer);
                const data = await contract.getMyAppointments();
                
                const formatted = data.map((app: any) => ({
                    id: Number(app.id),
                    patient: app.patient,
                    doctor: app.doctor,
                    date: Number(app.date),
                    reason: app.reason,
                    status: Number(app.status)
                }));
                setAppointments(formatted);
            } catch (err) {
                console.error("Failed to fetch appointments:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAppointments();
    }, [address]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!window.ethereum) return;
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            
            if (!ethers.isAddress(newApp.patient)) {
                alert("Veuillez entrer une adresse wallet valide (ex: 0x...)");
                return;
            }

            const timestamp = Math.floor(new Date(newApp.date).getTime() / 1000);
            const tx = await contract.createAppointment(newApp.patient, timestamp, newApp.reason);
            await tx.wait();
            
            setIsModalOpen(false);
            window.location.reload();
        } catch (err) {
            console.error("Failed to create appointment:", err);
            alert("Erreur lors de la création du rendez-vous.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Gestion des Rendez-vous</h2>
                    <p className="text-slate-500">Planifiez et suivez vos consultations avec vos patients.</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
                >
                    <Plus size={20} /> Nouveau RDV
                </button>
            </div>

            <div className="bg-white border border-slate-100 rounded-[32px] overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Rechercher un patient ou un motif..." 
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>
                    <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold flex items-center gap-2 hover:bg-slate-50 transition-all">
                        <Filter size={18} /> Filtres
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-slate-400 text-xs uppercase tracking-widest border-b border-slate-50">
                                <th className="px-8 py-5 font-black">Patient</th>
                                <th className="px-8 py-5 font-black">Date & Heure</th>
                                <th className="px-8 py-5 font-black">Motif</th>
                                <th className="px-8 py-5 font-black">Statut</th>
                                <th className="px-8 py-5 font-black text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {appointments.map((app) => (
                                <tr key={app.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold">
                                                {app.patient.slice(2, 4).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">Patient</p>
                                                <p className="text-xs text-slate-400 font-mono">{app.patient.slice(0, 6)}...{app.patient.slice(-4)}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-700">{new Date(app.date * 1000).toLocaleDateString()}</span>
                                            <span className="text-xs text-slate-400">{new Date(app.date * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <p className="text-sm text-slate-600 max-w-[200px] truncate">{app.reason}</p>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                            app.status === AppointmentStatus.Scheduled ? "bg-blue-50 text-blue-600" :
                                            app.status === AppointmentStatus.Completed ? "bg-emerald-50 text-emerald-600" :
                                            "bg-rose-50 text-rose-600"
                                        }`}>
                                            {app.status === AppointmentStatus.Scheduled ? "Programmé" : 
                                             app.status === AppointmentStatus.Completed ? "Terminé" : "Annulé"}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg" title="Marquer comme terminé">
                                                <CheckCircle2 size={18} />
                                            </button>
                                            <button className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg" title="Annuler">
                                                <XCircle size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal for new appointment */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-lg p-10 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-3xl font-black text-slate-800 mb-8">Nouveau RDV</h2>
                        <form onSubmit={handleCreate} className="space-y-6">
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Adresse Wallet Patient</label>
                                <input 
                                    required
                                    type="text" 
                                    value={newApp.patient}
                                    onChange={(e) => setNewApp({...newApp, patient: e.target.value})}
                                    placeholder="0x..." 
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Date et Heure</label>
                                <input 
                                    required
                                    type="datetime-local" 
                                    value={newApp.date}
                                    onChange={(e) => setNewApp({...newApp, date: e.target.value})}
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Motif de consultation</label>
                                <textarea 
                                    required
                                    value={newApp.reason}
                                    onChange={(e) => setNewApp({...newApp, reason: e.target.value})}
                                    rows={3}
                                    placeholder="Description courte..." 
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Annuler</button>
                                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all">Créer le RDV</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
