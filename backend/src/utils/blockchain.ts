// src/utils/blockchain.ts
// Ethereum blockchain integration for TransparentChain Vote
// --------------------------------------------------------
// Uses ethers.js with Alchemy Sepolia provider.
// All secrets are loaded from environment variables.
// Functions:
//   - submitVote(candidateId: number, userId: string): Promise<string>
//   - getTransactionReceipt(txHash: string): Promise<any>
//   - initContract(address: string, abi: any): void
// Includes retry logic and robust error handling.

import { ethers } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Configuration – loaded from .env (process.env)
// ---------------------------------------------------------------------------
const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

let isBlockchainConfigured = true;

if (!ALCHEMY_API_KEY) {
  console.warn('⚠️ ALCHEMY_API_KEY is not set in .env');
  isBlockchainConfigured = false;
}
if (!PRIVATE_KEY) {
  console.warn('⚠️ PRIVATE_KEY is not set in .env');
  isBlockchainConfigured = false;
}
if (!CONTRACT_ADDRESS) {
  console.warn('⚠️ CONTRACT_ADDRESS is not set in .env');
  isBlockchainConfigured = false;
}

// ---------------------------------------------------------------------------
// Provider, wallet, and contract initialization
// ---------------------------------------------------------------------------
let provider: ethers.AlchemyProvider | null = null;
let wallet: ethers.Wallet | null = null;
let contract: ethers.Contract | null = null;

if (isBlockchainConfigured) {
  provider = new ethers.AlchemyProvider('sepolia', ALCHEMY_API_KEY);
  wallet = new ethers.Wallet(PRIVATE_KEY!, provider);
}

/**
 * Load the contract ABI from the compiled artifact.
 * The artifact is expected at `../artifacts/contracts/TransparentVote.sol/TransparentVote.json`.
 * Adjust the path if your build output differs.
 */
function loadAbi(): any {
  const artifactPath = path.resolve(__dirname, '../../artifacts/contracts/TransparentVote.sol/TransparentVote.json');
  if (!fs.existsSync(artifactPath)) {
    throw new Error(`Contract artifact not found at ${artifactPath}. Run Hardhat compile first.`);
  }
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  return artifact.abi;
}

// Initialise the contract instance – called once at server start.
export function initBlockchain(): void {
  if (!isBlockchainConfigured) {
    console.warn('⚠️ Skipping blockchain contract initialization: Missing environment variables.');
    return;
  }
  const abi = loadAbi();
  contract = new ethers.Contract(CONTRACT_ADDRESS!, abi, wallet!);
  console.log('✅ Blockchain contract initialized');
}

// Backward compatibility alias
export const initContract = initBlockchain;

// ---------------------------------------------------------------------------
// Helper: exponential backoff retry
// ---------------------------------------------------------------------------
async function retry<T>(fn: () => Promise<T>, attempts = 3, delayMs = 500): Promise<T> {
  let lastError: any;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      console.warn(`⚠️ Attempt ${i + 1} failed, retrying in ${delayMs}ms...`, err);
      await new Promise((res) => setTimeout(res, delayMs));
      delayMs *= 2; // exponential backoff
    }
  }
  throw lastError;
}

// ---------------------------------------------------------------------------// Submit a vote to the blockchain
// ---------------------------------------------------------------------------
/**
 * Submit a vote to the smart contract.
 * @param candidateId The candidate identifier.
 * @param userId The internal user identifier (string). Used only to create a hash that does not reveal the user on‑chain.
 * @returns Transaction hash of the submitted vote.
 */
export async function submitVote(candidateId: number, userId: string): Promise<string> {
  if (!contract) {
    throw new Error('Contract not initialized. Call initContract() first.');
  }

  // Create a deterministic hash of the voter identity + candidate.
  // This hash is stored on‑chain to prove the vote without exposing raw data.
  const votePayload = `${userId}:${candidateId}`;
  const voteHash = ethers.keccak256(ethers.toUtf8Bytes(votePayload));

  // The contract method is assumed to be `castVote(uint256 candidateId, bytes32 voteHash)`.
  // Adjust the method name if your contract differs.
  const txPromise = () => contract.castVote(candidateId, voteHash);

  const tx = await retry(txPromise, 3, 500);
  const receipt = await tx.wait(); // wait for confirmation
  return receipt.hash || receipt.transactionHash;
}

// ---------------------------------------------------------------------------
// Retrieve a transaction receipt
// ---------------------------------------------------------------------------
/**
 * Get the receipt for a given transaction hash.
 * @param txHash Transaction hash string.
 * @returns Receipt object containing status, blockNumber, etc.
 */
export async function getTransactionReceipt(txHash: string): Promise<any> {
  const receipt = await retry(() => provider.getTransactionReceipt(txHash), 3, 500);
  if (!receipt) {
    throw new Error(`Receipt not found for transaction ${txHash}`);
  }
  return receipt;
}

// Export provider and wallet for advanced usage (optional)
export { provider, wallet };

// ---------------------------------------------------------------------------
// Helper wrappers for server compatibility
// ---------------------------------------------------------------------------
/**
 * Retrieve total votes for a candidate from the blockchain.
 * @param candidateId Candidate identifier.
 * @returns Number of votes recorded on‑chain.
 */
export async function getVotesOnChain(candidateId: number): Promise<number> {
  if (!contract) throw new Error('Contract not initialized');
  const votes = await contract.getVotesForCandidate(candidateId);
  return Number(votes);
}

/**
 * Cast a vote on‑chain and return transaction details.
 * @param userId Internal user identifier (string).
 * @param candidateId Candidate identifier.
 * @returns Object containing transaction hash.
 */
export async function castVoteOnChain(userId: string, candidateId: number): Promise<{ txHash: string }> {
  const txHash = await submitVote(candidateId, userId);
  return { txHash };
}

