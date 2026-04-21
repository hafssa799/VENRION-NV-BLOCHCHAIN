"use client";

import { useState } from "react";
import { X, User, Mail, Shield, Check, Loader2, Wallet } from "lucide-react";
import { BrowserProvider } from "ethers";
import { getMediChainContract, Role } from "@/lib/contract";

export default function AdminCreateUserModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        web3_address: "",
        role: "Doctor"
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.web3_address.startsWith("0x") || formData.web3_address.length !== 42) {
            setError("Adresse Ethereum invalide.");
            return;
        }
        
        setLoading(true);
        setError("");
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);

            let tx;
            if (formData.role === "Doctor") {
                tx = await contract.registerDoctor(
                    formData.web3_address, 
                    formData.first_name, 
                    formData.last_name, 
                    formData.email
                );
            } else if (formData.role === "Hospital") {
                tx = await contract.registerHospital(
                    formData.web3_address,
                    formData.first_name,
                    "Hôpital",
                    formData.email
                );
            } else {
                setError("Seuls les Médecins et Hôpitaux peuvent être enregistrés par l'administrateur.");
                setLoading(false);
                return;
            }

            await tx.wait();
            onSuccess();
        } catch (err: any) {
            console.error("Blockchain Registration Error:", err);
            setError(err.reason || err.message || "Erreur lors de la transaction.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-[50px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 flex flex-col md:flex-row animate-slide-up">
                {/* Left Side: Info */}
                <div className="md:w-1/3 bg-purple-600 text-white p-10 flex flex-col justify-between">
                    <div>
                        <Shield className="w-12 h-12 mb-6" />
                        <h2 className="text-3xl font-black leading-tight">Enregistrement Blockchain</h2>
                        <p className="text-purple-100 mt-4 text-sm font-medium">Inscrivez un nouveau nœud (Médecin ou Hôpital) directement dans le Smart Contract.</p>
                    </div>
                </div>

                {/* Right Side: Form */}
                <form onSubmit={handleSubmit} className="md:w-2/3 p-10 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Nouveau Nœud Réseau</span>
                        <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {error && <p className="bg-rose-50 text-rose-500 p-4 rounded-2xl text-xs font-bold border border-rose-100">{error}</p>}

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-500 uppercase ml-1">Adresse Wallet (0x...)</label>
                        <div className="relative">
                            <Wallet className="absolute left-4 top-4 text-slate-300 w-4 h-4" />
                            <input 
                                required
                                className="w-full bg-slate-50 border-2 border-slate-100 p-4 pl-11 rounded-2xl outline-none font-bold text-slate-800 focus:border-purple-300"
                                placeholder="0x..."
                                value={formData.web3_address}
                                onChange={v => setFormData({...formData, web3_address: v.target.value})}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <InputGroup label="Nom / Prénom" value={formData.first_name} onChange={v => setFormData({...formData, first_name: v})} icon={<User className="w-4 h-4" />} />
                        {formData.role === "Doctor" ? (
                             <InputGroup label="Nom de famille" value={formData.last_name} onChange={v => setFormData({...formData, last_name: v})} icon={<User className="w-4 h-4" />} />
                        ) : <div className="p-4 bg-slate-50 rounded-2xl flex items-center text-xs text-slate-400 font-bold uppercase">N/A</div>}
                    </div>

                    <InputGroup label="Email Contact" type="email" value={formData.email} onChange={v => setFormData({...formData, email: v})} icon={<Mail className="w-4 h-4" />} />
                    
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-500 uppercase ml-1">Rôle Nœud</label>
                        <select 
                            className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold text-slate-800 appearance-none focus:border-purple-300"
                            value={formData.role}
                            onChange={(e) => setFormData({...formData, role: e.target.value})}
                        >
                            <option value="Doctor">Médecin</option>
                            <option value="Hospital">Hôpital</option>
                        </select>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-slate-900 text-white p-5 rounded-[25px] font-black shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Signer l'enregistrement"}
                    </button>
                    
                    <p className="text-[10px] text-slate-400 font-medium text-center">
                        L'administrateur doit signer la transaction avec son propre wallet MetaMask.
                    </p>
                </form>
            </div>
        </div>
    );
}

function InputGroup({ label, value, onChange, type = "text", icon }: { label: string, value: string, onChange: (v: string) => void, type?: string, icon: any }) {
    return (
        <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase ml-1">{label}</label>
            <div className="relative">
                <div className="absolute left-4 top-4 text-slate-300">{icon}</div>
                <input 
                    type={type} 
                    required
                    className="w-full bg-slate-50 border-2 border-slate-100 p-4 pl-11 rounded-2xl outline-none font-bold text-slate-800 focus:border-purple-300"
                    placeholder={`${label}...`}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        </div>
    );
}
