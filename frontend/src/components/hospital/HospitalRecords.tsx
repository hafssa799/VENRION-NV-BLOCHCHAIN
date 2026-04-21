"use client";

import React, { useState, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { ethers, BrowserProvider } from "ethers";
import { FilePlus, Microscope, Search, Filter, CheckCircle, AlertCircle, FileText, UploadCloud } from "lucide-react";

export default function HospitalRecords() {
    const { address } = useWeb3();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newRecord, setNewRecord] = useState({ patient: "", diagnosis: "", treatments: "", ipfsHash: "" });
    const [isLoading, setIsLoading] = useState(false);

    const handleAddRecord = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!window.ethereum) return;
        setIsLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            
            // Mocking IPFS hash if empty
            const finalHash = newRecord.ipfsHash || "Qm" + Math.random().toString(36).substring(2, 15);
            
            const summary = `[ANALYSE] ${newRecord.diagnosis}: ${newRecord.treatments}`;
            
            const tx = await contract.addRecord(
                newRecord.patient, 
                finalHash,
                summary,
                false // _isPrescription
            );
            await tx.wait();
            
            setIsModalOpen(false);
            setNewRecord({ patient: "", diagnosis: "", treatments: "", ipfsHash: "" });
            alert("Dossier ajouté avec succès sur la blockchain !");
        } catch (err: any) {
            console.error("Failed to add record:", err);
            alert(`Erreur : ${err.reason || err.message || "Erreur lors de l'ajout du dossier."}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Gestion des Dossiers Hospitaliers</h2>
                    <p className="text-slate-500">Ajoutez des rapports cliniques et des résultats d'analyses.</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-[2rem] font-black flex items-center gap-3 transition-all shadow-xl shadow-emerald-900/10"
                >
                    <FilePlus size={24} /> Nouveau Rapport
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border border-slate-100 rounded-[40px] p-10 flex flex-col items-center justify-center text-center space-y-6 shadow-sm border-dashed border-2">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                        <Microscope size={40} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">Analyses de Laboratoire</h3>
                        <p className="text-slate-500 max-w-xs mx-auto mt-2">Importez les résultats d'analyses sanguines et d'imagerie directement dans le dossier patient.</p>
                    </div>
                    <button className="px-6 py-3 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-900 transition-all">
                        Connecter Automate
                    </button>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[40px] p-10 text-white shadow-xl shadow-emerald-200">
                    <UploadCloud className="mb-6 opacity-50" size={48} />
                    <h3 className="text-2xl font-black mb-2">Synchronisation IPFS</h3>
                    <p className="text-emerald-100 leading-relaxed mb-8">Les fichiers sont stockés de manière distribuée. Seul le hash est enregistré sur la blockchain pour une confidentialité optimale.</p>
                    <div className="flex items-center gap-2 text-xs font-bold bg-white/10 px-4 py-2 rounded-lg w-fit">
                        <CheckCircle size={14} /> NOEUDS ACTIFS: 12
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-2xl p-12 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-4xl font-black text-slate-800 mb-8">Ajouter un Rapport</h2>
                        <form onSubmit={handleAddRecord} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Wallet Patient</label>
                                    <input 
                                        required
                                        type="text" 
                                        value={newRecord.patient}
                                        onChange={(e) => setNewRecord({...newRecord, patient: e.target.value})}
                                        placeholder="0x..." 
                                        className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none transition-all font-mono text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Hash IPFS (Optionnel)</label>
                                    <input 
                                        type="text" 
                                        value={newRecord.ipfsHash}
                                        onChange={(e) => setNewRecord({...newRecord, ipfsHash: e.target.value})}
                                        placeholder="Qm..." 
                                        className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none transition-all font-mono text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Diagnostic / Type d'analyse</label>
                                <input 
                                    required
                                    type="text" 
                                    value={newRecord.diagnosis}
                                    onChange={(e) => setNewRecord({...newRecord, diagnosis: e.target.value})}
                                    placeholder="Ex: Analyse de sang, IRM, Consultation générale" 
                                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none transition-all font-bold"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Observations / Résultats</label>
                                <textarea 
                                    required
                                    value={newRecord.treatments}
                                    onChange={(e) => setNewRecord({...newRecord, treatments: e.target.value})}
                                    rows={4}
                                    placeholder="Détails cliniques..." 
                                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none transition-all resize-none font-medium"
                                />
                            </div>
                            <div className="flex gap-4 pt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 text-slate-500 font-bold hover:bg-slate-50 rounded-[2rem] transition-all">Annuler</button>
                                <button 
                                    type="submit" 
                                    disabled={isLoading}
                                    className="flex-1 py-5 bg-emerald-600 text-white rounded-[2rem] font-black shadow-2xl shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {isLoading ? <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span> : <><FileText size={20} /> Enregistrer sur la Chain</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
