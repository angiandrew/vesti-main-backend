"use client"

import React from "react"
import { useEffect } from "react"
import { getAuth,  } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore"; // Firestore functions
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { app } from "../../lib/firebase"
import { useUser } from '../../lib/UserContext';

export default function SetupProfile() {
  const router = useRouter()
  const { login } = useUser();
  const [isLoading, setIsLoading] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('male')
  const [agreeToTermsAndPrivacy, setAgreeToTermsAndPrivacy] = useState(false)
  const [errors, setErrors] = useState({})

  const auth = getAuth(app); // Initialize Firebase Auth
  const db = getFirestore(app); // Initialize Firestore

  const validateForm = () => {
    const newErrors = {}
    
    if (!firstName.trim()) newErrors.firstName = 'First name is required'
    if (!lastName.trim()) newErrors.lastName = 'Last name is required'
    if (!age) newErrors.age = 'Age is required'
    
    if (!agreeToTermsAndPrivacy) {
      newErrors.terms = 'You must agree to the Terms & Conditions and Privacy Policy'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function onSubmit(event) {
    event.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form")
      return
    }
    
    setIsLoading(true);

    try {
      // Get the current authenticated user
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error("No authenticated user found. Please sign in first.");
      }

      console.log("user after auth ", user);
      const userData = {
        uid: user.uid, // Firebase UID
        email: user.email,
        firstName: firstName,
        lastName: lastName,
        age: age,
        gender: gender,
        tryon: 25,
        createdAt: new Date().toISOString(), // Timestamp
      };

      // Add user data to the "users" collection in Firestore
      await setDoc(doc(db, "users", user.uid), userData);

      // Store user data in context
      login(userData);

      // Redirect to the choose photo page instead of checklist
      router.push("/");
    } catch (error) {
      console.error("Signup error:", error.message);
      toast({
        title: "Error",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#12121a] to-[#0c0c14]">
      <div className="w-full max-w-md">
        <div className="flex flex-col h-full p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="w-full">
              <div className="flex items-center justify-between w-full">
                <h2 className="text-2xl font-semibold text-white mb-1.5">Setup Profile</h2>
              </div>
            </div>
          </div>
          
          <form onSubmit={onSubmit} className="flex flex-col flex-1">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-white/70 text-sm mb-1">
                  First name
                </label>
                <input 
                  type="text" 
                  id="firstName"
                  name="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all"
                  placeholder="Jane" 
                  required
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-1">
                  Last name
                </label>
                <input 
                  type="text" 
                  id="lastName"
                  name="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all"
                  placeholder="Doe" 
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-white/70 text-sm mb-1">
                Age
              </label>
              <input 
                type="number" 
                id="age"
                name="age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all"
                placeholder="Enter your age" 
                required
              />
            </div>
            
            <div className="mb-6">
              <label className="block text-white/70 text-sm mb-2">
                Gender
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                    gender === 'male' 
                      ? 'bg-[#9333EA]/20 border-[#9333EA] text-[#9333EA] border' 
                      : 'bg-black/20 border-white/20 text-white/70 border hover:bg-black/30'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                    gender === 'female' 
                      ? 'bg-[#9333EA]/20 border-[#9333EA] text-[#9333EA] border' 
                      : 'bg-black/20 border-white/20 text-white/70 border hover:bg-black/30'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Terms and Privacy Policy Checkbox */}
            <div className="mb-6">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="agreeToTermsAndPrivacy"
                  checked={agreeToTermsAndPrivacy}
                  onChange={(e) => setAgreeToTermsAndPrivacy(e.target.checked)}
                  className="mt-1 w-4 h-4 text-[#9333EA] bg-black/20 border-white/20 rounded focus:ring-[#9333EA] focus:ring-2"
                />
                <label htmlFor="agreeToTermsAndPrivacy" className="text-white/70 text-sm leading-relaxed">
                  I agree to the{' '}
                  <Link href="/terms" className="text-[#9333EA] hover:underline font-medium">
                    Terms & Conditions
                  </Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-[#9333EA] hover:underline font-medium">
                    Privacy Policy
                  </Link>
                  {' '}and consent to the collection and use of my personal information
                </label>
              </div>
              {errors.terms && <p className="text-red-500 text-xs ml-7">{errors.terms}</p>}
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading}
              className="relative overflow-hidden bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-semibold py-3 rounded-lg mb-4 transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_15px_rgba(147,51,234,0.4)] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-20 transition-opacity duration-300"></div>
              <span className="relative z-10 text-sm flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Complete Setup"
                )}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
} 