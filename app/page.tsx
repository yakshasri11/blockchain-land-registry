"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { LoginForm } from "@/components/login-form"
import { Building2, Shield, FileCheck, Lock } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push("/home")
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Features */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between text-primary-foreground">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <Building2 className="h-10 w-10" />
            <span className="text-2xl font-bold">LandChain</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-balance">Secure Land Records on Blockchain</h1>
          <p className="text-lg opacity-90">
            Store your land ownership documents securely and permanently on the blockchain. No tampering, no fraud,
            complete transparency.
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-primary-foreground/10">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Immutable Records</h3>
              <p className="opacity-80">Once uploaded, documents cannot be modified or deleted</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-primary-foreground/10">
              <FileCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Document Storage</h3>
              <p className="opacity-80">Store EC, Passbook, and Sale Deeds securely on IPFS</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-primary-foreground/10">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Fraud Prevention</h3>
              <p className="opacity-80">Blockchain ensures authenticity and prevents corruption</p>
            </div>
          </div>
        </div>

        <p className="text-sm opacity-70">© 2025 LandChain. Blockchain-powered land registry.</p>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <Building2 className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">LandChain</span>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
