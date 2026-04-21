import { ethers } from "ethers";
import MediChainABI from "../abi/MediChain.json";

export const MEDICHAIN_ADDRESS = "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";

export const getMediChainContract = (signerOrProvider: ethers.Signer | ethers.Provider) => {
    return new ethers.Contract(MEDICHAIN_ADDRESS, MediChainABI.abi, signerOrProvider);
};

export enum Role {
    None,
    Admin,
    Hospital,
    Doctor,
    Patient
}

export enum RequestStatus {
    Pending,
    Accepted,
    Rejected
}

export enum AppointmentStatus {
    Scheduled,
    Completed,
    Cancelled
}
