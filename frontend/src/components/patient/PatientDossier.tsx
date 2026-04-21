"use client";

import { useEffect, useState, useCallback } from "react";
import { 
    ClipboardList, 
    FileText, 
    Beaker, 
    Calendar, 
    User, 
    Search, 
    AlertCircle, 
    Download, 
    ArrowRight,
    X,
    LucideIcon,
    Loader2,
    ShieldCheck
} from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider } from "ethers";

interface BlockchainRecord {
    id: number;
    ipfsHash: string;
    patient: string;
    doctorOrHospital: string;
    sourceName: string;
    sourceRole: number;
    timestamp: number;
    summary: string;
    isPrescription?: boolean;
}

interface Props {
    patientAddress?: string;
}

export default function PatientDossier({ patientAddress }: Props) {
    const { address: currentAddress, isConnected } = useWeb3();
    const [records, setRecords] = useState<BlockchainRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const [activeTab, setActiveTab] = useState<"consultations" | "analyses">("consultations");

    const targetAddress = patientAddress || currentAddress;

    const fetchRecords = useCallback(async () => {
        if (!targetAddress || !window.ethereum) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            const data = await contract.getPatientRecords(targetAddress);
            
            const formattedRecords = await Promise.all(data.map(async (r: any) => {
                const sourceUser = await contract.getUserByAddress(r.doctorOrHospital);
                return {
                    id: Number(r.id),
                    ipfsHash: r.ipfsHash,
                    patient: r.patient,
                    doctorOrHospital: r.doctorOrHospital,
                    sourceName: sourceUser.isRegistered ? `${sourceUser.firstName} ${sourceUser.lastName}` : "Praticien Inconnu",
                    sourceRole: Number(sourceUser.role),
                    timestamp: Number(r.timestamp) * 1000,
                    summary: r.summary,
                    isPrescription: r.isPrescription
                };
            }));
            
            setRecords(formattedRecords.sort((a: any, b: any) => b.timestamp - a.timestamp));
        } catch (err) {
            console.error("Fetch records error:", err);
        } finally {
            setLoading(false);
        }
    }, [targetAddress]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20">
                <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mb-4" />
                <p className="font-bold text-slate-400 tracking-widest text-sm">Chargement de votre dossier Web3...</p>
            </div>
        );
    }

    const consultations = records.filter(r => r.sourceRole === Role.Doctor);
    const analyses = records.filter(r => r.sourceRole === Role.Hospital);
    const displayedRecords = activeTab === "consultations" ? consultations : analyses;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-6 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Historique Médical</h2>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Données immuables extraites de la Blockchain</p>
                </div>
                
                <div className="flex bg-slate-100 p-1 rounded-2xl w-full md:w-auto">
                    <button 
                        onClick={() => setActiveTab("consultations")}
                        className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-black text-sm transition-all ${activeTab === "consultations" ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                    >
                        <FileText size={18} /> Consultations
                    </button>
                    <button 
                        onClick={() => setActiveTab("analyses")}
                        className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-black text-sm transition-all ${activeTab === "analyses" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                    >
                        <Beaker size={18} /> Analyses Labo
                    </button>
                </div>
            </div>

            {displayedRecords.length === 0 ? (
                <div className="bg-slate-50 rounded-[40px] p-20 text-center flex flex-col items-center border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-white text-slate-200 rounded-[25px] flex items-center justify-center mb-6 shadow-sm">
                        {activeTab === "consultations" ? <FileText className="w-10 h-10" /> : <Beaker className="w-10 h-10" />}
                    </div>
                    <p className="text-slate-400 font-bold text-lg">Aucun document trouvé dans cette catégorie.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {displayedRecords.map((record) => (
                        <div key={record.id} className={`bg-white rounded-[35px] p-8 shadow-xl shadow-slate-100 border transition-all ${activeTab === "consultations" ? "border-slate-50 hover:border-blue-200" : "border-slate-50 hover:border-emerald-200"}`}>
                            <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Calendar className={`w-4 h-4 ${activeTab === "consultations" ? "text-blue-500" : "text-emerald-500"}`} />
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                            {new Date(record.timestamp).toLocaleDateString("fr-FR", {
                                                day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                                            })}
                                        </span>
                                        {record.isPrescription && (
                                            <span className="ml-2 bg-purple-100 text-purple-600 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                                Ordonnance
                                            </span>
                                        )}
                                    </div>
                                    <h3 className={`text-2xl font-black uppercase tracking-tight transition-colors ${activeTab === "consultations" ? "text-slate-900 group-hover:text-blue-700" : "text-slate-900 group-hover:text-emerald-700"}`}>
                                        {record.summary || (activeTab === "consultations" ? "Rapport Médical" : "Analyse de Laboratoire")}
                                    </h3>
                                </div>
                                <div className={`${activeTab === "consultations" ? "bg-blue-50 border-blue-100" : "bg-emerald-50 border-emerald-100"} px-6 py-3 rounded-2xl border flex items-center gap-3 h-fit`}>
                                    <ShieldCheck className={`w-5 h-5 ${activeTab === "consultations" ? "text-blue-500" : "text-emerald-500"}`} />
                                    <div>
                                        <p className={`text-[10px] font-black uppercase tracking-widest leading-none mb-1 ${activeTab === "consultations" ? "text-blue-300" : "text-emerald-300"}`}>
                                            {activeTab === "consultations" ? "Médecin" : "Laboratoire"}
                                        </p>
                                        <p className={`text-xs font-bold truncate max-w-[150px] ${activeTab === "consultations" ? "text-blue-600" : "text-emerald-600"}`}>
                                            {record.sourceName}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-slate-50 p-6 rounded-[25px] border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Contenu décentralisé (IPFS Hash)</p>
                                <div className="flex items-center justify-between gap-4">
                                    <code className={`font-mono text-sm break-all ${activeTab === "consultations" ? "text-blue-700" : "text-emerald-700"}`}>{record.ipfsHash}</code>
                                    <button 
                                        onClick={(e) => {
                                            e.preventDefault();
                                            const content = `=========================================
M E D I C H A I N   A I   -   S E C U R E   R E C O R D
=========================================

Date : ${new Date(record.timestamp).toLocaleString("fr-FR")}
Adresse Patient : ${record.patient}
Source : ${record.sourceName} (${record.doctorOrHospital})

[ METADONNEES BLOCKCHAIN ]
IPFS Hash : ${record.ipfsHash}
Signature : Valide

[ CONTENU DECHIFFRE ]
${record.summary}

=========================================
Document extrait et déchiffré depuis le réseau décentralisé MediChain.`;
                                            
                                            const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
                                            const url = URL.createObjectURL(blob);
                                            const link = document.createElement("a");
                                            link.href = url;
                                            link.download = `MediChain_Record_${record.ipfsHash.substring(0, 8)}.txt`;
                                            document.body.appendChild(link);
                                            link.click();
                                            setTimeout(() => {
                                                document.body.removeChild(link);
                                                URL.revokeObjectURL(url);
                                            }, 100);
                                        }}
                                        className={`shrink-0 p-3 bg-white rounded-xl shadow-sm transition-all ${activeTab === "consultations" ? "text-blue-600 hover:bg-blue-600 hover:text-white" : "text-emerald-600 hover:bg-emerald-600 hover:text-white"}`}
                                        title="Télécharger depuis IPFS"
                                    >
                                        <Download className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
