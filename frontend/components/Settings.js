import { ArrowLeft, ChevronRight, Image, Moon, Plus, Settings, Sun, User, X, Upload, CheckCircle, Camera } from "lucide-react";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, query, where, doc, updateDoc, getDocs } from 'firebase/firestore';
import { useRouter } from "next/router";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { handleBlobUpload } from '../lib/helper';
import { useUser } from '../lib/UserContext';
import { app } from '../lib/firebase';

const db = getFirestore(app);
const auth = getAuth(app);

export default function SettingsPage({ user, initialDarkMode, onDarkModeChange }) {
  const [isDarkMode, setIsDarkMode] = useState(initialDarkMode);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePhoto, setShowChangePhoto] = useState(false);
  const router = useRouter();
  const { login } = useUser();
  const authUser = auth.currentUser;
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [tryOnCredits, setTryOnCredits] = useState(null);
  const [accountType, setAccountType] = useState(null);

  // Update local state when prop changes
  useEffect(() => {
    setIsDarkMode(initialDarkMode);
  }, [initialDarkMode]);

  useEffect(() => {
    // If user has a profile photo, show it in the preview
    if (user && user.profilePhoto) {
      fetchUserData(user.email);
      console.log(user);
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
    return userDoc.data().tryOnCredits;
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

  const handlePageChange = (page) => {
    router.push(`/${page}`);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    onDarkModeChange(!isDarkMode);
  };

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
          });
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
      });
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
      newProfilePhoto = user.profilePhoto;
    }
    
    login({
      ...user,
      profilePhoto: newProfilePhoto,
    });

    try {
      const q = query(collection(db, "users"), where("email", "==", authUser.email));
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
        
        setShowChangePhoto(false);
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
  };

  // Format tryOn credits display
  const formatTryOnCredits = () => {
    if (tryOnCredits !== null) {
      return `${tryOnCredits}/100`;
    }
    return user?.tryOnCredits || "100/100";
  };

  // Sample photos array for photo selection
  const photos = [
    "https://res.cloudinary.com/djzvspy6w/image/upload/v1742644667/pic2_b221jh.jpg",
  ];

  if (isUploading) {
    return (
      <div className={`flex flex-col h-full ${isDarkMode ? 'bg-[#0C0A10]' : 'bg-white'}`}>
        <div className="flex flex-col items-center justify-center h-full space-y-4">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className={`text-xs ${isDarkMode ? 'text-purple-300' : 'text-purple-600'} animate-pulse`}>Uploading your photo...</p>
        </div>
      </div>
    );
  }

  if (showChangePhoto) {
    return (
      <div className={`flex flex-col h-full ${isDarkMode ? 'bg-[#0C0A10]' : 'bg-white'}`}>
        <div className="px-3 py-3 flex flex-col h-full overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setShowChangePhoto(false)}
                className={`${isDarkMode ? 'text-white/70 hover:text-white' : 'text-gray-500 hover:text-gray-700'} transition-colors`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold`}>Change Photo</h2>
            </div>
          </div>
          
          <div className={`${isDarkMode ? 'bg-white/5' : 'bg-gray-50'} rounded-lg p-4 mb-3`}>
            <p className={`text-xs ${isDarkMode ? 'text-white/70' : 'text-gray-600'} mb-4`}>
              Select one of our models or upload your own photo
            </p>
            
            {/* Photo Selection Grid */}
            <div className="flex justify-center mb-4">
              <div className="flex gap-3">
                {photos.map((photo, index) => (
                  <button
                    key={index}
                    onClick={() => { setSelectedPhoto(index); setPreviewUrl(null); }}
                    className={`relative w-20 aspect-[3/4] rounded-lg overflow-hidden transition-all duration-300 hover:scale-105 ${
                      selectedPhoto === index && !previewUrl
                        ? `ring-2 ${isDarkMode ? 'ring-purple-500 shadow-purple-500/30' : 'ring-purple-500 shadow-purple-500/20'}`
                        : `ring-1 ${isDarkMode ? 'ring-white/10 hover:ring-purple-500/50' : 'ring-gray-300 hover:ring-purple-500/50'}`
                    }`}
                  >
                    <div className="relative w-full h-full">
                      <img
                        src={photo || "/placeholder.svg"}
                        alt={`Model photo ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {selectedPhoto === index && !previewUrl && (
                      <div className="absolute top-1 right-1 bg-purple-500 rounded-full p-1 shadow-md">
                        <CheckCircle className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-3 mb-4">
              <div className={`h-px flex-1 ${isDarkMode ? 'bg-white/10' : 'bg-gray-200'}`}></div>
              <span className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>or</span>
              <div className={`h-px flex-1 ${isDarkMode ? 'bg-white/10' : 'bg-gray-200'}`}></div>
            </div>
            
            {/* Upload Button */}
            <button 
              onClick={handleUploadButtonClick} 
              className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium ${
                isDarkMode 
                  ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              } transition-colors`}
            >
              <input type="file" ref={fileInputRef} id="hiddenFileInput" style={{ display: 'none' }} />
              <Upload className="w-4 h-4" />
              Upload Your Own Photo
            </button>
            
            {/* Preview of uploaded photo */}
            {previewUrl && (
              <div className="flex flex-col items-center mt-4 space-y-2">
                <div className={`relative w-32 h-40 rounded-lg overflow-hidden ${
                  isDarkMode ? 'ring-2 ring-purple-500/70' : 'ring-2 ring-purple-500/70'
                }`}>
                  <img src={previewUrl} alt="Your uploaded photo" className="w-full h-full object-cover" />
                  <div className="absolute top-1 right-1 bg-purple-500 rounded-full p-1 shadow-md">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                </div>
                <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Your uploaded photo</p>
              </div>
            )}
          </div>
          
          <div className="flex space-x-3 mt-auto">
            <button 
              className={`flex-1 py-2.5 rounded-lg ${
                isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              } text-sm font-medium transition-colors`}
              onClick={() => setShowChangePhoto(false)}
            >
              Cancel
            </button>
            <button 
              onClick={handlePhotoSelect}
              className={`flex-1 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium transition-colors ${
                (selectedPhoto === null && previewUrl === null) ? 'opacity-70 cursor-not-allowed' : ''
              }`}
              disabled={selectedPhoto === null && previewUrl === null}
            >
              Save Photo
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showEditProfile) {
    return <EditProfile onBack={() => setShowEditProfile(false)} isDarkMode={isDarkMode} user={user} />;
  }

  return (
    <div className={`flex flex-col h-full ${isDarkMode ? 'bg-[#0C0A10]' : 'bg-white'}`}>
      <div className="px-3 py-3 flex flex-col h-full overflow-y-auto">
        {/* Header with title and close button */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Settings className="w-4 h-4 text-purple-600" strokeWidth={2} />
            <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold`}>Settings</h2>
          </div>
        </div>
        
        {/* Profile section */}
        <div className={`${isDarkMode ? 'bg-white/5' : 'bg-gray-50'} rounded-lg p-4 mb-3`}>
          <div className="flex items-center gap-3">
            {/* Profile picture with edit button */}
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center p-0.5">
                <div className={`w-full h-full rounded-full ${isDarkMode ? 'bg-gray-900' : 'bg-white'} flex items-center justify-center overflow-hidden`}>
                  {user?.profilePhoto ? (
                    <img 
                      src={user.profilePhoto} 
                      alt="Profile" 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <User className={`w-5 h-5 ${isDarkMode ? 'text-white/80' : 'text-gray-600'}`} />
                  )}
                </div>
              </div>
              {/* <button 
                onClick={() => setShowChangePhoto(true)}
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center"
              >
                <Plus className="w-3 h-3 text-white" />
              </button> */}
            </div>
            
            {/* User info */}
            <div>
              <div className={`${isDarkMode ? 'text-white' : 'text-gray-800'} font-medium`}>
                {user?.name || user?.displayName || "User"}
              </div>
              <div className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs`}>
                {user?.email || "user@example.com"}
              </div>
            </div>
          </div>
          
        </div>
        
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {/* Preferences section */}
          <div>
            <div className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs uppercase tracking-wider font-medium mb-1 px-1`}>
              Preferences
            </div>
            
            <div className={`flex flex-col space-y-1 ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'} rounded-lg p-0.5`}>
              {/* <button 
                className={`flex items-center justify-between py-2 px-3 ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-white'} rounded-md transition-colors`}
                onClick={() => setShowEditProfile(true)}
              >
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center bg-purple-600/10">
                    <User className="w-3 h-3 text-purple-600" />
                  </div>
                  <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'} text-sm ml-2`}>Edit Profile</span>
                </div>
                <ChevronRight className={`w-3 h-3 ${isDarkMode ? 'text-white/40' : 'text-gray-400'}`} />
              </button> */}
              
              <div className={`flex items-center justify-between py-2 px-3 ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-white'} rounded-md transition-colors`}>
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center bg-purple-600/10">
                    <Image className="w-3 h-3 text-purple-600" />
                  </div>
                  <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'} text-sm ml-2`}>Dark Mode</span>
                </div>
                <div className="flex items-center">
                  <button 
                    onClick={toggleTheme}
                    className={`relative w-10 h-5 rounded-full transition-colors duration-200 ease-in-out 
                    ${isDarkMode ? 'bg-purple-600' : 'bg-gray-200'}`}
                  >
                    <span className="sr-only">Toggle theme</span>
                    <span 
                      className={`absolute top-0.5 ${isDarkMode ? 'right-0.5' : 'left-0.5'} 
                      w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out`}
                    />
                    <Sun className={`absolute ${isDarkMode ? 'opacity-0' : 'opacity-100'} top-0.5 left-0.5 w-3.5 h-3.5 text-purple-600 transition-opacity`} />
                    <Moon className={`absolute ${isDarkMode ? 'opacity-100' : 'opacity-0'} top-0.5 right-0.5 w-3.5 h-3.5 text-white transition-opacity`} />
                  </button>
                </div>
              </div>

            </div>
          </div>
          
          
          {/* Info section */}
          <div>
            <div className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs uppercase tracking-wider font-medium mb-1 px-1`}>
              Info
            </div>
            
            <div className={`flex flex-col space-y-1 ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'} rounded-lg p-0.5`}>
              <button className={`flex items-center justify-between py-2 px-3 ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-white'} rounded-md transition-colors`}>
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center bg-purple-600/10">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-purple-600">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'} text-sm ml-2`}>About</span>
                </div>
                <div className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs px-1.5 py-0.5 rounded-full ${isDarkMode ? 'bg-white/10' : 'bg-gray-100'}`}>v 1.2.4</div>
              </button>
              
              <button className={`flex items-center justify-between py-2 px-3 ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-white'} rounded-md transition-colors`}>
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center bg-purple-600/10">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-purple-600">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M15 3h6v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'} text-sm ml-2`}>Get Help</span>
                </div>
                <ChevronRight className={`w-3 h-3 ${isDarkMode ? 'text-white/40' : 'text-gray-400'}`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Sign out button */}
        <button 
          className={`py-2.5 mt-3 rounded-lg ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} text-red-500 text-sm font-medium transition-colors flex items-center justify-center`}
          onClick={handleSignOut}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-red-500 mr-1.5">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M16 17l5-5-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Sign Out
        </button>
      </div>
    </div>
  );

}