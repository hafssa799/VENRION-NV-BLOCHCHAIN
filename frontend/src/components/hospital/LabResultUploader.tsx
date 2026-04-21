"use client";

import { Beaker, Search, Send, FileUp, Loader2, CheckCircle2, User, TestTube } from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider } from "ethers";

export default function LabResultUploader() {
    const { address } = useWeb3();
    const [patients, setPatients] = useState<any[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [success, setSuccess] = useState(false);
    const [analysisType, setAnalysisType] = useState("Sanguine");
    const [result, setResult] = useState("");

    const fetchPatients = useCallback(async () => {
        if (!window.ethereum) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            const addrs = await contract.getAllUsers();
            const list = [];
            for (const a of addrs) {
                const u = await contract.getUserByAddress(a);
                if (Number(u.role) === Role.Patient) {
                    list.push({ address: a, firstName: u.firstName, lastName: u.lastName });
                }
            }
            setPatients(list);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchPatients(); }, [fetchPatients]);

    const handleSend = async () => {
        if (!selectedPatient || !result) {
            alert("Veuillez sélectionner un patient et saisir un résultat.");
            return;
        }
        setSending(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            
            // Generate a strictly valid 46-character mock IPFS hash (CIDv0)
            const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
            let mockHash = 'Qm';
            for (let i = 0; i < 44; i++) {
                mockHash += chars.charAt(Math.floor(Math.random() * chars.length));
            }

            const summary = `[LABO] Analyse ${analysisType}: ${result.substring(0, 30)}...`;
            
            console.log("Sending to blockchain:", {
                patient: selectedPatient.address,
                hash: mockHash,
                summary,
                isPrescription: false
            });

            const tx = await contract.addRecord(selectedPatient.address, mockHash, summary, false);
            console.log("Transaction hash:", tx.hash);
            await tx.wait();
            
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
            setResult("");
            setSelectedPatient(null);
            alert("Analyse enregistrée avec succès !");
        } catch (err: any) { 
            console.error("Blockchain Error:", err);
            alert(`Erreur : ${err.reason || err.message || "Une erreur inconnue est survenue"}`);
        }
        finally { setSending(false); }
    };

    const filtered = patients.filter(p => 
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        p.address.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm p-8">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center">
                        <TestTube className="text-teal-600" size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-800">Transmission de Résultats</h3>
                        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Interface Laboratoire Certifiée</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">1. Sélectionner le Patient</label>
                            <div className="relative">
                                <input 
                                    type="text" 
                                    placeholder="Nom ou Adresse 0x..." 
                                    className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-teal-300 transition-all"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                                <Search className="absolute right-4 top-4 text-slate-300" />
                            </div>
                        </div>

                        <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                            {loading ? <p className="text-center py-10 text-slate-400">Chargement...</p> :
                             filtered.map(p => (
                                <button 
                                    key={p.address}
                                    onClick={() => setSelectedPatient(p)}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                                        selectedPatient?.address === p.address ? "border-teal-500 bg-teal-50" : "border-transparent bg-slate-50 hover:bg-slate-100"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                                            <User size={14} className="text-slate-400" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-slate-800 text-sm">{p.firstName} {p.lastName}</p>
                                            <p className="text-[10px] text-slate-400 font-mono">{p.address.slice(0, 10)}...</p>
                                        </div>
                                    </div>
                                    {selectedPatient?.address === p.address && <CheckCircle2 className="text-teal-500" size={18} />}
                                </button>
                             ))
                            }
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">2. Détails de l'Analyse</label>
                            <select 
                                value={analysisType}
                                onChange={e => setAnalysisType(e.target.value)}
                                className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none mb-4 font-bold text-slate-700"
                            >
                                <option>Sanguine</option>
                                <option>Scanner / IRM</option>
                                <option>Urinaire</option>
                                <option>Biopsie</option>
                            </select>
                            <textarea 
                                rows={5}
                                placeholder="Résultats et conclusions..."
                                className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-teal-300 transition-all font-medium"
                                value={result}
                                onChange={e => setResult(e.target.value)}
                            />
                        </div>

                        {success && (
                            <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl flex items-center gap-3 font-bold animate-bounce">
                                <CheckCircle2 /> Données ancrées sur la Blockchain !
                            </div>
                        )}

                        <button 
                            onClick={handleSend}
                            disabled={!selectedPatient || !result || sending}
                            className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-teal-600 transition-all disabled:opacity-50 shadow-xl"
                        >
                            {sending ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                            {sending ? "Transmission en cours..." : "Transmettre au Patient"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
