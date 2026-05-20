"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"

export interface User {
  id: string
  email?: string
  phone?: string
  name: string
  role: "user" | "admin"
  walletAddress: string // Generated wallet address for blockchain
  createdAt: number
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (data: { name: string; identifier: string; password: string; type: "email" | "phone" }) => Promise<{
    success: boolean
    error?: string
  }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Generate a pseudo wallet address from user ID
function generateWalletAddress(userId: string): string {
  const hash = userId.split("").reduce((acc, char) => {
    return ((acc << 5) - acc + char.charCodeAt(0)) | 0
  }, 0)
  return `0x${Math.abs(hash).toString(16).padStart(40, "0").slice(0, 40)}`
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("landchain_user")
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        console.error("Failed to parse saved user", e)
        localStorage.removeItem("landchain_user")
      }
    }
    setIsLoading(false)
  }, [])

  const signup = useCallback(
    async (data: { name: string; identifier: string; password: string; type: "email" | "phone" }): Promise<{
      success: boolean
      error?: string
    }> => {
      setIsLoading(true)
      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Check if user already exists
        const existingUsers = JSON.parse(localStorage.getItem("landchain_users") || "[]")
        const exists = existingUsers.some((u: User & { identifier: string }) => u.identifier === data.identifier)

        if (exists) {
          return { success: false, error: "Account already exists with this email/phone" }
        }

        const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2)}`
        const newUser: User & { identifier: string; password: string } = {
          id: userId,
          name: data.name,
          email: data.type === "email" ? data.identifier : undefined,
          phone: data.type === "phone" ? data.identifier : undefined,
          identifier: data.identifier,
          password: data.password, // In production, this would be hashed
          role: data.identifier === "admin@landchain.com" ? "admin" : "user",
          walletAddress: generateWalletAddress(userId),
          createdAt: Date.now(),
        }

        existingUsers.push(newUser)
        localStorage.setItem("landchain_users", JSON.stringify(existingUsers))

        const { password: _, identifier: __, ...safeUser } = newUser
        setUser(safeUser)
        localStorage.setItem("landchain_user", JSON.stringify(safeUser))

        return { success: true }
      } catch (error) {
        return { success: false, error: "Signup failed. Please try again." }
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const login = useCallback(
    async (identifier: string, password: string): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true)
      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const existingUsers = JSON.parse(localStorage.getItem("landchain_users") || "[]")
        const foundUser = existingUsers.find(
          (u: User & { identifier: string; password: string }) =>
            u.identifier === identifier && u.password === password,
        )

        if (!foundUser) {
          return { success: false, error: "Invalid credentials" }
        }

        const { password: _, identifier: __, ...safeUser } = foundUser
        setUser(safeUser)
        localStorage.setItem("landchain_user", JSON.stringify(safeUser))

        return { success: true }
      } catch (error) {
        return { success: false, error: "Login failed. Please try again." }
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem("landchain_user")
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
