"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { ArrowLeft, Upload, ArrowRight, Camera, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Progress } from "@/components/ui/progress"
import { getFirestore, collection, query, where, doc, updateDoc, getDocs } from 'firebase/firestore';
import { useUser } from '../lib/UserContext';
import { useRouter } from 'next/router';
import { app } from '../lib/firebase';
import pic2 from '../public/pic2.jpeg'
import { getAuth } from "firebase/auth";
import { toast } from "sonner";
import { handleBlobUpload } from '../lib/helper';

const photos = [
  "https://res.cloudinary.com/djzvspy6w/image/upload/v1742644667/pic2_b221jh.jpg",
]

const db = getFirestore(app)
const auth = getAuth(app)

export default function ProfileAndPhotoPage() {
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const router = useRouter();
  const { login, user } = useUser();
  const authuser = auth.currentUser;
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeSection, setActiveSection] = useState('default');
  const [tryOnCredits, setTryOnCredits] = useState(null);
  const [accountType, setAccountType] = useState(null);

  useEffect(() => {
    // If user has a profile photo, show it in the preview
    if (user && user.profilePhoto) {
      fetchUserData(user.email);
      if (typeof user.profilePhoto === 'string') {
        setPreviewUrl(user.profilePhoto);
      }
    }
      
  }, [user]);

  const fetchUserData = async (email) => {
    try {
      // Fetch tryOn credits
      const tryOn = await getTryOn(email);
      if (tryOn !== null) {
        setTryOnCredits(tryOn);
      }

      // Fetch account type
      const type = await getAccountType(email);
      if (type !== null) {
        setAccountType(type);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast({
        title: "Error",
        description: "Could not fetch your account data. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Function to get tryOn credits
  async function getTryOn(email) {
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.error('No user found with this email:', email);
      return null;
    }

    const userDoc = querySnapshot.docs[0];
    return userDoc.data().tryOnCredits; // Changed from tryon to tryOnCredits to match the component
  }

  // Function to get account type
  async function getAccountType(email) {
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.error('No user found with this email:', email);
      return null;
    }

    const userDoc = querySnapshot.docs[0];
    return userDoc.data().accountType;
  }

  const handleUploadButtonClick = () => {
    fileInputRef.current?.click();
    fileInputRef.current?.addEventListener("change", (event) => {
      setIsUploading(true);
      const file = event.target.files[0];
      if (file) {
        handleBlobUpload(file, user).then((url) => {
          
          setPreviewUrl(url);
          setSelectedPhoto(null);
          setIsUploading(false);
        }).catch((error) => {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          })
          setIsUploading(false);
        });
      }
    }, { once: true });
  };


  const handlePhotoSelect = async () => {
    if (selectedPhoto === null && previewUrl === null) {
      toast({
        title: "Error",
        description: "Please select a photo.",
        variant: "destructive",
      })
      return;
    }

    if (!user) {
      console.error("User data is not available.");
      return;
    }
    
    let newProfilePhoto;
    if (previewUrl) {
      newProfilePhoto = previewUrl;
    } else if (selectedPhoto !== null) {
      newProfilePhoto = photos[selectedPhoto];
    } else {
      // Keep existing photo
      newProfilePhoto = user.profilePhoto;
    }
    
    login({
      ...user,
      profilePhoto: newProfilePhoto,
    });

    try {
      const q = query(collection(db, "users"), where("email", "==", authuser.email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id);
        await updateDoc(userDocRef, {
          profilePhoto: newProfilePhoto,
        });
        
        toast({
          title: "Success",
          description: "Your profile photo has been updated!",
        });
        
        setActiveSection('default');
      } else {
        console.error("No document found for this user email");
        toast({
          title: "Error",
          description: "Could not find your account. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating user profile photo:", error);
      toast({
        title: "Error",
        description: "Could not update your profile photo. Please try again.",
        variant: "destructive",
      });
    }
  }

  const handleSignOut = () => {
    const message = {
      id: "logout",
    };
    window.parent.postMessage(message, "*");
    auth.signOut().then(() => {
      router.push("/login");
      toast({
        title: "Success",
        description: "You have been logged out.",
      });
    }).catch((error) => {
      toast({
        title: "Error",
        description: "Could not sign out. Please try again.",
        variant: "destructive",
      });
    });
  }

  // Format tryOn credits display
  const formatTryOnCredits = () => {
    if (tryOnCredits !== null) {
      return `${tryOnCredits}/100`;
    }
    return user?.tryOnCredits || "100/100";
  };

  // Calculate progress percentage for tryOn credits
  const calculateProgressValue = () => {
    if (tryOnCredits !== null) {
      return tryOnCredits;
    }
    if (user?.tryOnCredits) {
      const match = user.tryOnCredits.match(/(\d+)\/\d+/);
      return match ? parseInt(match[1]) : 100;
    }
    return 100;
  };

  return (
    isUploading ? (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 to-black flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-purple-300 animate-pulse">Uploading your photo...</p>
        </div>
      </div>
    ) : (
      <main className="min-h-screen bg-gradient-to-b from-slate-950 to-black text-white pb-20">
        <div className="container mx-auto px-4 pt-6">
          <h1 className="text-base font-bold text-center mb-2 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Your Vesti Profile
          </h1>
          <p className="text-xs text-zinc-400 text-center mb-8 max-w-lg mx-auto">
            Manage your profile and try-on photo in one place
          </p>
  
          <div className="flex flex-col md:flex-row gap-8 max-w-5xl mx-auto">
  
            {/* Photo Selection Section */}
            <div className="w-full md:w-1/2 space-y-6">
              {activeSection === 'default' ? (
  
            <div className="w-full md:w-1/2 space-y-8">
            <div className="flex flex-col items-center mb-8">
              <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-purple-500/70 shadow-lg shadow-purple-500/30 mb-4">
                {(user && user.profilePhoto) || previewUrl ? (
                  <Image
                    src={previewUrl || (typeof user.profilePhoto === 'string' ? user.profilePhoto : user.profilePhoto)}
                    alt="Profile photo"
                    fill
                    className="object-contain"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                    <Camera className="w-10 h-10 text-zinc-400" />
                  </div>
                )}
              </div>
              
              <Button 
                onClick={() => setActiveSection('change-photo')} 
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-xl text-xs font-medium shadow-md shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-[1.02] border-0"
              >
                <Camera className="w-4 h-4 mr-2" />
                Change Photo
              </Button>
            </div>
              
            {/* Profile Info Card */}
            <div className="p-6 bg-zinc-900/70 backdrop-blur-sm rounded-xl shadow-lg space-y-6 border border-zinc-800/50">
              {/* Username */}
              <div className="space-y-2">
                <Label className="text-xs text-zinc-400">USERNAME</Label>
                <h2 className="text-base font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {user ? user.name : "Guest"}
                </h2>
              </div>
            
              {/* Account Type */}
              <div className="space-y-2">
                <Label className="text-xs text-zinc-400">ACCOUNT TYPE</Label>
                <div className="flex items-center gap-3">
                  <Badge className="bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 text-xs">
                    {accountType || (user ? user.accountType || "Basic" : "Basic")}
                  </Badge>
                  <Button size="sm" className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white border-0 shadow-md shadow-purple-500/20 text-xs">
                    Upgrade
                  </Button>
                </div>
              </div>
            
              <div className="flex flex-col sm:flex-row gap-y-8 sm:gap-y-0 w-full justify-between">
                {/* Gender Preference */}
                <div className="space-y-2">
                  <Label className="text-xs text-zinc-400">GENDER PREFERENCE</Label>
                  <RadioGroup defaultValue={user && user.gender === 'female' ? "woman" : "man"} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="man" id="man" className="text-white border-purple-400" />
                      <Label htmlFor="man" className="text-xs text-white">Man</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="woman" id="woman" className="text-white border-purple-400" />
                      <Label htmlFor="woman" className="text-xs text-white">Woman</Label>
                    </div>
                  </RadioGroup>
                </div>
            
                {/* Try On Credits */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-zinc-400">TRY ON CREDITS</Label>
                    <span className="text-xs text-zinc-300">{formatTryOnCredits()}</span>
                  </div>
                  <Progress value={calculateProgressValue()} className="h-2 bg-white/10" indicatorClassName="bg-gradient-to-r from-violet-600 to-purple-600" />
                </div>
              </div>
  
              {/* Sign Out Button */}
              <Button onClick={handleSignOut} className="w-full py-4 mt-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-medium shadow-md shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-300 transform hover:scale-[1.02] border border-zinc-700/50">
                Log Out
              </Button>
            </div>
          </div>
  
              ) : (
                <div className="bg-zinc-900/70 backdrop-blur-sm rounded-xl p-6 border border-zinc-800/50 shadow-lg space-y-6">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-base font-semibold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                      Choose Your Try-on Photo
                    </h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setActiveSection('default')}
                      className="text-zinc-400 hover:text-white hover:bg-zinc-800 text-xs"
                    >
                      <ArrowLeft className="w-4 h-4 mr-1" />
                      Back
                    </Button>
                  </div>
                  
                  <p className="text-xs text-zinc-400">
                    Select one of our models or upload your own photo to see how clothes will look on you
                  </p>
                  
                  {/* Photo Selection Grid */}
                  <div className="flex justify-center">
                    <div className="flex gap-4">
                      {photos.map((photo, index) => (
                        <button
                          key={index}
                          onClick={() => { setSelectedPhoto(index); setPreviewUrl(null); }}
                          className={`relative w-32 aspect-[3/4] rounded-lg overflow-hidden transition-all duration-300 hover:scale-105 group ${
                            selectedPhoto === index && !previewUrl
                              ? "ring-2 ring-purple-500 shadow-lg shadow-purple-500/30"
                              : "ring-1 ring-zinc-700/50 hover:ring-purple-500/50"
                          }`}
                        >
                          <div className="relative w-full h-full">
                            <Image
                              src={photo || "/placeholder.svg"}
                              alt={`Model photo ${index + 1}`}
                              fill
                              className="object-cover transition-all duration-300 group-hover:brightness-110"
                            />
                          </div>
                          {selectedPhoto === index && !previewUrl && (
                            <div className="absolute top-2 right-2 bg-purple-500 rounded-full p-1 shadow-md">
                              <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
  
                  {/* Divider */}
                  <div className="flex items-center gap-4">
                    <Separator className="flex-1 bg-zinc-700/50" />
                    <span className="text-xs text-zinc-400 px-2">or</span>
                    <Separator className="flex-1 bg-zinc-700/50" />
                  </div>
  
                  {/* Upload Button */}
                  <Button 
                    onClick={handleUploadButtonClick} 
                    className="w-full py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-xl text-xs font-medium shadow-md shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-[1.02] border-0"
                  >
                    <input type="file" ref={fileInputRef} id="hiddenFileInput" style={{ display: 'none' }} />
                    <Upload className="w-5 h-5 mr-3" />
                    Upload Your Own Photo
                  </Button>
  
                  {/* Preview of uploaded photo */}
                  {previewUrl && (
                    <div className="flex flex-col items-center space-y-3">
                      <div className="relative w-48 h-64 rounded-xl overflow-hidden ring-2 ring-purple-500/70 shadow-lg shadow-purple-500/20">
                        <img src={previewUrl} alt="Your uploaded photo" className="w-full h-full object-cover" />
                        <div className="absolute top-2 right-2 bg-purple-500 rounded-full p-1 shadow-md">
                          <CheckCircle className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <p className="text-xs text-zinc-400">Your uploaded photo</p>
                    </div>
                  )}
  
                  {/* Save Button */}
                  <Button 
                    onClick={handlePhotoSelect} 
                    className={`w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white rounded-xl text-xs font-medium shadow-md shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-[1.02] border-0 ${
                      (selectedPhoto === null && previewUrl === null) ? 'opacity-70 pointer-events-none' : ''
                    }`}
                  >
                    Save Photo
                    <CheckCircle className="w-5 h-5 ml-3" />
                  </Button>
  
                  {/* Privacy Notice */}
                  <div className="bg-zinc-800/50 rounded-lg p-3 text-center text-xs">
                    <p className="text-xs text-zinc-300">
                      <span className="font-semibold text-purple-400">Your privacy matters to us.</span> Vesti will never share or sell your data without your explicit permission.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    )
  )
}