"use client";

import React, { useState, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, AppointmentStatus } from "@/lib/contract";
import { ethers, BrowserProvider } from "ethers";
import { Calendar, Clock, MapPin, User, CheckCircle2, XCircle, AlertCircle, Plus } from "lucide-react";

interface Appointment {
    id: number;
    patient: string;
    doctor: string;
    date: number;
    reason: string;
    status: AppointmentStatus;
}

export default function PatientAppointments() {
    const { address } = useWeb3();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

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
                
                // Sort by date (nearest first)
                formatted.sort((a: any, b: any) => a.date - b.date);
                setAppointments(formatted);
            } catch (err) {
                console.error("Failed to fetch appointments:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAppointments();
    }, [address]);

    const getStatusStyle = (status: AppointmentStatus) => {
        switch (status) {
            case AppointmentStatus.Scheduled:
                return "bg-blue-50 text-blue-600 border-blue-100";
            case AppointmentStatus.Completed:
                return "bg-emerald-50 text-emerald-600 border-emerald-100";
            case AppointmentStatus.Cancelled:
                return "bg-rose-50 text-rose-600 border-rose-100";
            default:
                return "bg-slate-50 text-slate-600 border-slate-100";
        }
    };

    const getStatusText = (status: AppointmentStatus) => {
        switch (status) {
            case AppointmentStatus.Scheduled: return "Confirmé";
            case AppointmentStatus.Completed: return "Terminé";
            case AppointmentStatus.Cancelled: return "Annulé";
            default: return "Inconnu";
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Mes Rendez-vous</h2>
                    <p className="text-slate-500">Gérez vos consultations à venir avec vos professionnels de santé.</p>
                </div>
            </div>

            {appointments.length === 0 ? (
                <div className="bg-white/50 backdrop-blur-md border border-slate-200 rounded-3xl p-12 text-center">
                    <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar className="text-slate-400" size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-700">Aucun rendez-vous</h3>
                    <p className="text-slate-500 max-w-xs mx-auto">Vous n'avez pas encore de rendez-vous programmé. Contactez un médecin pour une consultation.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {appointments.map((app) => (
                        <div key={app.id} className="bg-white border border-slate-100 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-5">
                                <div className="bg-indigo-500/10 p-4 rounded-xl text-indigo-600 flex flex-col items-center justify-center min-w-[70px]">
                                    <span className="text-xs font-bold uppercase">{new Date(app.date * 1000).toLocaleDateString('fr-FR', { month: 'short' })}</span>
                                    <span className="text-xl font-black">{new Date(app.date * 1000).getDate()}</span>
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-slate-800">{app.reason}</h4>
                                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-1 text-sm text-slate-500">
                                        <span className="flex items-center gap-1.5"><User size={14} /> Dr. {app.doctor.slice(0, 6)}...{app.doctor.slice(-4)}</span>
                                        <span className="flex items-center gap-1.5"><Clock size={14} /> {new Date(app.date * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 self-end md:self-center">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(app.status)}`}>
                                    {getStatusText(app.status)}
                                </span>
                                {app.status === AppointmentStatus.Scheduled && (
                                    <button className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Annuler le rendez-vous">
                                        <XCircle size={20} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
