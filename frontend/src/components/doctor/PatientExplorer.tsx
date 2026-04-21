"use client";

import { useState } from "react";
import { Search, Loader2, AlertCircle, ShieldCheck, User, ArrowRight, X } from "lucide-react";
import PatientDossier from "@/components/patient/PatientDossier";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract } from "@/lib/contract";
import { BrowserProvider, isAddress } from "ethers";

interface Props {
    initialAddress?: string;
}

export default function PatientExplorer({ initialAddress }: Props) {
    const { address: doctorAddress } = useWeb3();
    const [searchTerm, setSearchTerm] = useState(initialAddress || "");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [showDossier, setShowDossier] = useState(!!initialAddress);

    const handleSearch = useCallback(async (addressToSearch?: string) => {
        const term = addressToSearch || searchTerm;
        if (!term) return;
        
        setError("");
        setResults([]);
        setSelectedPatient(null);
        setShowDossier(false);

        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);

            if (isAddress(term)) {
                // Direct search by address
                const user = await contract.getUserByAddress(term);
                if (user.isRegistered && Number(user.role) === 4) {
                    const hasAccess = await contract.patientToDoctorAccess(term, doctorAddress);
                    const p = { address: term, firstName: user.firstName, lastName: user.lastName, hasAccess };
                    setResults([p]);
                    setSelectedPatient(p);
                    if (hasAccess && addressToSearch) setShowDossier(true);
                } else {
                    setError("Aucun patient trouvé à cette adresse.");
                }
            } else {
                // Search by Name
                const allAddresses = await contract.getAllUsers();
                const matches = [];
                for (const addr of allAddresses) {
                    const user = await contract.getUserByAddress(addr);
                    if (Number(user.role) === 4) {
                        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
                        if (fullName.includes(term.toLowerCase())) {
                            const hasAccess = await contract.patientToDoctorAccess(addr, doctorAddress);
                            matches.push({ address: addr, firstName: user.firstName, lastName: user.lastName, hasAccess });
                        }
                    }
                }
                setResults(matches);
                if (matches.length === 0) setError("Aucun patient trouvé avec ce nom.");
            }
        } catch (err) {
            console.error(err);
            setError("Erreur lors de la recherche sur la blockchain.");
        } finally {
            setLoading(false);
        }
    }, [searchTerm, doctorAddress]);

    useEffect(() => {
        if (initialAddress) {
            handleSearch(initialAddress);
        }
    }, [initialAddress, handleSearch]);

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="bg-slate-900 text-white p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
                <div className="z-10 relative">
                    <h3 className="text-2xl font-black mb-2 flex items-center gap-3">
                        <Search className="text-blue-400" /> Explorateur de Dossiers
                    </h3>
                    <p className="text-slate-400 text-sm mb-8">Recherchez un patient par son **Nom** ou son **Adresse Blockchain**.</p>
                    
                    <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex gap-4">
                        <div className="relative flex-1">
                            <input 
                                type="text" 
                                placeholder="Nom du patient ou Adresse (0x...)" 
                                className="w-full bg-white/10 border border-white/10 p-5 rounded-2xl outline-none focus:border-blue-500 transition-all font-bold"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                            {loading && <Loader2 className="absolute right-4 top-5 animate-spin text-blue-400" />}
                        </div>
                        <button 
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-500 px-8 py-5 rounded-2xl font-black transition-all shadow-xl shadow-blue-900/40"
                        >
                            Rechercher
                        </button>
                    </form>
                    {error && <p className="text-rose-400 text-xs font-bold mt-4 flex items-center gap-2 animate-pulse"><AlertCircle size={14} /> {error}</p>}
                </div>
            </div>

            {results.length > 0 && !showDossier && (
                <div className="grid grid-cols-1 gap-4 animate-slide-up">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest ml-4">{results.length} Résultat(s) trouvé(s)</p>
                    {results.map(p => (
                        <div key={p.address} className="bg-white rounded-[30px] border border-slate-100 p-6 flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400"><User /></div>
                                <div>
                                    <h4 className="font-black text-slate-800">{p.firstName} {p.lastName}</h4>
                                    <p className="text-[10px] font-mono text-slate-400">{p.address}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => { setSelectedPatient(p); setShowDossier(true); }}
                                className="px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2"
                            >
                                Sélectionner <ArrowRight size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {selectedPatient && showDossier && (
                <div className="bg-white rounded-[40px] border border-slate-100 p-10 shadow-xl animate-slide-up relative">
                    <button 
                        onClick={() => setShowDossier(false)}
                        className="absolute right-8 top-8 p-3 text-slate-300 hover:text-rose-500 transition-all"
                    >
                        <X size={24} />
                    </button>
                    
                    <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 shadow-inner">
                                <User size={40} />
                            </div>
                            <div>
                                <h4 className="text-3xl font-black text-slate-800">{selectedPatient.firstName} {selectedPatient.lastName}</h4>
                                <p className="text-slate-400 font-mono text-sm">{selectedPatient.address}</p>
                            </div>
                        </div>

                        {!selectedPatient.hasAccess && (
                            <div className="bg-rose-50 text-rose-600 p-6 rounded-3xl border border-rose-100 flex flex-col items-center gap-2 max-w-xs text-center">
                                <AlertCircle size={24} />
                                <p className="text-xs font-black uppercase tracking-widest leading-tight">Accès Refusé</p>
                                <p className="text-[10px] font-bold opacity-70">Vous n'avez pas encore l'autorisation de consulter ce dossier. Le patient doit vous accorder l'accès.</p>
                            </div>
                        )}
                    </div>

                    {selectedPatient.hasAccess && (
                        <div className="pt-12 border-t border-slate-100">
                            <PatientDossier patientAddress={selectedPatient.address} />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
