import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/contexts/auth-context"
import { BlockchainProvider } from "@/contexts/blockchain-context"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "LandChain - Blockchain Land Registry",
  description: "Secure, transparent, and tamper-proof land registration system powered by blockchain technology",
  keywords: ["blockchain", "land registry", "property registration", "IPFS", "immutable records"],
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen flex flex-col bg-background">
        <AuthProvider>
          <BlockchainProvider>
            {children}
            <Toaster />
          </BlockchainProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
