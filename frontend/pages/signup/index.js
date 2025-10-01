"use client"

import React, { useState, useEffect } from "react"
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { getFirestore, doc, setDoc } from "firebase/firestore"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { X, Eye, EyeOff, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { app } from "../../lib/firebase"
import { useUser } from '../../lib/UserContext'

export default function SignUpPage() {
  const router = useRouter()
  const { login, setwebimage } = useUser()
  const [isLoading, setIsLoading] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [emailOrPhone, setEmailOrPhone] = useState('')
  const [password, setPassword] = useState('')
  const [age, setAge] = useState('')
  const [accountType, setAccountType] = useState('basic')
  const [gender, setGender] = useState('male')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [agreeToTermsAndPrivacy, setAgreeToTermsAndPrivacy] = useState(false)
  
  const auth = getAuth(app)
  const db = getFirestore(app)

  // Password strength checker
  useEffect(() => {
    if (!password) {
      setPasswordStrength(0)
      return
    }

    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    
    setPasswordStrength(strength)
  }, [password])

  // Email validation
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  // Age validation
  const validateAge = (age) => {
    const numAge = parseInt(age)
    return numAge >= 13 && numAge <= 120
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!firstName.trim()) newErrors.firstName = 'First name is required'
    if (!lastName.trim()) newErrors.lastName = 'Last name is required'
    
    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = 'Email is required'
    } else if (!validateEmail(emailOrPhone)) {
      newErrors.emailOrPhone = 'Please enter a valid email address'
    }
    
    if (!password) {
      newErrors.password = 'Password is required'
    } else if (passwordStrength < 3) {
      newErrors.password = 'Password is too weak'
    }
    
    if (!age) {
      newErrors.age = 'Age is required'
    } else if (!validateAge(age)) {
      newErrors.age = 'Age must be between 13 and 120'
    }

    if (!agreeToTermsAndPrivacy) {
      newErrors.terms = 'You must agree to the Terms & Conditions and Privacy Policy'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  useEffect(() => {
    const handleMessage = async (event) => {
      if (event.data.id === "finishedGeneration" && event.data.content.image) {
        setwebimage(event.data.content.image)
      }
    }

    window.addEventListener("message", handleMessage)
    return () => {
      window.removeEventListener("message", handleMessage)
    }
  }, [])

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        router.push("/")
      }
    })

    return () => unsubscribe()
  }, [auth, router])


  async function onSubmit(event) {
    event.preventDefault()
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form")
      return
    }

    setIsLoading(true)

    try {
      // Create a new user with Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, emailOrPhone, password)

      // Save additional user data to Firestore
      const userData = {
        uid: userCredential.user.uid,
        email: emailOrPhone,
        firstName: firstName,
        lastName: lastName,
        age: age,
        accountType: accountType,
        gender: gender,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", userCredential.user.uid), userData)
      await signInWithEmailAndPassword(auth, emailOrPhone, password)
      
      const message = {
        id: "setVestiToken",
        content: {
          value: emailOrPhone
        }
      }
      window.parent.postMessage(message, "*")

      login(userData)
      
      toast.success("Account created successfully! Redirecting...")
      router.push("/")
    } catch (error) {
      console.error("Signup error:", error.message)
      let errorMessage = "Something went wrong. Please try again."
      
      if (error.code === 'auth/email-already-in-use' || error.message === 'EMAIL_EXISTS') {
        errorMessage = "This email is already registered. Please sign in instead."
        // Clear the email field and focus it
        setEmailOrPhone('')
        setTimeout(() => {
          document.getElementById('emailOrPhone').focus()
        }, 100)
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Password is too weak. Please use a stronger password."
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Please enter a valid email address."
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = "Email/password accounts are not enabled. Please contact support."
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = "Network error. Please check your internet connection and try again."
      }
      
      setFormError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const getPasswordStrengthColor = () => {
    switch (passwordStrength) {
      case 0: return 'bg-red-500'
      case 1: return 'bg-red-500'
      case 2: return 'bg-yellow-500'
      case 3: return 'bg-yellow-500'
      case 4: return 'bg-green-500'
      default: return 'bg-gray-500'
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
          
          <div className="flex items-start justify-between mb-6">
            <div className="w-full">
              <div className="flex items-center justify-between w-full">
                <h2 className="text-2xl font-semibold text-white mb-1.5">Personalize Account</h2>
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
                  className={`w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all ${errors.firstName ? 'border-red-500' : ''}`}
                  placeholder="Jane" 
                  required
                />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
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
                  className={`w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all ${errors.lastName ? 'border-red-500' : ''}`}
                  placeholder="Doe" 
                  required
                />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-white/70 text-sm mb-1">
                Email
              </label>
              <input 
                type="email" 
                id="emailOrPhone"
                name="emailOrPhone"
                value={emailOrPhone}
                onChange={(e) => {
                  setEmailOrPhone(e.target.value)
                  setFormError('')
                  setErrors(prev => ({ ...prev, emailOrPhone: '' }))
                }}
                className={`w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all ${errors.emailOrPhone ? 'border-red-500' : ''}`}
                placeholder="Enter your email" 
                required
              />
              {errors.emailOrPhone && <p className="text-red-500 text-xs mt-1">{errors.emailOrPhone}</p>}
            </div>
            
            {formError && (
              <div className="mb-4 text-red-500 text-xs">
                {formError}
              </div>
            )}
            
            <div className="mb-4">
              <label className="block text-white/70 text-sm mb-1">
                Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="••••••••" 
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              {password && (
                <div className="mt-2">
                  <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getPasswordStrengthColor()} transition-all duration-300`}
                      style={{ width: `${(passwordStrength / 4) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-white/60 mt-1">
                    {passwordStrength === 0 && "Enter a password"}
                    {passwordStrength === 1 && "Very weak"}
                    {passwordStrength === 2 && "Weak"}
                    {passwordStrength === 3 && "Medium"}
                    {passwordStrength === 4 && "Strong"}
                  </p>
                </div>
              )}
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
                className={`w-full bg-black/20 border-white/20 text-white border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA]/30 transition-all ${errors.age ? 'border-red-500' : ''}`}
                placeholder="Enter your age" 
                required
              />
              {errors.age && <p className="text-red-500 text-xs mt-1">{errors.age}</p>}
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
                  "Sign up"
                )}
              </span>
            </button>
            
            <div className="relative flex items-center justify-center mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative bg-[#0c0c14] px-3">
                <span className="text-white/40 text-xs">OR</span>
              </div>
            </div>
            
            <button 
              type="button" 
              className="flex items-center justify-center gap-2 bg-white/5 border-white/20 text-white hover:bg-white/10 border py-2.5 rounded-lg mb-4 transition-all"
            >
              <div className="flex items-center justify-center w-4 h-4 bg-white rounded-full">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              </div>
              <span className="text-sm font-medium">Continue with Google</span>
            </button>
            
            <div className="text-center mt-2">
              <p className="text-white/60 text-sm">
                Already have an account?{' '}
                <Link href="/login" className="text-[#9333EA] font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}