"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useBlockchain, type LandBlock } from "@/contexts/blockchain-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DocumentUploader } from "@/components/document-uploader"
import { DocumentPreview } from "@/components/document-preview"
import { DORAuthDialog } from "@/components/dor-auth-dialog"
import {
  LogOut,
  Plus,
  Search,
  FileText,
  Loader2,
  AlertCircle,
  Shield,
  Eye,
  Hash,
  User,
  Calendar,
  Globe,
  Lock,
  Blocks,
  Code2,
  Database,
} from "lucide-react"
import { toast } from "sonner"

export default function HomePage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth()
  const { userBlocks, blocks, createLandBlock, isLoading, searchBlocks, refreshData } = useBlockchain()

  const [newSurveyNumber, setNewSurveyNumber] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [createError, setCreateError] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [dorAuthOpen, setDorAuthOpen] = useState(false)
  const [selectedBlock, setSelectedBlock] = useState<LandBlock | null>(null)
  const [activeTab, setActiveTab] = useState<"my-records" | "search-all">("my-records")

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    if (isAuthenticated) {
      refreshData()
    }
  }, [isAuthenticated, refreshData])

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const handleCreateLandRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateError("")

    if (!newSurveyNumber.trim()) {
      setCreateError("Please enter a survey number")
      return
    }

    setIsCreating(true)
    const result = await createLandBlock(newSurveyNumber.trim())
    setIsCreating(false)

    if (result.success) {
      toast.success("Land record created successfully on blockchain!")
      setNewSurveyNumber("")
      setCreateDialogOpen(false)
      refreshData()
    } else {
      setCreateError(result.error || "Failed to create land record")
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleDORAuthenticated = () => {
    setDorAuthOpen(false)
    setCreateDialogOpen(true)
  }

  const getDisplayBlocks = () => {
    if (activeTab === "my-records") {
      return searchQuery
        ? userBlocks.filter(
            (b) =>
              b.surveyNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
              b.ownerName.toLowerCase().includes(searchQuery.toLowerCase()),
          )
        : userBlocks
    } else {
      return searchQuery ? searchBlocks(searchQuery) : blocks
    }
  }

  const displayBlocks = getDisplayBlocks()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-background border-b sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Blocks className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">LandChain</span>
            <Badge variant="outline" className="hidden md:flex gap-1 text-xs">
              <Code2 className="h-3 w-3" />
              Solidity Powered
            </Badge>
            {user?.role === "admin" && <Badge variant="secondary">Admin</Badge>}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{user?.name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-slate-900">My Land Registry</h1>
            <p className="text-muted-foreground">
              All records are transparent - anyone can search and view documents by survey number
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="gap-2" onClick={() => setDorAuthOpen(true)}>
              <Plus className="h-4 w-4" />
              Add New Land Record
            </Button>
          </div>
        </div>

        <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Blockchain Secured Land Registry</h3>
                  <p className="text-sm text-muted-foreground">
                    Built with Solidity Smart Contracts - Documents stored on IPFS, hashes on blockchain
                  </p>
                </div>
              </div>
              <div className="flex gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Database className="h-3 w-3" />
                  Immutable
                </div>
                <div className="flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  Transparent
                </div>
                <div className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Tamper-proof
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{userBlocks.length}</p>
                  <p className="text-sm text-muted-foreground">My Records</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-green-100">
                  <Shield className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {
                      userBlocks.filter(
                        (b) =>
                          b.documents.encumbrance &&
                          b.documents.passbook &&
                          b.documents.saleDeed &&
                          b.documents.pattadhar &&
                          b.documents.dtcp &&
                          b.documents["survey-sketch"],
                      ).length
                    }
                  </p>
                  <p className="text-sm text-muted-foreground">Complete Records</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-blue-100">
                  <Blocks className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{blocks.length}</p>
                  <p className="text-sm text-muted-foreground">Total Blocks on Chain</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="my-records" className="gap-2">
              <Lock className="h-4 w-4" />
              My Records
            </TabsTrigger>
            <TabsTrigger value="search-all" className="gap-2">
              <Globe className="h-4 w-4" />
              Search All Records
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-records" className="space-y-6 mt-6">
            <Card>
              <CardContent className="pt-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search your records by survey number..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {displayBlocks.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery ? "No Records Found" : "No Land Records Yet"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery ? "Try a different search term" : "Create your first land record to get started"}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Land Record
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {displayBlocks.map((block) => (
                  <LandBlockCard
                    key={block.blockId}
                    block={block}
                    isOwner={true}
                    onSelect={() => setSelectedBlock(block)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="search-all" className="space-y-6 mt-6">
            <Alert className="border-blue-200 bg-blue-50">
              <Globe className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Blockchain Transparency:</strong> Search any land record by survey number. All uploaded
                documents are publicly viewable with full preview - this is how blockchain ensures trust. Documents
                cannot be edited or deleted.
              </AlertDescription>
            </Alert>

            <Card>
              <CardContent className="pt-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Enter survey number to search blockchain records..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {displayBlocks.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery ? "No Records Found" : "Search Blockchain Records"}
                  </h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? "No land records match your search on the blockchain"
                      : "Enter a survey number to view any land record and preview all uploaded documents"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {displayBlocks.map((block) => (
                  <LandBlockCard
                    key={block.blockId}
                    block={block}
                    isOwner={block.ownerId === user?.id}
                    onSelect={() => setSelectedBlock(block)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Selected Block Detail View */}
        {selectedBlock && (
          <Dialog open={!!selectedBlock} onOpenChange={() => setSelectedBlock(null)}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Blocks className="h-5 w-5 text-primary" />
                  Land Record: {selectedBlock.surveyNumber}
                  {selectedBlock.ownerId === user?.id ? (
                    <Badge variant="default">Owner</Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Eye className="h-3 w-3 mr-1" />
                      View Only
                    </Badge>
                  )}
                </DialogTitle>
                <DialogDescription>
                  {selectedBlock.ownerId === user?.id
                    ? "View documents and upload new ones (immutable once uploaded)"
                    : `Blockchain Transparency: You are viewing documents uploaded by ${selectedBlock.ownerName}. Click "Preview Full Document" to view each document in detail. Documents are stored on IPFS with hashes on blockchain - they cannot be modified.`}
                </DialogDescription>
              </DialogHeader>
              <LandRecordDetail
                block={selectedBlock}
                isOwner={selectedBlock.ownerId === user?.id}
                onUpdate={() => {
                  refreshData()
                  setTimeout(() => {
                    const updatedBlock = blocks.find((b) => b.blockId === selectedBlock.blockId)
                    if (updatedBlock) setSelectedBlock(updatedBlock)
                  }, 100)
                }}
              />
            </DialogContent>
          </Dialog>
        )}

        {/* DOR Authentication Dialog */}
        <DORAuthDialog open={dorAuthOpen} onOpenChange={setDorAuthOpen} onAuthenticated={handleDORAuthenticated} />

        {/* Create Land Record Dialog - now opens after DOR authentication */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Land Record</DialogTitle>
              <DialogDescription>
                Enter the survey number to create a new land record on the blockchain. This action is permanent and
                cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateLandRecord} className="space-y-4">
              {createError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{createError}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="survey-number">Survey Number (from Encumbrance Certificate)</Label>
                <Input
                  id="survey-number"
                  placeholder="e.g., SRV-2024-001"
                  value={newSurveyNumber}
                  onChange={(e) => setNewSurveyNumber(e.target.value)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Record"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </main>

      <footer className="border-t bg-background mt-12">
        <div className="container py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Blocks className="h-4 w-4" />
              <span>Powered by Blockchain Technology</span>
            </div>
            <div className="flex gap-6">
              <span className="flex items-center gap-1">
                <Code2 className="h-3 w-3" />
                Solidity Smart Contracts
              </span>
              <span className="flex items-center gap-1">
                <Database className="h-3 w-3" />
                IPFS Storage
              </span>
              <span className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                SHA-256 Hashing
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function LandBlockCard({
  block,
  isOwner,
  onSelect,
}: {
  block: LandBlock
  isOwner: boolean
  onSelect: () => void
}) {
  const docCount = [
    block.documents.encumbrance,
    block.documents.passbook,
    block.documents.saleDeed,
    block.documents.pattadhar,
    block.documents.dtcp,
    block.documents["survey-sketch"],
  ].filter(Boolean).length

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={onSelect}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{block.surveyNumber}</CardTitle>
            <CardDescription className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {block.ownerName}
            </CardDescription>
          </div>
          <div className="flex flex-col gap-1 items-end">
            <Badge variant={docCount === 6 ? "default" : "secondary"}>{docCount}/6 Docs</Badge>
            {isOwner ? (
              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">
                Your Property
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300">
                <Globe className="h-3 w-3 mr-1" />
                Public View
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <div
            className={`p-2 rounded text-center text-xs ${block.documents.encumbrance ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
          >
            EC {block.documents.encumbrance && "✓"}
          </div>
          <div
            className={`p-2 rounded text-center text-xs ${block.documents.passbook ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
          >
            Passbook {block.documents.passbook && "✓"}
          </div>
          <div
            className={`p-2 rounded text-center text-xs ${block.documents.saleDeed ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
          >
            Sale Deed {block.documents.saleDeed && "✓"}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div
            className={`p-2 rounded text-center text-xs ${block.documents.pattadhar ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
          >
            1B {block.documents.pattadhar && "✓"}
          </div>
          <div
            className={`p-2 rounded text-center text-xs ${block.documents.dtcp ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
          >
            DTCP {block.documents.dtcp && "✓"}
          </div>
          <div
            className={`p-2 rounded text-center text-xs ${block.documents["survey-sketch"] ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
          >
            Survey {block.documents["survey-sketch"] && "✓"}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {new Date(block.createdAt).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <Hash className="h-3 w-3" />
            {block.blockHash.slice(0, 10)}...
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full gap-2 bg-transparent">
          <Eye className="h-4 w-4" />
          {isOwner ? "View & Upload Documents" : "Preview Documents"}
        </Button>
      </CardContent>
    </Card>
  )
}

function LandRecordDetail({
  block,
  isOwner,
  onUpdate,
}: {
  block: LandBlock
  isOwner: boolean
  onUpdate: () => void
}) {
  const [activeDocTab, setActiveDocTab] = useState<
    "encumbrance" | "passbook" | "saleDeed" | "pattadhar" | "dtcp" | "survey-sketch"
  >("encumbrance")

  return (
    <div className="space-y-6">
      {/* Block Info */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-muted-foreground">Survey Number</Label>
          <p className="font-medium">{block.surveyNumber}</p>
        </div>
        <div className="space-y-2">
          <Label className="text-muted-foreground">Owner</Label>
          <p className="font-medium">{block.ownerName}</p>
        </div>
        <div className="space-y-2">
          <Label className="text-muted-foreground">Block Hash (Immutable)</Label>
          <p className="font-mono text-xs break-all bg-muted p-2 rounded">{block.blockHash}</p>
        </div>
        <div className="space-y-2">
          <Label className="text-muted-foreground">Previous Block Hash</Label>
          <p className="font-mono text-xs break-all bg-muted p-2 rounded">{block.previousHash}</p>
        </div>
      </div>

      <Alert className={isOwner ? "border-amber-200 bg-amber-50" : "border-blue-200 bg-blue-50"}>
        <Shield className={`h-4 w-4 ${isOwner ? "text-amber-600" : "text-blue-600"}`} />
        <AlertDescription className={isOwner ? "text-amber-800" : "text-blue-800"}>
          {isOwner
            ? "You are the owner. You can upload documents, but once uploaded they are permanently stored on blockchain and cannot be edited or deleted."
            : `Blockchain Transparency: You are viewing documents uploaded by ${block.ownerName}. Click "Preview Full Document" to view each document in detail. Documents are stored on IPFS with hashes on blockchain - they cannot be modified.`}
        </AlertDescription>
      </Alert>

      {/* Document Tabs */}
      <Tabs value={activeDocTab} onValueChange={(v) => setActiveDocTab(v as typeof activeDocTab)}>
        <TabsList className="grid w-full grid-cols-6 gap-1">
          <TabsTrigger value="encumbrance" className="gap-1 text-xs px-2">
            <span className="hidden sm:inline">EC</span>
            <span className="sm:hidden">EC</span>
            {block.documents.encumbrance && (
              <Badge variant="secondary" className="h-4 w-4 p-0 justify-center text-[10px]">
                ✓
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="passbook" className="gap-1 text-xs px-2">
            <span className="hidden md:inline">Passbook</span>
            <span className="md:hidden">PB</span>
            {block.documents.passbook && (
              <Badge variant="secondary" className="h-4 w-4 p-0 justify-center text-[10px]">
                ✓
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="saleDeed" className="gap-1 text-xs px-2">
            <span className="hidden md:inline">Sale Deed</span>
            <span className="md:hidden">SD</span>
            {block.documents.saleDeed && (
              <Badge variant="secondary" className="h-4 w-4 p-0 justify-center text-[10px]">
                ✓
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pattadhar" className="gap-1 text-xs px-2">
            <span className="hidden md:inline">1B</span>
            <span className="md:hidden">1B</span>
            {block.documents.pattadhar && (
              <Badge variant="secondary" className="h-4 w-4 p-0 justify-center text-[10px]">
                ✓
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="dtcp" className="gap-1 text-xs px-2">
            <span className="hidden md:inline">DTCP</span>
            <span className="md:hidden">DT</span>
            {block.documents.dtcp && (
              <Badge variant="secondary" className="h-4 w-4 p-0 justify-center text-[10px]">
                ✓
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="survey-sketch" className="gap-1 text-xs px-2">
            <span className="hidden md:inline">Survey</span>
            <span className="md:hidden">SV</span>
            {block.documents["survey-sketch"] && (
              <Badge variant="secondary" className="h-4 w-4 p-0 justify-center text-[10px]">
                ✓
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {(["encumbrance", "passbook", "saleDeed", "pattadhar", "dtcp", "survey-sketch"] as const).map((docType) => (
          <TabsContent key={docType} value={docType} className="mt-4">
            {block.documents[docType] ? (
              <DocumentPreview document={block.documents[docType]!} ownerName={block.ownerName} />
            ) : isOwner ? (
              <DocumentUploader surveyNumber={block.surveyNumber} docType={docType} onSuccess={onUpdate} />
            ) : (
              <Card className="border-dashed">
                <CardContent className="py-8 text-center">
                  <FileText className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground font-medium">No document uploaded yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Only the property owner ({block.ownerName}) can upload this document
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
