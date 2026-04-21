"use client";

import { useEffect, useState, useCallback } from "react";
import { 
    Users, Search, UserCheck, Clock, FileText, 
    Calendar, Shield, Loader2, LogOut, CheckCircle2, XCircle,
    UserPlus, LayoutDashboard, Settings, Stethoscope, 
    MessageSquare, History, PlusCircle, User as UserIcon, ArrowRight
} from "lucide-react";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role, RequestStatus } from "@/lib/contract";
import AppointmentManager from "@/components/doctor/AppointmentManager";
import MedicalRecordForm from "@/components/doctor/MedicalRecordForm";
import PatientDossier from "@/components/patient/PatientDossier";
import { BrowserProvider } from "ethers";
import { useRouter } from "next/navigation";

type Tab = "patients" | "appointments" | "requests";

interface Patient {
    address: string;
    firstName: string;
    lastName: string;
    email: string;
}

export default function DoctorDashboard() {
    const { address, isConnected, role, userData, disconnectWallet, isLoading } = useWeb3();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>("patients");
    const [requests, setRequests] = useState<any[]>([]);
    const [accessiblePatients, setAccessiblePatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [isConsultationOpen, setIsConsultationOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewingDossierFor, setViewingDossierFor] = useState<Patient | null>(null);

    const filteredPatients = accessiblePatients.filter(p => 
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.address.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const fetchData = useCallback(async () => {
        if (!address || !window.ethereum) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            
            // Fetch requests
            const reqData = await contract.getMyRequests();
            setRequests(reqData.map((r: any) => ({
                id: Number(r.id),
                patient: r.patient,
                status: Number(r.status),
                timestamp: Number(r.timestamp) * 1000
            })));

            // Fetch patients (simulated logic for authorized ones)
            const addrs = await contract.getAllUsers();
            const list: Patient[] = [];
            for (const a of addrs) {
                const u = await contract.getUserByAddress(a);
                if (Number(u.role) === Role.Patient) {
                    const hasAccess = await contract.patientToDoctorAccess(a, address);
                    if (hasAccess) {
                        list.push({ address: a, firstName: u.firstName, lastName: u.lastName, email: u.email });
                    }
                }
            }
            setAccessiblePatients(list);

        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [address]);

    useEffect(() => {
        if (!isLoading && (!isConnected || role !== Role.Doctor)) {
            router.push("/auth/login");
        }
        if (isConnected && role === Role.Doctor) {
            fetchData();
        }
    }, [isConnected, role, isLoading, router, fetchData]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-blue-900">
                <Loader2 className="w-12 h-12 animate-spin text-blue-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0F7FF]">
            {/* Professional Sidebar */}
            <div className="fixed inset-y-0 left-0 w-80 bg-slate-900 border-r border-slate-800 p-8 hidden lg:flex flex-col gap-10">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/50">
                        <Stethoscope className="text-white" size={28} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">MediChain <span className="text-blue-500">Doc</span></h2>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">Medical Intelligence</p>
                    </div>
                </div>

                <div className="flex-1 space-y-2">
                    <NavBtn active={activeTab === "patients"} icon={Users} label="Patientèle" onClick={() => { setActiveTab("patients"); setViewingDossierFor(null); }} />
                    <NavBtn active={activeTab === "appointments"} icon={Calendar} label="Agenda" onClick={() => setActiveTab("appointments")} />
                    <NavBtn active={activeTab === "requests"} icon={Clock} label="Accès & Demandes" onClick={() => setActiveTab("requests")} badge={requests.filter(r => r.status === 0).length} />
                </div>

                <div className="bg-slate-800/50 p-6 rounded-[32px] border border-slate-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center font-black text-white">D</div>
                        <div>
                            <p className="text-sm font-black text-white">Dr. {userData?.lastName}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Compte Vérifié</p>
                        </div>
                    </div>
                    <button 
                        onClick={disconnectWallet}
                        className="w-full py-3 bg-blue-500/10 text-blue-400 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <LogOut size={14} /> Déconnexion
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="lg:ml-80 min-h-screen p-4 md:p-12">
                <div className="max-w-7xl mx-auto space-y-10">
                    
                    {/* Header Banner */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[50px] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="z-10 relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight mb-2">Espace Praticien</h1>
                                <p className="text-blue-100 font-medium">Consultez les dossiers patients et documentez vos soins sur la blockchain.</p>
                            </div>
                            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-6 rounded-[30px] border border-white/10">
                                <div className="text-center px-4 border-r border-white/10">
                                    <p className="text-2xl font-black">{accessiblePatients.length}</p>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">Patients</p>
                                </div>
                                <div className="text-center px-4">
                                    <p className="text-2xl font-black">{requests.filter(r => r.status === 0).length}</p>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">Alertes</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[50px] p-12 border border-slate-100 shadow-xl min-h-[600px] animate-slide-up">
                        {activeTab === "patients" && (
                            viewingDossierFor ? (
                                <div className="space-y-6 animate-slide-up">
                                    <button 
                                        onClick={() => setViewingDossierFor(null)}
                                        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold text-sm"
                                    >
                                        <ArrowRight className="rotate-180" size={16} /> Retour à la patientèle
                                    </button>
                                    <div className="bg-blue-50 border border-blue-100 rounded-3xl p-8 flex items-center gap-6 mb-8">
                                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                                            <UserIcon size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-800">{viewingDossierFor.firstName} {viewingDossierFor.lastName}</h3>
                                            <p className="text-sm font-mono text-slate-500">{viewingDossierFor.address}</p>
                                        </div>
                                    </div>
                                    <PatientDossier patientAddress={viewingDossierFor.address} />
                                </div>
                            ) : (
                                <div className="space-y-8 animate-slide-up">
                                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                        <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                                            <Users className="text-blue-600" /> Patientèle Autorisée
                                        </h3>
                                        <div className="relative w-full md:w-96">
                                            <input 
                                                type="text" 
                                                placeholder="Rechercher par nom ou adresse..." 
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none font-bold focus:border-blue-300 transition-colors" 
                                            />
                                            <Search className="absolute right-4 top-4 text-slate-300" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {loading ? <Loader2 className="animate-spin text-blue-600 mx-auto col-span-full" /> :
                                         filteredPatients.length === 0 ? <p className="col-span-full text-center py-20 text-slate-300 font-bold">Aucun patient trouvé.</p> :
                                         filteredPatients.map(p => (
                                            <div key={p.address} className="bg-slate-50 border-2 border-transparent hover:border-blue-200 p-8 rounded-[40px] transition-all group">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                                            <UserIcon className="text-blue-600" size={28} />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-lg font-black text-slate-800">{p.firstName} {p.lastName}</h4>
                                                            <p className="text-xs text-slate-400 font-mono">{p.address.slice(0, 15)}...</p>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => { setSelectedPatient(p); setIsConsultationOpen(true); }}
                                                        className="p-4 bg-white text-blue-600 rounded-2xl shadow-sm hover:bg-blue-600 hover:text-white transition-all"
                                                        title="Nouvelle Consultation"
                                                    >
                                                        <PlusCircle size={22} />
                                                    </button>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => setViewingDossierFor(p)} 
                                                        className="flex-1 py-3 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 transition-all"
                                                    >
                                                        Afficher le Dossier
                                                    </button>
                                                </div>
                                            </div>
                                         ))}
                                    </div>
                                </div>
                            )
                        )}
                        {activeTab === "appointments" && <AppointmentManager />}
                        {activeTab === "requests" && <RequestsPanel requests={requests} refresh={fetchData} />}
                    </div>
                </div>
            </main>

            {isConsultationOpen && (
                <MedicalRecordForm 
                    patient={selectedPatient} 
                    onClose={() => setIsConsultationOpen(false)}
                    onSuccess={() => fetchData()}
                />
            )}
        </div>
    );
}

function NavBtn({ active, icon: Icon, label, onClick, badge }: any) {
    return (
        <button 
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black transition-all relative ${
                active ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50 scale-105" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
            }`}
        >
            <Icon size={22} />
            <span className="text-sm">{label}</span>
            {badge > 0 && <span className="absolute right-4 w-6 h-6 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-slate-900 font-black">{badge}</span>}
        </button>
    );
}

function RequestsPanel({ requests, refresh }: any) {
    const handleAction = async (id: number, status: number) => {
        if (!window.ethereum) return;
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const signer = await provider.getSigner();
            const contract = getMediChainContract(signer);
            const tx = await contract.updateRequestStatus(id, status);
            await tx.wait();
            refresh();
        } catch (err) { console.error(err); }
    };

    return (
        <div className="space-y-8">
            <h3 className="text-2xl font-black text-slate-800">Demandes de Consultation</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {requests.filter((r: any) => r.status === 0).length === 0 ? (
                    <div className="col-span-full py-20 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200 text-center">
                        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-400 font-bold">Aucune demande en attente pour le moment.</p>
                    </div>
                ) : (
                    requests.filter((r: any) => r.status === 0).map((req: any) => (
                    <div key={req.id} className="bg-slate-50 border-2 border-transparent p-8 rounded-[40px] flex items-center justify-between hover:border-blue-300 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm font-black text-blue-600">P</div>
                            <div>
                                <p className="font-mono text-sm text-slate-600">{req.patient.slice(0, 15)}...</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(req.timestamp).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => handleAction(req.id, 1)} className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-200 hover:scale-110 transition-all"><CheckCircle2 size={22} /></button>
                            <button onClick={() => handleAction(req.id, 2)} className="p-4 bg-rose-500 text-white rounded-2xl shadow-lg shadow-rose-200 hover:scale-110 transition-all"><XCircle size={22} /></button>
                        </div>
                    </div>
                )))}
            </div>
        </div>
    );
}
