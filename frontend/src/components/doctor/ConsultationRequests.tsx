"use client";

import { useEffect, useState, useCallback } from "react";
import { Clock, UserCheck, UserX, Loader2, MessageSquare, Check, X } from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, RequestStatus } from "@/lib/contract";
import { BrowserProvider } from "ethers";

interface Request {
    id: number;
    patient: string;
    patientName: string;
    status: number;
    timestamp: number;
}

export default function ConsultationRequests() {
    const { address: doctorAddress } = useWeb3();
    const [requests, setRequests] = useState<Request[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    const fetchRequests = useCallback(async () => {
        if (!window.ethereum || !doctorAddress) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            const data = await contract.getMyRequests();
            
            const formatted: Request[] = [];
            for (const r of data) {
                // Get patient name
                const user = await contract.getUserByAddress(r.patient);
                formatted.push({
                    id: Number(r.id),
                    patient: r.patient,
                    patientName: `${user.firstName} ${user.lastName}`,
                    status: Number(r.status),
                    timestamp: Number(r.timestamp) * 1000
                });
            }
            // Only show pending requests
            setRequests(formatted.filter(r => r.status === RequestStatus.Pending));
        } catch (err) {
            console.error("Error fetching requests:", err);
        } finally {
            setLoading(false);
        }
    }, [doctorAddress]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleUpdateStatus = async (requestId: number, newStatus: RequestStatus) => {
        setActionLoading(requestId);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            
            const tx = await contract.updateRequestStatus(requestId, newStatus);
            await tx.wait();
            
            // Remove from list
            setRequests(prev => prev.filter(r => r.id !== requestId));
        } catch (err: any) {
            console.error("Status update error:", err);
            alert("Erreur: " + (err.reason || err.message));
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return null;

    if (requests.length === 0) return null;

    return (
        <div className="bg-white rounded-3xl shadow-xl border border-blue-100 overflow-hidden animate-slide-up">
            <div className="p-6 bg-blue-600 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5" />
                    <h3 className="font-extrabold text-lg">Demandes de Consultation</h3>
                </div>
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-black">
                    {requests.length} NOUVELLE(S)
                </span>
            </div>
            <div className="p-4 space-y-4 max-h-[300px] overflow-y-auto">
                {requests.map((req) => (
                    <div key={req.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200">
                                <Clock className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <p className="font-black text-slate-800 text-sm">{req.patientName}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Demande d'accès</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            {actionLoading === req.id ? (
                                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                            ) : (
                                <>
                                    <button 
                                        onClick={() => handleUpdateStatus(req.id, RequestStatus.Rejected)}
                                        className="p-2 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors"
                                        title="Refuser"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                    <button 
                                        onClick={() => handleUpdateStatus(req.id, RequestStatus.Accepted)}
                                        className="p-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg shadow-md transition-all scale-105"
                                        title="Accepter"
                                    >
                                        <Check className="w-5 h-5" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
