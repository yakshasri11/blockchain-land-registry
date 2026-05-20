"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { useAuth } from "./auth-context"

export interface DocumentRecord {
  id: string
  type: "encumbrance" | "passbook" | "saleDeed" | "pattadhar" | "dtcp" | "survey-sketch"
  ipfsHash: string
  fileName: string
  fileType: string
  fileUrl: string // For preview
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
    pattadhar?: DocumentRecord
    dtcp?: DocumentRecord
    "survey-sketch"?: DocumentRecord
  }
  createdAt: number
  blockHash: string
  previousHash: string
}

interface BlockchainContextType {
  blocks: LandBlock[]
  userBlocks: LandBlock[]
  isLoading: boolean
  createLandBlock: (surveyNumber: string) => Promise<{ success: boolean; blockId?: string; error?: string }>
  uploadDocument: (
    surveyNumber: string,
    docType: "encumbrance" | "passbook" | "saleDeed" | "pattadhar" | "dtcp" | "survey-sketch",
    file: File,
    ipfsHash: string,
    fileUrl: string,
  ) => Promise<{ success: boolean; error?: string }>
  getBlockBySurveyNumber: (surveyNumber: string) => LandBlock | undefined
  searchBlocks: (query: string) => LandBlock[]
  refreshData: () => void
}

const BlockchainContext = createContext<BlockchainContextType | undefined>(undefined)

// Generate a simple hash for the block
function generateBlockHash(data: string, previousHash: string): string {
  const combined = data + previousHash + Date.now()
  let hash = 0
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return `0x${Math.abs(hash).toString(16).padStart(64, "0").slice(0, 64)}`
}

