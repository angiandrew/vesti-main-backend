"use client"

import React, { useState, useEffect } from "react"
import { X } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { useUser } from '../../lib/UserContext'
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { app } from '../../lib/firebase'
import { useRouter } from "next/router"
import { getAuth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth"

export default function LoginPage({ onClose }) {
  const { login, setwebimage } = useUser()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const db = getFirestore(app)
  const auth = getAuth(app)
  
  // Check for stored token on page load
  useEffect(() => {
    const checkStoredToken = async () => {
      try {
        // Send a message to get the token from storage
        const message = {
          id: "getVestiToken",
          content: {}
        }
        
        window.parent.postMessage(message, "*")
      } catch (error) {
        console.error("Error checking stored token:", error)
      }
    }
    
    checkStoredToken()
  }, [])
  
  useEffect(() => {
    const handleMessage = async (event) => {
      // Process the incoming message
      if (event.data.id === "finishedGeneration" && event.data.content.image) {
        setwebimage(event.data.content.image)
      }
      
      // Handle getVestiToken request
      if (event.data.id === "getVestiToken") {
        // Get the current user's email if available
        const user = auth.currentUser
        const response = {
          id: "vestiTokenResponse",
          content: {
            token: user ? user.email : null
          }
        }
        
        // Send the token back to the requester
        event.source.postMessage(response, event.origin || "*")
      }
      
      // Handle token response and attempt auto-login
      if (event.data.id === "vestiTokenResponse" && event.data.content.token) {
        const storedEmail = event.data.content.token
        
        try {
          // Check if this email exists in the database
          const usersCollection = collection(db, 'users')
          const q = query(usersCollection, where('email', '==', storedEmail))
          const querySnapshot = await getDocs(q)
          
          if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data()
            
            // If user exists in the database, log them in
            login(userData)
            router.push("/", undefined, { shallow: true })
          }
        } catch (error) {
          console.error("Error during auto-login:", error)
        }
      }
    }

    // Add the event listener
    window.addEventListener("message", handleMessage)

    // Cleanup function
    return () => {
      window.removeEventListener("message", handleMessage)
    }
  }, [db, login, router, setwebimage, auth])

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async user => {
      if (user) {
        try {
          const usersCollection = collection(db, 'users')
          const q = query(usersCollection, where('email', '==', user.email))
          const querySnapshot = await getDocs(q)

          if (!querySnapshot.empty) {
            router.push("/")
          } else {
            console.log('No user found with the specified email')
          }
        } catch (error) {
          // Handle error
        }
      }
    })

    return () => unsubscribe()
  }, [auth, router, db])

  async function onSubmit(event) {
    event.preventDefault()
    setIsLoading(true)

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      // Fetch user data from Firestore
      const q = query(collection(db, "users"), where("email", "==", user.email))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data()
        login(userData) // Store user data in context
      }
      else {
        // Handle new user creation if needed
        router.push("/setupprofile", undefined, { shallow: true })
      }

      setIsLoading(false)
      const message = {
        id: "setVestiToken",
        content: {
         value: user.email
        }
      }
      window.parent.postMessage(message, "*")
      router.push("/", undefined, { shallow: true })
    } catch (error) {
      setIsLoading(false)
      setError(error.code === 'auth/invalid-credential' 
        ? "Invalid email or password. Please check your credentials and try again."
        : error.message || "Something went wrong. Please try again.")
    }
  }

  const handleGoogleSignIn = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    const provider = new GoogleAuthProvider()
    try {
      const result = await signInWithPopup(auth, provider)
      const user = result.user

      // Fetch user data from Firestore
      const q = query(collection(db, "users"), where("email", "==", user.email))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data()
        login(userData) // Store user data in context
        setIsLoading(false)
        const message = {
          id: "setVestiToken",
          content: {
            value: user.email
          }
        };
        window.parent.postMessage(message, "*");
        router.push("/" , undefined, { shallow: true });
      } else {
        // Handle new user creation if needed
        router.push("/setupprofile", undefined, { shallow: true })
      }

    } catch (error) {
      setIsLoading(false)
      toast({
        title: "Error",
        description: "Your sign in request failed. Please try again.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#12121a] to-[#0c0c14]">
      <div className="w-full max-w-md">
        <div className="flex flex-col h-full p-6">
          {/* Logo */}
          <div className="flex justify-center ">
            <img 
              src="/logoForAuth.png" 
              alt="Vesti Logo" 
              className="h-24 w-auto"
            />
          </div>
          
          {/* Header with title */}
          <div className="flex items-start justify-between mb-4">
            <div className="w-full">
              <div className="flex items-center justify-between w-full">
                <h2 className="text-2xl font-semibold text-white mb-1.5">Welcome back</h2>

              </div>
              <p className="text-white/60 text-sm">Enter your details to sign in to your account</p>
            </div>
          </div>
          
          {/* Login form */}
          <form onSubmit={onSubmit} className="flex flex-col flex-1">
            <div className="mb-3">
              <label className="block text-white/70 text-xs mb-0.5">
                Email or Phone Number
              </label>
              <input 
                type="email" 
                id="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                className="w-full bg-black/20 border-white/10 text-white border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all"
                placeholder="m@example.com" 
                required
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-white/70 text-xs mb-0.5">
                Password
              </label>
              <input 
                type="password" 
                id="password"
                name="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
                className="w-full bg-black/20 border-white/10 text-white border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all"
                placeholder="••••••••" 
                required
              />
            </div>
            
            {error && (
              <div className="mb-4 text-red-500 text-xs">
                {error}
              </div>
            )}
            
            {/* Sign in button with enhanced glow */}
            <button 
              type="submit" 
              disabled={isLoading}
              className="relative overflow-hidden bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-medium py-2 rounded-lg mb-4 transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_15px_rgba(147,51,234,0.4)]"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-20 transition-opacity duration-300"></div>
              <span className="relative z-10 text-sm">{isLoading ? "Signing in..." : "Sign in"}</span>
            </button>
            
            {/* Divider */}
            <div className="relative flex items-center justify-center mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative bg-[#0c0c14] px-3">
                <span className="text-white/40 text-[10px]">OR</span>
              </div>
            </div>
            
            {/* Google sign in button */}
            <button 
              type="button" 
              onClick={handleGoogleSignIn}
              className="flex items-center justify-center gap-2 bg-white/5 border-white/10 text-white hover:bg-white/10 border py-2 rounded-lg mb-4 transition-all"
            >
              <div className="flex items-center justify-center w-4 h-4 bg-white rounded-full">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              </div>
              <span className="text-xs font-medium">Continue with Google</span>
            </button>
            
            {/* Sign up link */}
            <div className="text-center mt-2">
              <p className="text-white/60 text-xs">
                Don't have an account?{' '}
                <Link href="/signup" className="text-[#9333EA] font-medium hover:underline">
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}