"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { ethers, BrowserProvider } from "ethers";
import { getMediChainContract, Role } from "@/lib/contract";

interface UserMetadata {
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
    isRegistered: boolean;
}

interface Web3ContextType {
    address: string | null;
    isConnected: boolean;
    role: Role;
    userData: UserMetadata | null;
    chainId: number | null;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    switchNetwork: () => Promise<void>;
    checkUserStatus: () => Promise<void>;
    error: string | null;
    isLoading: boolean;
}

const Web3Context = createContext<Web3ContextType>({
    address: null,
    isConnected: false,
    role: Role.None,
    userData: null,
    chainId: null,
    connectWallet: async () => { },
    disconnectWallet: () => { },
    switchNetwork: async () => { },
    checkUserStatus: async () => { },
    error: null,
    isLoading: true,
});

export const Web3Provider = ({ children }: { children: ReactNode }) => {
    const [address, setAddress] = useState<string | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [role, setRole] = useState<Role>(Role.None);
    const [userData, setUserData] = useState<UserMetadata | null>(null);
    const [chainId, setChainId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const switchNetwork = async () => {
        if (typeof window !== "undefined" && (window as any).ethereum) {
            try {
                await (window as any).ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: '0x7a69' }], // 31337 in hex
                });
            } catch (switchError: any) {
                if (switchError.code === 4902) {
                    try {
                        await (window as any).ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [
                                {
                                    chainId: '0x7a69',
                                    chainName: 'Hardhat Localhost',
                                    rpcUrls: ['http://127.0.0.1:8545'],
                                    nativeCurrency: {
                                        name: 'Ether',
                                        symbol: 'ETH',
                                        decimals: 18
                                    },
                                    blockExplorerUrls: null
                                },
                            ],
                        });
                    } catch (addError) {
                        console.error("Failed to add network", addError);
                    }
                }
                console.error("Failed to switch network", switchError);
            }
        }
    };

    const checkUserStatus = useCallback(async (currentAddress?: string) => {
        const addr = currentAddress || address;
        if (!addr || !window.ethereum) {
            setRole(Role.None);
            setUserData(null);
            setIsLoading(false);
            return;
        }

        try {
            const provider = new BrowserProvider((window as any).ethereum);
            const contract = getMediChainContract(provider);
            const user = await contract.users(addr);
            
            if (user && user.isRegistered) {
                setRole(Number(user.role));
                setUserData({
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: Number(user.role),
                    isRegistered: user.isRegistered
                });
            } else {
                setRole(Role.None);
                setUserData(null);
            }
        } catch (err) {
            console.error("Error fetching user status from blockchain:", err);
            setError("Failed to fetch user role from blockchain.");
        } finally {
            setIsLoading(false);
        }
    }, [address]);

    useEffect(() => {
        const checkConnection = async () => {
            const manualDisconnect = localStorage.getItem("medichain_manual_disconnect") === "true";
            if (manualDisconnect) {
                setIsLoading(false);
                return;
            }

            if (typeof window !== "undefined" && (window as any).ethereum) {
                try {
                    const provider = new BrowserProvider((window as any).ethereum);
                    const network = await provider.getNetwork();
                    setChainId(Number(network.chainId));

                    const accounts = await provider.send("eth_accounts", []);
                    if (accounts.length > 0) {
                        setAddress(accounts[0]);
                        setIsConnected(true);
                        await checkUserStatus(accounts[0]);
                    } else {
                        setIsLoading(false);
                    }
                } catch (err) {
                    console.error(err);
                    setIsLoading(false);
                }
            } else {
                setIsLoading(false);
            }
        };
        checkConnection();

        if ((window as any).ethereum) {
            (window as any).ethereum.on("accountsChanged", (accounts: string[]) => {
                if (accounts.length > 0) {
                    setAddress(accounts[0]);
                    setIsConnected(true);
                    checkUserStatus(accounts[0]);
                } else {
                    setAddress(null);
                    setIsConnected(false);
                    setRole(Role.None);
                    setUserData(null);
                }
            });

            (window as any).ethereum.on("chainChanged", (newChainId: string) => {
                setChainId(parseInt(newChainId, 16));
                window.location.reload(); 
            });
        }
    }, [checkUserStatus]);

    const connectWallet = async () => {
        if (typeof window !== "undefined" && (window as any).ethereum) {
            try {
                setIsLoading(true);
                setError(null);
                const provider = new BrowserProvider((window as any).ethereum);
                const accounts = await provider.send("eth_requestAccounts", []);
                if (accounts.length > 0) {
                    setAddress(accounts[0]);
                    setIsConnected(true);
                    localStorage.removeItem("medichain_manual_disconnect"); // Clear manual disconnect
                    await checkUserStatus(accounts[0]);
                }
            } catch (err: any) {
                setError(err.message || "Failed to connect wallet");
                setIsLoading(false);
            }
        } else {
            setError("MetaMask is not installed. Please install it to use Web3 features.");
        }
    };

    const disconnectWallet = () => {
        setAddress(null);
        setIsConnected(false);
        setRole(Role.None);
        setUserData(null);
        localStorage.setItem("medichain_manual_disconnect", "true"); // Preserve manual disconnect
        // Clear potential local storage if any was used
        localStorage.removeItem("medichain_token");
    };

    return (
        <Web3Context.Provider value={{ 
            address, 
            isConnected, 
            role, 
            userData,
            chainId,
            connectWallet, 
            disconnectWallet, 
            switchNetwork,
            checkUserStatus,
            error,
            isLoading
        }}>
            {children}
        </Web3Context.Provider>
    );
};

export const useWeb3 = () => useContext(Web3Context);