export function BlockchainProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [blocks, setBlocks] = useState<LandBlock[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const dorCredentials = localStorage.getItem("dor_credentials")
    if (!dorCredentials) {
      // Store DOR credentials as they would be in the smart contract
      const credentials = {
        "TS-HYD-133/2-0xA3F92B1": "TSHYD@1332!A3F",
        "TN-CBE-78/5C-0x9D128F4": "TNCBE@785C!9D1",
        "KA-MYS-90/1A-0xF55C21A": "KAMYS@901A!F55",
        "AP-VJW-220/7B-0xD845FF1": "APVJW@2207B!D84",
        "GJ-SRT-12/3D-0x7BB221E": "GJSRT@123D!7BB",
      }
      localStorage.setItem("dor_credentials", JSON.stringify(credentials))
    }
  }, [])

  // Load blocks from localStorage
  const refreshData = useCallback(() => {
    const savedBlocks = localStorage.getItem("landchain_blocks")
    if (savedBlocks) {
      try {
        setBlocks(JSON.parse(savedBlocks))
      } catch (e) {
        console.error("Failed to parse blocks", e)
      }
    }
  }, [])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  // Get blocks owned by current user
  const userBlocks = blocks.filter((block) => block.ownerId === user?.id)

  const createLandBlock = useCallback(
    async (surveyNumber: string): Promise<{ success: boolean; blockId?: string; error?: string }> => {
      if (!user) {
        return { success: false, error: "Please login to create a land record" }
      }

      setIsLoading(true)
      try {
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Check if survey number already exists
        const existingBlocks = JSON.parse(localStorage.getItem("landchain_blocks") || "[]")
        if (existingBlocks.some((b: LandBlock) => b.surveyNumber === surveyNumber)) {
          return { success: false, error: "Survey number already exists in the blockchain" }
        }

        const previousHash =
          existingBlocks.length > 0
            ? existingBlocks[existingBlocks.length - 1].blockHash
            : "0x0000000000000000000000000000000000000000000000000000000000000000"

        const blockId = `block_${Date.now()}`
        const newBlock: LandBlock = {
          blockId,
          surveyNumber,
          ownerName: user.name,
          ownerWallet: user.walletAddress,
          ownerId: user.id,
          documents: {},
          createdAt: Date.now(),
          blockHash: generateBlockHash(surveyNumber + user.walletAddress, previousHash),
          previousHash,
        }

        const updatedBlocks = [...existingBlocks, newBlock]
        localStorage.setItem("landchain_blocks", JSON.stringify(updatedBlocks))
        setBlocks(updatedBlocks)

        return { success: true, blockId }
      } catch (error) {
        return { success: false, error: "Failed to create land record" }
      } finally {
        setIsLoading(false)
      }
    },
    [user],
  )

  const uploadDocument = useCallback(
    async (
      surveyNumber: string,
      docType: "encumbrance" | "passbook" | "saleDeed" | "pattadhar" | "dtcp" | "survey-sketch",
      file: File,
      ipfsHash: string,
      fileUrl: string,
    ): Promise<{ success: boolean; error?: string }> => {
      if (!user) {
        return { success: false, error: "Please login to upload documents" }
      }

      setIsLoading(true)
      try {
        await new Promise((resolve) => setTimeout(resolve, 500))

        const existingBlocks: LandBlock[] = JSON.parse(localStorage.getItem("landchain_blocks") || "[]")
        const blockIndex = existingBlocks.findIndex((b) => b.surveyNumber === surveyNumber)

        if (blockIndex === -1) {
          return { success: false, error: "Land record not found" }
        }

        const block = existingBlocks[blockIndex]

        // Only owner can upload documents
        if (block.ownerId !== user.id) {
          return { success: false, error: "Only the owner can upload documents" }
        }

        // Check if document type already exists (no edit allowed)
        if (block.documents[docType]) {
          const docNames = {
            encumbrance: "Encumbrance Certificate",
            passbook: "Passbook",
            saleDeed: "Sale Deed",
            pattadhar: "1B (Pattadhar Passbook)",
            dtcp: "DTCP",
            "survey-sketch": "Survey Sketch",
          }
          return {
            success: false,
            error: `${docNames[docType]} already uploaded. Documents cannot be modified on blockchain.`,
          }
        }

        const documentRecord: DocumentRecord = {
          id: `doc_${Date.now()}`,
          type: docType,
          ipfsHash,
          fileName: file.name,
          fileType: file.type,
          fileUrl,
          uploadedAt: Date.now(),
          verified: false,
        }

        // Update block with new document (immutable - creates new block hash)
        const updatedBlock: LandBlock = {
          ...block,
          documents: {
            ...block.documents,
            [docType]: documentRecord,
          },
          blockHash: generateBlockHash(block.surveyNumber + ipfsHash, block.previousHash),
        }

        existingBlocks[blockIndex] = updatedBlock
        localStorage.setItem("landchain_blocks", JSON.stringify(existingBlocks))
        setBlocks(existingBlocks)

        return { success: true }
      } catch (error) {
        return { success: false, error: "Failed to upload document" }
      } finally {
        setIsLoading(false)
      }
    },
    [user],
  )

  const getBlockBySurveyNumber = useCallback(
    (surveyNumber: string): LandBlock | undefined => {
      return blocks.find((b) => b.surveyNumber.toLowerCase() === surveyNumber.toLowerCase())
    },
    [blocks],
  )

  const searchBlocks = useCallback(
    (query: string): LandBlock[] => {
      if (!query) return blocks
      const lowerQuery = query.toLowerCase()
      return blocks.filter(
        (b) => b.surveyNumber.toLowerCase().includes(lowerQuery) || b.ownerName.toLowerCase().includes(lowerQuery),
      )
    },
    [blocks],
  )

  return (
    <BlockchainContext.Provider
      value={{
        blocks,
        userBlocks,
        isLoading,
        createLandBlock,
        uploadDocument,
        getBlockBySurveyNumber,
        searchBlocks,
        refreshData,
      }}
    >
      {children}
    </BlockchainContext.Provider>
  )
}

export function useBlockchain() {
  const context = useContext(BlockchainContext)
  if (context === undefined) {
    throw new Error("useBlockchain must be used within a BlockchainProvider")
  }
  return context
}
