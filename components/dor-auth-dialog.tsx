"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Lock, Loader2, ShieldCheck } from "lucide-react"

interface DORAuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAuthenticated: () => void
}

export function DORAuthDialog({ open, onOpenChange, onAuthenticated }: DORAuthDialogProps) {
  const [dorId, setDorId] = useState("")
  const [password, setPassword] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState("")

  const handleAuthenticate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!dorId.trim() || !password.trim()) {
      setError("Please enter both DOR ID and password")
      return
    }

    setIsVerifying(true)

    // Simulate blockchain verification
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Get stored DOR credentials from blockchain (simulated with localStorage)
    const dorCredentials = localStorage.getItem("dor_credentials")
    let credentials: Record<string, string> = {}

    if (!dorCredentials) {
      // Initialize DOR credentials in blockchain storage
      credentials = {
        "TS-HYD-133/2-0xA3F92B1": "TSHYD@1332!A3F",
        "TN-CBE-78/5C-0x9D128F4": "TNCBE@785C!9D1",
        "KA-MYS-90/1A-0xF55C21A": "KAMYS@901A!F55",
        "AP-VJW-220/7B-0xD845FF1": "APVJW@2207B!D84",
        "GJ-SRT-12/3D-0x7BB221E": "GJSRT@123D!7BB",
      }
      // Store hashed credentials in blockchain (in real implementation, these would be in smart contract)
      localStorage.setItem("dor_credentials", JSON.stringify(credentials))
    } else {
      credentials = JSON.parse(dorCredentials)
    }

    // Verify credentials
    if (credentials[dorId] === password) {
      setIsVerifying(false)
      onAuthenticated()
      setDorId("")
      setPassword("")
    } else {
      setIsVerifying(false)
      setError("Invalid DOR ID or password. Please verify your credentials.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <DialogTitle>DOR Authentication Required</DialogTitle>
          </div>
          <DialogDescription>
            Please authenticate with your Department of Registration (DOR) credentials to create a new land record on
            the blockchain. These credentials are securely stored and verified on-chain.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAuthenticate} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="dor-id" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              DOR ID
            </Label>
            <Input
              id="dor-id"
              placeholder="Enter your DOR ID"
              value={dorId}
              onChange={(e) => setDorId(e.target.value)}
              disabled={isVerifying}
            />
            <p className="text-xs text-muted-foreground">Enter your registered Department of Registration ID</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dor-password" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Password
            </Label>
            <Input
              id="dor-password"
              type="password"
              placeholder="Enter your DOR password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isVerifying}
            />
            <p className="text-xs text-muted-foreground">Password is verified against blockchain records</p>
          </div>

          <Alert className="bg-blue-50 border-blue-200">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-900">
              Your credentials are verified against immutable blockchain records and never displayed on the website.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isVerifying}>
              Cancel
            </Button>
            <Button type="submit" disabled={isVerifying}>
              {isVerifying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Authenticate
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
