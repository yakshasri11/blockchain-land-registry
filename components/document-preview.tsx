"use client"

import { useState } from "react"
import type { DocumentRecord } from "@/contexts/blockchain-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Eye, FileText, Calendar, Hash, ExternalLink, Shield, Blocks, Lock, Maximize2, User } from "lucide-react"

interface DocumentPreviewProps {
  document: DocumentRecord
  ownerName?: string
}

const DOC_TYPE_LABELS = {
  encumbrance: "Encumbrance Certificate (EC)",
  passbook: "Passbook",
  saleDeed: "Registration/Sale Deed",
  pattadhar: "1B (Pattadhar Passbook)",
  dtcp: "DTCP (Directorate of Town and Country Planning)",
  "survey-sketch": "Survey Sketch",
}

export function DocumentPreview({ document, ownerName }: DocumentPreviewProps) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [imageError, setImageError] = useState(false)

  const gateways = [
    process.env.NEXT_PUBLIC_PINATA_GATEWAY,
    "https://gateway.pinata.cloud/ipfs",
    "https://ipfs.io/ipfs",
    "https://cloudflare-ipfs.com/ipfs",
    "https://dweb.link/ipfs",
  ].filter(Boolean)

  // Primary IPFS URL
  const primaryGateway = gateways[0] || "https://gateway.pinata.cloud/ipfs"
  const ipfsUrl = `${primaryGateway}/${document.ipfsHash}`

  // Fallback: try fileUrl if it's a valid http URL, otherwise use IPFS
  const getDocumentUrl = () => {
    // If fileUrl exists and is a valid http/https URL (not blob:), use it
    if (document.fileUrl && document.fileUrl.startsWith("http")) {
      return document.fileUrl
    }
    // Otherwise use IPFS gateway
    return ipfsUrl
  }

  const documentUrl = getDocumentUrl()

  const handleImageError = () => {
    setImageError(true)
  }

  return (
    <Card className="border-green-200 bg-green-50/50">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-green-600" />
              {DOC_TYPE_LABELS[document.type]}
            </CardTitle>
            <CardDescription>{document.fileName}</CardDescription>
            {ownerName && (
              <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                <User className="h-3 w-3" />
                Uploaded by: <span className="font-medium">{ownerName}</span>
              </p>
            )}
          </div>
          <Badge variant="outline" className="border-green-600 text-green-700 gap-1">
            <Blocks className="h-3 w-3" />
            On Blockchain
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 p-2 bg-green-100 rounded text-xs text-green-800">
          <Lock className="h-3 w-3" />
          <span>This document is immutable - stored permanently on blockchain via IPFS</span>
        </div>

        {document.fileType.startsWith("image/") && (
          <div
            className="relative rounded-lg border overflow-hidden bg-white cursor-pointer"
            onClick={() => setPreviewOpen(true)}
          >
            {!imageError ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={documentUrl || "/placeholder.svg"}
                  alt={document.fileName}
                  className="w-full h-48 object-contain"
                  onError={handleImageError}
                  crossOrigin="anonymous"
                />
                <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                  <Badge className="gap-1 bg-green-600">
                    <Maximize2 className="h-3 w-3" />
                    Click to view full document
                  </Badge>
                </div>
              </>
            ) : (
              <div className="w-full h-48 flex flex-col items-center justify-center bg-gray-50">
                <FileText className="h-12 w-12 text-green-600 mb-2" />
                <p className="text-sm text-muted-foreground">Image stored on IPFS</p>
                <p className="text-xs text-green-600 mt-1">Click to view full document</p>
              </div>
            )}
          </div>
        )}

        {document.fileType === "application/pdf" && (
          <div
            className="rounded-lg border overflow-hidden bg-white p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setPreviewOpen(true)}
          >
            <FileText className="h-12 w-12 mx-auto text-red-500 mb-2" />
            <p className="font-medium">PDF Document</p>
            <p className="text-xs text-green-600 mt-1">Click to preview full document</p>
          </div>
        )}

        <div className="grid gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Hash className="h-4 w-4" />
            <span className="font-mono text-xs break-all">{document.ipfsHash}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Uploaded on {new Date(document.uploadedAt).toLocaleString()}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700" size="lg">
                <Eye className="h-5 w-5" />
                Preview Full Document
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {DOC_TYPE_LABELS[document.type]}
                  <Badge variant="outline" className="ml-2">
                    <Shield className="h-3 w-3 mr-1" />
                    View Only - Blockchain Secured
                  </Badge>
                </DialogTitle>
                {ownerName && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Document uploaded by: <span className="font-semibold">{ownerName}</span>
                  </p>
                )}
              </DialogHeader>
              <div className="mt-4 overflow-auto max-h-[70vh]">
                {document.fileType.startsWith("image/") ? (
                  <div className="flex flex-col items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={documentUrl || "/placeholder.svg"}
                      alt={document.fileName}
                      className="max-w-full h-auto max-h-[65vh] object-contain rounded-lg border shadow-lg"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        // Try alternate gateway on error
                        const target = e.target as HTMLImageElement
                        if (!target.src.includes("ipfs.io")) {
                          target.src = `https://ipfs.io/ipfs/${document.ipfsHash}`
                        }
                      }}
                    />
                    <p className="text-sm text-muted-foreground">{document.fileName}</p>
                  </div>
                ) : document.fileType === "application/pdf" ? (
                  <iframe src={documentUrl} className="w-full h-[65vh] rounded-lg border" title={document.fileName} />
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">Preview not available for this file type</p>
                    <Button asChild className="bg-green-600 hover:bg-green-700">
                      <a href={ipfsUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open in IPFS
                      </a>
                    </Button>
                  </div>
                )}
              </div>
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <span className="flex items-center gap-1">
                      <Hash className="h-3 w-3" />
                      IPFS: {document.ipfsHash.slice(0, 30)}...
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(document.uploadedAt).toLocaleString()}
                    </span>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href={documentUrl} target="_blank" rel="noopener noreferrer" className="gap-1">
                      <ExternalLink className="h-3 w-3" />
                      Open in New Tab
                    </a>
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button variant="outline" asChild className="gap-2 bg-transparent">
            <a href={ipfsUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">IPFS</span>
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
