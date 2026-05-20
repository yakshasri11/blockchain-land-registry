"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useBlockchain } from "@/contexts/blockchain-context"
import { uploadFileToIPFS } from "@/app/actions/ipfs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Upload, File, Loader2, AlertCircle, Check, Shield, Eye, X } from "lucide-react"
import { toast } from "sonner"

interface DocumentUploaderProps {
  surveyNumber: string
  docType: "encumbrance" | "passbook" | "saleDeed" | "pattadhar" | "dtcp" | "survey-sketch"
  onSuccess?: () => void
}

const DOC_TYPE_LABELS = {
  encumbrance: "Encumbrance Certificate (EC)",
  passbook: "Passbook",
  saleDeed: "Registration/Sale Deed",
  pattadhar: "1B (Pattadhar Passbook)",
  dtcp: "DTCP (Directorate of Town and Country Planning)",
  "survey-sketch": "Survey Sketch",
}

export function DocumentUploader({ surveyNumber, docType, onSuccess }: DocumentUploaderProps) {
  const { uploadDocument } = useBlockchain()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")
  const [uploadComplete, setUploadComplete] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB")
        return
      }
      // Validate file type
      const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"]
      if (!allowedTypes.includes(file.type)) {
        setError("Only PDF, JPG, and PNG files are allowed")
        return
      }
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      setError("")
    }
  }, [])

  const handleClearFile = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedFile(null)
    setPreviewUrl(null)
    setError("")
  }, [previewUrl])

  const handleUpload = async () => {
    if (!selectedFile || !previewUrl) return

    setIsUploading(true)
    setError("")

    try {
      // Upload to IPFS via server action
      const formData = new FormData()
      formData.append("file", selectedFile)

      const ipfsResult = await uploadFileToIPFS(formData)

      if (!ipfsResult.success || !ipfsResult.hash) {
        throw new Error(ipfsResult.error || "Failed to upload to IPFS")
      }

      // Store on blockchain
      const blockchainResult = await uploadDocument(surveyNumber, docType, selectedFile, ipfsResult.hash, previewUrl)

      if (!blockchainResult.success) {
        throw new Error(blockchainResult.error || "Failed to store on blockchain")
      }

      setUploadComplete(true)
      toast.success(`${DOC_TYPE_LABELS[docType]} uploaded successfully!`)

      if (onSuccess) {
        setTimeout(onSuccess, 1500)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setIsUploading(false)
    }
  }

  if (uploadComplete) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="py-8 text-center">
          <Check className="h-12 w-12 mx-auto text-green-600 mb-4" />
          <h3 className="text-lg font-semibold text-green-800 mb-2">Upload Successful!</h3>
          <p className="text-green-700">{DOC_TYPE_LABELS[docType]} has been permanently stored on the blockchain.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload {DOC_TYPE_LABELS[docType]}
          </CardTitle>
          <CardDescription>
            Upload your document. It will be stored on IPFS and its hash will be recorded on the blockchain permanently.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Once uploaded, this document cannot be edited or removed. Make sure you&apos;re uploading the correct
              file.
            </AlertDescription>
          </Alert>

          <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
            <input
              type="file"
              id={`file-${docType}`}
              className="hidden"
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png"
            />
            <label htmlFor={`file-${docType}`} className="cursor-pointer block">
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <File className="h-10 w-10 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="font-medium">Click to select file</p>
                  <p className="text-sm text-muted-foreground">PDF, JPG, or PNG (max 10MB)</p>
                </div>
              )}
            </label>
          </div>

          {selectedFile && previewUrl && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 gap-2 bg-transparent"
                onClick={() => setShowPreview(true)}
              >
                <Eye className="h-4 w-4" />
                Preview Before Upload
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleClearFile}
                className="text-destructive hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button onClick={handleUpload} disabled={!selectedFile || isUploading} className="w-full">
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading to Blockchain...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload to Blockchain
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Preview: {selectedFile?.name}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 overflow-auto max-h-[70vh]">
            {previewUrl && selectedFile?.type.startsWith("image/") && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl || "/placeholder.svg"}
                alt="Preview"
                className="w-full h-auto max-h-[65vh] object-contain rounded-lg"
              />
            )}
            {previewUrl && selectedFile?.type === "application/pdf" && (
              <iframe src={previewUrl} className="w-full h-[65vh] rounded-lg border" title="PDF Preview" />
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setShowPreview(false)}>
              Close Preview
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setShowPreview(false)
                handleUpload()
              }}
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Confirm & Upload
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
