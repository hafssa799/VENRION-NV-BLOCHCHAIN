"use client";

import { X, Send, Stethoscope, Pill, Clipboard, Loader2, CheckCircle2, User } from "lucide-react";
import { useState } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { BrowserProvider } from "ethers";

interface Props {
    patient: { address: string, firstName: string, lastName: string } | null;
    onClose: () => void;
    onSuccess: () => void;
}

export default function MedicalRecordForm({ patient, onClose, onSuccess }: Props) {
    const [diagnosis, setDiagnosis] = useState("");
    const [treatment, setTreatment] = useState("");
    const [prescription, setPrescription] = useState("");
    const [sending, setSending] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!patient) return;
        setSending(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);

            const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
            let mockHash = 'Qm';
            for (let i = 0; i < 44; i++) {
                mockHash += chars.charAt(Math.floor(Math.random() * chars.length));
            }

            const summary = `[CONSULTATION] ${diagnosis.substring(0, 50)}...`;
            
            // Add record
            const tx1 = await contract.addRecord(patient.address, mockHash, summary, false);
            await tx1.wait();

            // Add treatment if provided
            if (treatment) {
                const now = Math.floor(Date.now() / 1000);
                const tx2 = await contract.addTreatment(
                    patient.address, 
                    treatment, 
                    prescription || "Selon prescription", 
                    "Journalier", 
                    now, 
                    now + (30 * 24 * 60 * 60)
                );
                await tx2.wait();
            }

            setSuccess(true);
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 2000);
        } catch (err) {
            console.error(err);
        } finally {
            setSending(false);
        }
    };

    if (!patient) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4">
            <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-slide-up">
                <header className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                            <Stethoscope className="text-white" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-800">Nouvelle Consultation</h2>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Patient: {patient.firstName} {patient.lastName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-xl transition-all">
                        <X size={24} />
                    </button>
                </header>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block flex items-center gap-2">
                                <Clipboard size={14} /> Diagnostic & Observations
                            </label>
                            <textarea 
                                required
                                value={diagnosis}
                                onChange={e => setDiagnosis(e.target.value)}
                                className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-blue-300 transition-all font-medium min-h-[100px]"
                                placeholder="Détails du diagnostic..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block flex items-center gap-2">
                                    <Pill size={14} /> Traitement (Optionnel)
                                </label>
                                <input 
                                    value={treatment}
                                    onChange={e => setTreatment(e.target.value)}
                                    className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-blue-300 transition-all font-bold text-slate-700"
                                    placeholder="Médicament principal"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block flex items-center gap-2">
                                    <Clipboard size={14} /> Posologie
                                </label>
                                <input 
                                    value={prescription}
                                    onChange={e => setPrescription(e.target.value)}
                                    className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-blue-300 transition-all font-bold text-slate-700"
                                    placeholder="ex: 1 comprimé 3x/jour"
                                />
                            </div>
                        </div>
                    </div>

                    {success ? (
                        <div className="bg-emerald-50 text-emerald-700 p-6 rounded-3xl flex items-center justify-center gap-3 font-black animate-bounce">
                            <CheckCircle2 size={32} /> Enregistrement Réussi !
                        </div>
                    ) : (
                        <button 
                            type="submit"
                            disabled={sending}
                            className="w-full bg-slate-900 text-white p-5 rounded-[25px] font-black flex items-center justify-center gap-3 hover:bg-blue-600 transition-all shadow-xl shadow-blue-900/10"
                        >
                            {sending ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                            {sending ? "Traitement Blockchain..." : "Ancrer la Consultation"}
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
}
