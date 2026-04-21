const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy MediChain
  const MediChain = await hre.ethers.getContractFactory("MediChain");
  const mediChain = await MediChain.deploy();
  await mediChain.waitForDeployment();
  const mediChainAddress = await mediChain.getAddress();
  console.log("MediChain deployed to:", mediChainAddress);

  // --- AUTOMATIC SYNC WITH FRONTEND ---
  console.log("Syncing ABI and Address with Frontend...");
  
  // 1. Copy ABI
  const abiSrc = path.join(__dirname, "../artifacts/contracts/MediChain.sol/MediChain.json");
  const abiDest = path.join(__dirname, "../../frontend/src/abi/MediChain.json");
  
  if (fs.existsSync(abiSrc)) {
    // Ensure dest directory exists
    const destDir = path.dirname(abiDest);
    if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(abiSrc, abiDest);
    console.log("✅ ABI copied to frontend");
  }

  // 2. Update Address in contract.ts
  const contractTsPath = path.join(__dirname, "../../frontend/src/lib/contract.ts");
  if (fs.existsSync(contractTsPath)) {
    let content = fs.readFileSync(contractTsPath, 'utf8');
    content = content.replace(/export const MEDICHAIN_ADDRESS = ".*";/, `export const MEDICHAIN_ADDRESS = "${mediChainAddress}";`);
    fs.writeFileSync(contractTsPath, content);
    console.log("✅ Contract address updated in contract.ts to:", mediChainAddress);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
