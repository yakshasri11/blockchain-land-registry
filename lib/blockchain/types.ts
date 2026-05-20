// TypeScript types matching the Solidity smart contract structs

/**
 * Document struct from LandRegistry.sol
 */
export interface SolidityDocument {
  ipfsHash: string
  fileName: string
  fileType: string
  uploadedAt: bigint
  exists: boolean
}

/**
 * LandRecord struct from LandRegistry.sol
 */
export interface SolidityLandRecord {
  id: bigint
  surveyNumber: string
  owner: `0x${string}`
  ownerName: string
  encumbrance: SolidityDocument
  passbook: SolidityDocument
  saleDeed: SolidityDocument
  createdAt: bigint
  exists: boolean
}

/**
 * OwnershipHistory struct from LandRegistry.sol
 */
export interface SolidityOwnershipHistory {
  previousOwner: `0x${string}`
  newOwner: `0x${string}`
  previousOwnerName: string
  newOwnerName: string
  transferredAt: bigint
  transferReason: string
}

/**
 * Events emitted by the smart contract
 */
export interface LandRecordCreatedEvent {
  id: bigint
  surveyNumber: string
  owner: `0x${string}`
  ownerName: string
  timestamp: bigint
}

export interface DocumentUploadedEvent {
  surveyNumber: string
  docType: "encumbrance" | "passbook" | "saleDeed"
  ipfsHash: string
  uploader: `0x${string}`
  timestamp: bigint
}

export interface OwnershipTransferredEvent {
  surveyNumber: string
  previousOwner: `0x${string}`
  newOwner: `0x${string}`
  timestamp: bigint
}

/**
 * Frontend-friendly types (converted from Solidity types)
 */
export interface DocumentRecord {
  id: string
  type: "encumbrance" | "passbook" | "saleDeed"
  ipfsHash: string
  fileName: string
  fileType: string
  fileUrl: string
  uploadedAt: number
  verified: boolean
}

export interface LandBlock {
  blockId: string
  surveyNumber: string
  ownerName: string
  ownerWallet: string
  ownerId: string
  documents: {
    encumbrance?: DocumentRecord
    passbook?: DocumentRecord
    saleDeed?: DocumentRecord
  }
  createdAt: number
  blockHash: string
  previousHash: string
}

export interface OwnershipHistoryRecord {
  previousOwner: string
  newOwner: string
  previousOwnerName: string
  newOwnerName: string
  transferredAt: number
  transferReason: string
}

/**
 * Helper function to convert Solidity timestamp (bigint) to JS Date
 */
export function solidityTimestampToDate(timestamp: bigint): Date {
  return new Date(Number(timestamp) * 1000)
}

/**
 * Helper function to convert Solidity document to frontend format
 */
export function convertSolidityDocument(
  doc: SolidityDocument,
  type: "encumbrance" | "passbook" | "saleDeed",
  gateway: string,
): DocumentRecord | undefined {
  if (!doc.exists) return undefined

  return {
    id: `${type}_${doc.uploadedAt}`,
    type,
    ipfsHash: doc.ipfsHash,
    fileName: doc.fileName,
    fileType: doc.fileType,
    fileUrl: `${gateway}/${doc.ipfsHash}`,
    uploadedAt: Number(doc.uploadedAt) * 1000,
    verified: true, // On-chain documents are verified
  }
}
