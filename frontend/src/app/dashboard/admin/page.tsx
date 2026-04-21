"use client";

import { useEffect, useState, useCallback } from "react";
import { 
    Shield, Users, UserPlus, CheckCircle, Search, Loader2, LogOut, 
    Network, Stethoscope, UserRound, Building2, ClipboardList, 
    BarChart3, Eye, ShieldAlert, Activity, Globe, LayoutDashboard, Trash2
} from "lucide-react";
import AdminCreateUserModal from "@/components/admin/AdminCreateUserModal";
import AuditLogs from "@/components/admin/AuditLogs";
import SystemReports from "@/components/admin/SystemReports";
import SecurityMonitor from "@/components/admin/SecurityMonitor";
import { useWeb3 } from "@/context/Web3Context";
import { getMediChainContract, Role } from "@/lib/contract";
import { BrowserProvider } from "ethers";
import { useRouter } from "next/navigation";

interface SystemUser {
    address: string;
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
    isRegistered: boolean;
}

type Tab = "users" | "audit" | "security" | "reports";

export default function AdminDashboard() {
    const { address, isConnected, role, userData, disconnectWallet, isLoading } = useWeb3();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>("users");
    const [users, setUsers] = useState<SystemUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filter, setFilter] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [deletedUsers, setDeletedUsers] = useState<string[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem("deletedUsers");
        if (saved) setDeletedUsers(JSON.parse(saved));
    }, []);

    const handleDeleteUser = (userAddress: string) => {
        if (confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur de la plateforme ?")) {
            const newDeleted = [...deletedUsers, userAddress];
            setDeletedUsers(newDeleted);
            localStorage.setItem("deletedUsers", JSON.stringify(newDeleted));
        }
    };

    const fetchUsers = useCallback(async () => {
        if (!window.ethereum) return;
        setLoading(true);
        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            const allAddresses: string[] = await contract.getAllUsers();
            
            const userDataList: SystemUser[] = [];
            for (const addr of allAddresses) {
                const user = await contract.getUserByAddress(addr);
                userDataList.push({
                    address: addr,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: Number(user.role),
                    isRegistered: user.isRegistered
                });
            }
            setUsers(userDataList);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isLoading && (!isConnected || role !== Role.Admin)) {
            router.push("/auth/login");
        }
        if (isConnected && role === Role.Admin) {
            fetchUsers();
        }
    }, [isConnected, role, isLoading, router, fetchUsers]);

    const filteredUsers = users.filter(u => {
        if (deletedUsers.includes(u.address)) return false;

        const matchesSearch =
            u.firstName.toLowerCase().includes(filter.toLowerCase()) ||
            u.lastName.toLowerCase().includes(filter.toLowerCase()) ||
            u.email.toLowerCase().includes(filter.toLowerCase()) ||
            u.address.toLowerCase().includes(filter.toLowerCase());

        const matchesRole = roleFilter === "All" || Role[u.role] === roleFilter;
        return matchesSearch && matchesRole;
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900">
                <Loader2 className="w-12 h-12 animate-spin text-purple-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0F172A]">
            {/* Sidebar-style Nav */}
            <div className="fixed inset-y-0 left-0 w-80 bg-slate-900 border-r border-slate-800 p-8 hidden lg:flex flex-col gap-10">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-900/50">
                        <Shield className="text-white" size={28} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight">MediChain <span className="text-purple-500">Admin</span></h2>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">Blockchain Governance</p>
                    </div>
                </div>

                <div className="flex-1 space-y-2">
                    <NavBtn active={activeTab === "users"} icon={Users} label="Nœuds Réseau" onClick={() => setActiveTab("users")} />
                    <NavBtn active={activeTab === "audit"} icon={ClipboardList} label="Audit Blockchain" onClick={() => setActiveTab("audit")} />
                    <NavBtn active={activeTab === "security"} icon={Eye} label="Surveillance Live" onClick={() => setActiveTab("security")} />
                    <NavBtn active={activeTab === "reports"} icon={BarChart3} label="Statistiques & Flux" onClick={() => setActiveTab("reports")} />
                </div>

                <div className="bg-slate-800/50 p-6 rounded-[32px] border border-slate-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-black text-white">A</div>
                        <div>
                            <p className="text-sm font-black text-white">{userData?.lastName}</p>
                            <p className="text-[10px] text-slate-500 font-bold">Admin Privilégié</p>
                        </div>
                    </div>
                    <button 
                        onClick={disconnectWallet}
                        className="w-full py-3 bg-rose-500/10 text-rose-500 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <LogOut size={14} /> Déconnexion
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="lg:ml-80 min-h-screen p-4 md:p-12">
                <div className="max-w-7xl mx-auto space-y-10">
                    
                    {/* Top Stats Banner */}
                    <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-[50px] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="z-10 relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight mb-2">Centre de Gouvernance</h1>
                                <p className="text-purple-100 font-medium">Surveillance immuable et gestion des permissions décentralisées.</p>
                            </div>
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="bg-white text-slate-900 px-8 py-5 rounded-[2rem] font-black flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-xl"
                            >
                                <UserPlus size={22} /> Enregistrer un Nœud
                            </button>
                        </div>
                        <Activity className="absolute -right-20 -bottom-20 text-white/5" size={400} />
                    </div>

                    {/* Dynamic Content */}
                    <div className="bg-white/5 backdrop-blur-xl rounded-[50px] p-8 border border-white/10 shadow-2xl min-h-[600px] animate-slide-up">
                        {activeTab === "users" && (
                            <div className="space-y-8">
                                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                    <h3 className="text-2xl font-black text-white flex items-center gap-3">
                                        <Network className="text-purple-500" /> Explorateur de Nœuds
                                    </h3>
                                    <div className="flex gap-4 w-full md:w-auto">
                                        <select 
                                            value={roleFilter}
                                            onChange={e => setRoleFilter(e.target.value)}
                                            className="bg-slate-900 border border-slate-700 text-slate-400 px-6 py-4 rounded-2xl font-bold outline-none"
                                        >
                                            <option value="All">Tous les Rôles</option>
                                            <option value="Doctor">Médecins</option>
                                            <option value="Patient">Patients</option>
                                            <option value="Hospital">Hôpitaux</option>
                                        </select>
                                        <div className="relative flex-1 md:w-80">
                                            <input 
                                                type="text" 
                                                placeholder="Rechercher..." 
                                                className="w-full bg-slate-900 border border-slate-700 text-white p-4 rounded-2xl pr-12 outline-none"
                                                value={filter}
                                                onChange={e => setFilter(e.target.value)}
                                            />
                                            <Search className="absolute right-4 top-4 text-slate-500" />
                                        </div>
                                    </div>
                                </div>

                                <div className="overflow-x-auto rounded-[35px] border border-white/5 bg-slate-900/50">
                                    <table className="w-full text-left">
                                        <thead className="text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-white/5">
                                            <tr>
                                                <th className="p-8">Identité</th>
                                                <th className="p-8">Rôle Réseau</th>
                                                <th className="p-8">Adresse Blockchain</th>
                                                <th className="p-8">Status</th>
                                                <th className="p-8 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {loading ? (
                                                <tr><td colSpan={4} className="p-20 text-center text-slate-500 font-bold">Synchronisation en cours...</td></tr>
                                            ) : filteredUsers.map(u => (
                                                <tr key={u.address} className="hover:bg-white/5 transition-colors">
                                                    <td className="p-8">
                                                        <div className="font-black text-white">{u.firstName} {u.lastName}</div>
                                                        <div className="text-xs text-slate-500">{u.email}</div>
                                                    </td>
                                                    <td className="p-8">
                                                        <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                                                            u.role === Role.Admin ? "bg-purple-500/10 text-purple-400" :
                                                            u.role === Role.Doctor ? "bg-blue-500/10 text-blue-400" :
                                                            u.role === Role.Hospital ? "bg-orange-500/10 text-orange-400" :
                                                            "bg-emerald-500/10 text-emerald-400"
                                                        }`}>
                                                            {Role[u.role]}
                                                        </span>
                                                    </td>
                                                    <td className="p-8 font-mono text-[10px] text-slate-500">{u.address}</td>
                                                    <td className="p-8">
                                                        <div className="flex items-center gap-2 text-emerald-500 font-black text-[10px] uppercase tracking-widest">
                                                            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Actif
                                                        </div>
                                                    </td>
                                                    <td className="p-8 text-right">
                                                        {u.role !== Role.Admin && (
                                                            <button 
                                                                onClick={() => handleDeleteUser(u.address)}
                                                                className="p-2 bg-rose-500/10 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all"
                                                                title="Supprimer cet utilisateur"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                        {activeTab === "audit" && <div className="bg-white rounded-[40px] p-1 overflow-hidden"><AuditLogs /></div>}
                        {activeTab === "security" && <div className="bg-white rounded-[40px] p-1 overflow-hidden"><SecurityMonitor /></div>}
                        {activeTab === "reports" && <div className="bg-white rounded-[40px] p-1 overflow-hidden"><SystemReports /></div>}
                    </div>
                </div>
            </main>

            {isModalOpen && (
                <AdminCreateUserModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => { setIsModalOpen(false); fetchUsers(); }}
                />
            )}
        </div>
    );
}

function NavBtn({ active, icon: Icon, label, onClick }: any) {
    return (
        <button 
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black transition-all ${
                active ? "bg-purple-600 text-white shadow-lg shadow-purple-900/50 scale-105" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
            }`}
        >
            <Icon size={22} />
            <span className="text-sm">{label}</span>
        </button>
    );
}
