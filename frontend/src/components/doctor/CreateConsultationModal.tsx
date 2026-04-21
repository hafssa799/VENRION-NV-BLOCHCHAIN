"use client";

import { useState } from "react";
import { X, Send, ClipboardPen, Loader2, BrainCircuit, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { BrowserProvider } from "ethers";
import { getMediChainContract } from "@/lib/contract";

interface Patient {
    address: string;
    firstName: string;
    lastName: string;
    email: string;
}

export default function CreateConsultationModal({ 
    patient, 
    onClose, 
    onSuccess 
}: { 
    patient: Patient; 
    onClose: () => void; 
    onSuccess: () => void;
}) {
    const [notes, setNotes] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [prescription, setPrescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [blockchainData, setBlockchainData] = useState<{ txHash: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);

            // In a real scenario, we'd upload 'notes' and 'prescription' to IPFS here
            // For now, we'll store a mock IPFS hash and the 'diagnosis' in the summary
            const mockIpfsHash = "Qm" + Math.random().toString(16).slice(2, 46);
            const summary = `DIAGNOSTIC: ${diagnosis}`;

            const tx = await contract.addRecord(patient.address, mockIpfsHash, summary);
            await tx.wait();

            setBlockchainData({ txHash: tx.hash });
            onSuccess();
        } catch (err: any) {
            console.error("Blockchain Consultation Error:", err);
            alert("Erreur: " + (err.reason || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[150] p-4 animate-fade-in">
            <div className="bg-white rounded-[40px] shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-slide-up">
                <div className={`p-8 border-b ${blockchainData ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-50'} flex justify-between items-center`}>
                    <div className="flex items-center gap-4">
                        {blockchainData ? (
                            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                        ) : (
                            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                                <ClipboardPen className="w-6 h-6" />
                            </div>
                        )}
                        <div>
                            <h2 className="text-2xl font-black text-slate-800">
                                {blockchainData ? 'Transaction Réussie' : 'Consultation Web3'}
                            </h2>
                            <p className="text-slate-500 font-bold">
                                Patient: {patient.firstName} {patient.lastName}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 bg-white text-slate-400 hover:text-slate-600 rounded-2xl shadow-sm transition-all border border-slate-100 hover:rotate-90">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                {blockchainData ? (
                    <div className="p-8 space-y-6 text-center animate-fade-in">
                        <div className="bg-emerald-50 border-2 border-emerald-100 p-8 rounded-[2rem]">
                            <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                            <h3 className="text-xl font-black text-emerald-700 uppercase tracking-widest mb-2">Immuabilité Garantie</h3>
                            <p className="text-slate-700 font-medium mb-4">Le diagnostic a été ancré sur la blockchain.</p>
                            <code className="bg-white px-4 py-2 rounded-xl text-[10px] text-slate-400 font-mono block break-all border border-emerald-100">
                                TX: {blockchainData.txHash}
                            </code>
                        </div>
                        <button 
                            onClick={onClose}
                            className="w-full py-4 rounded-2xl text-white font-black shadow-xl bg-emerald-600 shadow-emerald-200 hover:opacity-90 transition-all"
                        >
                            Terminer
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">
                        <div className="space-y-1">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Notes Cliniques (IPFS)</label>
                            <textarea 
                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl min-h-[100px] focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-800 focus:bg-white"
                                placeholder="Détails de l'examen..."
                                required
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Sommaire / Diagnostic</label>
                            <input 
                                type="text"
                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-800 focus:bg-white"
                                placeholder="Titre du rapport..."
                                required
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-black text-blue-400 uppercase tracking-widest ml-1">Ordonnance Blockchain</label>
                            <textarea 
                                className="w-full bg-blue-50/30 border border-blue-100 p-4 rounded-2xl min-h-[100px] focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-800 focus:bg-white"
                                placeholder="Traitements..."
                                required
                                value={prescription}
                                onChange={(e) => setPrescription(e.target.value)}
                            />
                        </div>

                        <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            <p className="text-[10px] text-amber-700 font-bold leading-relaxed">
                                ATTENTION: Cette action génère une transaction sur la blockchain qui ne pourra pas être supprimée ou modifiée.
                            </p>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl text-lg shadow-xl shadow-blue-200 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-95"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    Signer et Enregistrer
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
