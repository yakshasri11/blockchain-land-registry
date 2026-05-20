// Auto-generated ABI from LandRegistry.sol Solidity Smart Contract
// This ABI is used to interact with the deployed smart contract

export const LAND_REGISTRY_ABI = [
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "id", type: "uint256" },
      { indexed: false, name: "surveyNumber", type: "string" },
      { indexed: true, name: "owner", type: "address" },
      { indexed: false, name: "ownerName", type: "string" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
    name: "LandRecordCreated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "surveyNumber", type: "string" },
      { indexed: false, name: "docType", type: "string" },
      { indexed: false, name: "ipfsHash", type: "string" },
      { indexed: true, name: "uploader", type: "address" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
    name: "DocumentUploaded",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "surveyNumber", type: "string" },
      { indexed: true, name: "previousOwner", type: "address" },
      { indexed: true, name: "newOwner", type: "address" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
    name: "OwnershipTransferred",
    type: "event",
  },

  // Read Functions (View - No Gas Required)
  {
    inputs: [{ name: "_surveyNumber", type: "string" }],
    name: "getLandRecord",
    outputs: [
      { name: "id", type: "uint256" },
      { name: "surveyNumber", type: "string" },
      { name: "owner", type: "address" },
      { name: "ownerName", type: "string" },
      { name: "createdAt", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_surveyNumber", type: "string" }],
    name: "getEncumbrance",
    outputs: [
      { name: "ipfsHash", type: "string" },
      { name: "fileName", type: "string" },
      { name: "fileType", type: "string" },
      { name: "uploadedAt", type: "uint256" },
      { name: "exists", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_surveyNumber", type: "string" }],
    name: "getPassbook",
    outputs: [
      { name: "ipfsHash", type: "string" },
      { name: "fileName", type: "string" },
      { name: "fileType", type: "string" },
      { name: "uploadedAt", type: "uint256" },
      { name: "exists", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_surveyNumber", type: "string" }],
    name: "getSaleDeed",
    outputs: [
      { name: "ipfsHash", type: "string" },
      { name: "fileName", type: "string" },
      { name: "fileType", type: "string" },
      { name: "uploadedAt", type: "uint256" },
      { name: "exists", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_surveyNumber", type: "string" }],
    name: "getOwnershipHistory",
    outputs: [
      {
        components: [
          { name: "previousOwner", type: "address" },
          { name: "newOwner", type: "address" },
          { name: "previousOwnerName", type: "string" },
          { name: "newOwnerName", type: "string" },
          { name: "transferredAt", type: "uint256" },
          { name: "transferReason", type: "string" },
        ],
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getAllSurveyNumbers",
    outputs: [{ name: "", type: "string[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_owner", type: "address" }],
    name: "getOwnerProperties",
    outputs: [{ name: "", type: "string[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_surveyNumber", type: "string" }],
    name: "surveyNumberExists",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalRecords",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "admin",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },

  // Write Functions (Require Gas)
  {
    inputs: [
      { name: "_surveyNumber", type: "string" },
      { name: "_ownerName", type: "string" },
    ],
    name: "createLandRecord",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "_surveyNumber", type: "string" },
      { name: "_ipfsHash", type: "string" },
      { name: "_fileName", type: "string" },
      { name: "_fileType", type: "string" },
    ],
    name: "uploadEncumbrance",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "_surveyNumber", type: "string" },
      { name: "_ipfsHash", type: "string" },
      { name: "_fileName", type: "string" },
      { name: "_fileType", type: "string" },
    ],
    name: "uploadPassbook",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "_surveyNumber", type: "string" },
      { name: "_ipfsHash", type: "string" },
      { name: "_fileName", type: "string" },
      { name: "_fileType", type: "string" },
    ],
    name: "uploadSaleDeed",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "_surveyNumber", type: "string" },
      { name: "_newOwner", type: "address" },
      { name: "_newOwnerName", type: "string" },
      { name: "_reason", type: "string" },
    ],
    name: "transferOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const

// Contract deployment info (update after deployment)
export const CONTRACT_CONFIG = {
  // Ethereum Mainnet
  mainnet: {
    address: "0x0000000000000000000000000000000000000000",
    chainId: 1,
  },
  // Sepolia Testnet
  sepolia: {
    address: "0x0000000000000000000000000000000000000000",
    chainId: 11155111,
  },
  // Polygon Mainnet
  polygon: {
    address: "0x0000000000000000000000000000000000000000",
    chainId: 137,
  },
  // Local Development (Hardhat/Ganache)
  localhost: {
    address: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    chainId: 31337,
  },
}
