import { ethers } from "hardhat";

async function main() {
  console.log("Deploying TransparentVote contract...");
  const TransparentVote = await ethers.getContractFactory("TransparentVote");
  const contract = await TransparentVote.deploy();

  await contract.waitForDeployment();
  const address = await contract.getAddress();
  
  console.log(`TransparentVote deployed to: ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
