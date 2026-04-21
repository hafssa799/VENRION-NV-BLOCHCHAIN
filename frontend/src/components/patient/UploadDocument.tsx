"use client";

import { useState } from "react";
import { FileUp, Loader2, CheckCircle2, ShieldCheck, Globe, X, Send } from "lucide-react";
import { BrowserProvider } from "ethers";
import { getMediChainContract } from "@/lib/contract";
import { useWeb3 } from "@/context/Web3Context";

export default function UploadDocument({ onSuccess }: { onSuccess: () => void }) {
    const { address } = useWeb3();
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState<"idle" | "encrypting" | "ipfs" | "blockchain" | "success">("idle");
    const [isOpen, setIsOpen] = useState(false);
    const [txHash, setTxHash] = useState("");

    const handleUpload = async () => {
        if (!file || !address) return;

        setUploading(true);
        
        try {
            // 1. Simulate Encryption Stage
            setStatus("encrypting");
            await new Promise(r => setTimeout(r, 1000));

            // 2. Simulate IPFS Stage (In a real app, use Pinata/Infura here)
            setStatus("ipfs");
            await new Promise(r => setTimeout(r, 1000));
            const mockIpfsHash = "Qm" + Math.random().toString(16).slice(2, 46);

            // 3. Real Blockchain Transaction
            setStatus("blockchain");
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);

            const summary = `DOC: ${file.name}`;
            const tx = await contract.addRecord(address, mockIpfsHash, summary);
            setTxHash(tx.hash);
            await tx.wait();

            setStatus("success");
            onSuccess();
            setTimeout(() => {
                setIsOpen(false);
                setStatus("idle");
                setFile(null);
                setUploading(false);
                setTxHash("");
            }, 3000);
        } catch (err: any) {
            console.error("Blockchain Upload Error:", err);
            alert("Erreur Blockchain: " + (err.reason || err.message));
            setStatus("idle");
            setUploading(false);
        }
    };

    return (
        <>
            <div 
                onClick={() => setIsOpen(true)}
                className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 flex flex-col items-center justify-center cursor-pointer hover:-translate-y-2 transition-all group hover:bg-blue-600"
            >
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white group-hover:scale-110 transition-all">
                    <FileUp className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-800 group-hover:text-white transition-colors">Ajouter Document</h3>
                <p className="text-sm text-slate-500 text-center mt-2 group-hover:text-blue-100 transition-colors">Ancrage Blockchain sécurisé</p>
            </div>

            {isOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-[110] p-4 animate-fade-in">
                    <div className="bg-white rounded-[40px] shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-slide-up">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-blue-50/30">
                            <h2 className="text-2xl font-black text-slate-800">Ajout Décentralisé</h2>
                            <button onClick={() => !uploading && setIsOpen(false)} className="text-slate-400 hover:text-slate-600 p-2">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-10 space-y-8">
                            {!uploading && status !== "success" ? (
                                <div className="space-y-6">
                                    <div 
                                        className="border-4 border-dashed border-slate-100 rounded-[35px] p-12 flex flex-col items-center justify-center bg-slate-50/30 hover:bg-blue-50/30 hover:border-blue-100 transition-all cursor-pointer relative group"
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
                                        }}
                                    >
                                        <input 
                                            type="file" 
                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                            onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
                                        />
                                        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-[25px] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <FileUp className="w-10 h-10" />
                                        </div>
                                        <p className="font-black text-slate-800 text-center">{file ? file.name : "Cliquez ou déposez votre fichier"}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 px-4 py-1 bg-white rounded-full">Web3 Secure Storage</p>
                                    </div>

                                    <button 
                                        onClick={handleUpload}
                                        disabled={!file}
                                        className="w-full bg-slate-900 text-white p-6 rounded-[25px] font-black shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-3"
                                    >
                                        <ShieldCheck className="w-6 h-6" />
                                        Signer & Enregistrer
                                    </button>
                                </div>
                            ) : (
                                <div className="py-10 flex flex-col items-center space-y-8 animate-fade-in">
                                    {(status === "encrypting" || status === "ipfs" || status === "blockchain") && (
                                        <>
                                            <div className="relative">
                                                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center animate-pulse">
                                                    {status === "encrypting" ? <ShieldCheck className="w-12 h-12 text-blue-600" /> : <Globe className="w-12 h-12 text-teal-600" />}
                                                </div>
                                                <Loader2 className="w-24 h-24 text-blue-600 animate-spin absolute inset-0 opacity-20" />
                                            </div>
                                            <div className="text-center">
                                                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">
                                                    {status === "encrypting" ? "Chiffrement local..." : 
                                                     status === "ipfs" ? "Stockage Décentralisé..." : 
                                                     "Validation Blockchain..."}
                                                </h3>
                                                <p className="text-slate-400 font-bold text-sm mt-1">
                                                    {status === "blockchain" ? "Veuillez confirmer sur MetaMask" : "Action en cours..."}
                                                </p>
                                            </div>
                                        </>
                                    )}

                                    {status === "success" && (
                                        <>
                                            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center">
                                                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                                            </div>
                                            <div className="text-center">
                                                <h3 className="text-2xl font-black text-slate-800">C'est fait !</h3>
                                                <p className="text-slate-400 font-bold text-sm mt-1 mb-4">L'enregistrement a été lié à votre adresse.</p>
                                                <code className="text-[10px] text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">TX: {txHash.slice(0, 30)}...</code>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
