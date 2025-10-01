"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Upload, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { getFirestore, collection, query, where, doc, updateDoc, getDocs } from 'firebase/firestore';
import { useUser } from '../../lib/UserContext';
import { useRouter } from 'next/router';
//import { useSession } from "next-auth/react"; // NextAuth.js hooks
import { app } from '../../lib/firebase';
// Commented out sample images - uncomment if you want to use them
/*
import pic1 from '../../public/pic1.jpeg'
import pic2 from '../../public/pic2.jpeg'
import pic3 from '../../public/pic3.jpeg'
import pic4 from '../../public/pic4.jpeg'
import pic5 from '../../public/pic5.jpeg'
import pic6 from '../../public/pic6.jpeg'
*/
import { getAuth } from "firebase/auth";
import { toast } from "sonner";
import { handleBlobUpload } from '../../lib/helper';

// Commented out sample photos array - uncomment if you want to use them
/*
const photos = [
  pic1,
  pic2,
  pic3,
  pic4,
  pic5,
  pic6,
]
*/

const db = getFirestore(app)
const auth = getAuth(app)

export default function ChoosePhotoPage() {
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const router = useRouter();
  const { login, user } = useUser();
  const authuser = auth.currentUser;
  const fileInputRef = useRef(null);  // Reference to hidden file input
  const [previewUrl, setPreviewUrl] = useState(null);  // State to hold preview URL
  const [isUploading, setIsUploading] = useState(false);

  // useEffect(() => {
  //   if (!fileInputRef.current.files[0]) return;
  //   const objectUrl = URL.createObjectURL(fileInputRef.current.files[0]); // Create preview URL
  //   setPreviewUrl(objectUrl);  // Set preview URL
  // }, [selectedFile]);

  // // Function to generate a small blurred image base64
  // const generateBlur = async (file) => {
  //   return new Promise((resolve) => {
  //     const reader = new FileReader();
  //     reader.readAsDataURL(file);
  //     reader.onloadend = () => {
  //       resolve(reader.result.split(",")[1]); // Returns base64 without prefix
  //     };
  //   });
  // };

  // Trigger file input click
  const handleUploadButtonClick = () => {
    //hiddenInput.click();
    fileInputRef.current?.click();
    // Listen for file selection
    fileInputRef.current?.addEventListener("change", (event) => {
      setIsUploading(true);
      const file = event.target.files[0];
      if (file) {
        handleBlobUpload(file).then((url) => {
          setPreviewUrl(url);
          //handlePhotoSelect();
          setIsUploading(false);
        }).catch((error) => {
          //console.error("Error uploading image:", error);
          toast.error(error.message, {
            duration: 5000,
          })
          setIsUploading(false);
        });
        // Process the file here
      }
    }, { once: true }); // Ensures the event listener runs only once
  };

  const handlePhotoSelect = async () => {
    //setSelectedPhoto(index)

    if (selectedPhoto === null && previewUrl === null) {
      toast.error("Please select a photo.", {
        duration: 3000,
      })
      return;
    }

    if (!user) {
      console.error("User data is not available.");
      return;
    }

    setIsUploading(true);

    try {
      let updatedUserData;
      
      if (previewUrl) {
        updatedUserData = {
          ...user,
          profilePhoto: previewUrl,
        };
      } else {
        // Commented out since we're not using sample photos
        /*
        updatedUserData = {
          ...user,
          profilePhoto: photos[selectedPhoto],
        };
        */
        toast.error("Please upload a photo.", {
          duration: 3000,
        })
        setIsUploading(false);
        return;
      }

      // Update the user object in the context
      login(updatedUserData);

      // Update the user object in Firestore
      // Query to find the user document by email
      const q = query(collection(db, "users"), where("email", "==", authuser.email));
      const querySnapshot = await getDocs(q);
      
      let imagepic;
      if (previewUrl) {
        imagepic = previewUrl;
      } else {
        // Commented out since we're not using sample photos
        /*
        imagepic = photos[selectedPhoto];
        */
        toast.error("Please upload a photo.", {
          duration: 3000,
        })
        setIsUploading(false);
        return;
      }

      if (!querySnapshot.empty) {
        // Document exists, get the document ID
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id);
        await updateDoc(userDocRef, {
          profilePhoto: imagepic,
        });

        toast.success("Profile photo updated successfully! Redirecting...", {
          duration: 2000,
        })
        
        setTimeout(() => {
          router.push("/checklist", undefined, { shallow: true });
        }, 1000);
      } else {
        // Document does not exist
        console.error("No document found for this user email");
        toast.error("User not found. Please try again.", {
          duration: 3000,
        })
      }
    } catch (error) {
      console.error("Error updating user profile photo:", error);
      toast.error("Failed to update profile photo. Please try again.", {
        duration: 3000,
      })
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#12121a] to-[#0c0c14]">
      <div className="w-full max-w-md">
        <div className="flex flex-col h-full p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="w-full">
              <div className="flex items-center justify-between w-full">
                <Link href="/">
                  <button className="text-white/70 hover:text-white p-2 -ml-2 rounded-lg transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                </Link>
                <h2 className="text-2xl font-semibold text-white mb-1.5 flex-1 text-center mr-9">Choose Try-on Photo</h2>
              </div>
            </div>
          </div>

          <div className="flex flex-col flex-1">
            {/* Commented out Photo Grid section since we're not using sample photos */}
            {/*
            <div className="mb-6">
              <h3 className="text-white/70 text-sm mb-3">Choose from samples</h3>
              <div className="grid grid-cols-3 gap-3">
                {photos.map((photo, index) => {
                  return (
                    <button
                      key={index}
                      onClick={() => { setSelectedPhoto(index) }}
                      className={`relative aspect-[3/4] rounded-lg overflow-hidden transition-all hover:scale-[1.02] ${
                        selectedPhoto === index 
                          ? "ring-2 ring-[#9333EA] shadow-[0_0_15px_rgba(147,51,234,0.4)]" 
                          : "hover:ring-1 hover:ring-white/30"
                      }`}
                    >
                      <Image 
                        src={photo || "/placeholder.svg"} 
                        alt={`Model photo ${index + 1}`} 
                        fill 
                        className="object-cover" 
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="relative flex items-center justify-center mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative bg-[#0c0c14] px-3">
                <span className="text-white/40 text-xs">OR</span>
              </div>
            </div>
            */}

            {/* Upload Button */}
            <div className="mb-6">
              <label className="block text-white/70 text-sm mb-3">
                Upload your photo
              </label>
              <button 
                onClick={handleUploadButtonClick}
                disabled={isUploading}
                className="relative overflow-hidden w-full bg-black/20 border-white/20 border-2 border-dashed rounded-lg p-8 text-center hover:bg-black/30 hover:border-[#9333EA]/50 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  id="hiddenFileInput" 
                  style={{ display: 'none' }} 
                  accept="image/*"
                />
                <div className="flex flex-col items-center gap-3">
                  {isUploading ? (
                    <Loader2 className="w-8 h-8 text-[#9333EA] animate-spin" />
                  ) : (
                    <Upload className="w-8 h-8 text-white/70" />
                  )}
                  <div>
                    <p className="text-white font-medium mb-1">
                      {isUploading ? "Uploading..." : "Click to upload photo"}
                    </p>
                    <p className="text-white/60 text-sm">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Preview Image */}
            {previewUrl && (
              <div className="mb-6">
                <label className="block text-white/70 text-sm mb-3">
                  Preview
                </label>
                <div className="flex justify-center">
                  <div className="relative w-48 h-64 rounded-lg overflow-hidden ring-2 ring-[#9333EA] shadow-[0_0_15px_rgba(147,51,234,0.4)]">
                    <img 
                      src={previewUrl} 
                      alt="Selected photo preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Next Button */}
            <button 
              onClick={handlePhotoSelect}
              disabled={isUploading || (!selectedPhoto && !previewUrl)}
              className="relative overflow-hidden bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-semibold py-3 rounded-lg mb-6 transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_15px_rgba(147,51,234,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-20 transition-opacity duration-300"></div>
              <span className="relative z-10 text-sm flex items-center justify-center gap-2">
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating profile...
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </span>
            </button>

            {/* Privacy Notice */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
              <p className="text-white/80 text-sm">
                <span className="font-semibold text-white">Your privacy matters to us.</span>
                <br />
                Vesti will never share or sell your data without your permission.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}