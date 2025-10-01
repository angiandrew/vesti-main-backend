"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  UserCircle2,
  Link2,
  ArrowLeft,
  Heart,
  ShirtIcon,
  Loader2,
  Settings,
  History,    
  HelpCircle,
  ChevronDown,
  Plus,
  X,
  Image,
  Gift,
  Shirt,
  Target
} from "lucide-react";
import profileImage from "../public/profile.jpg";
import Favourites from "../components/Favourties";
import { useRouter } from "next/router";
import { useUser } from "../lib/UserContext";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc
} from "firebase/firestore";
import { app } from "../lib/firebase";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import Trypic from "@/components/trypic";
import { sendImageUrlToBackend, getHistoryByEmail, handleBlobUpload } from "../lib/helper";
import ImageWithLoading from "@/components/ImageWithLoading";
import ChoosePhotoPage from "@/components/ChoosePhoto";
import axios from "axios";
import HowItWorks from "@/components/HowItWorks";
import SettingsPage from "@/components/Settings";
import GridView from "@/components/GridView";
import { Upload } from "@/components/Upload";
import Vesti from "@/components/Vesti";
import Recents from "@/components/Recents";
import { toast } from "sonner";
import AnimatedLoading from "@/components/AnimatedLoading";
import logo from "../public/logo.png";

const db = getFirestore(app);
const auth = getAuth(app);

// Custom VestiIcon component
const VestiIcon = () => (
  <img
    src={logo}
    alt="Vesti Logo"
    className="w-4 h-4"
    style={{
      filter: 'brightness(0) invert(1)',
      objectFit: 'contain'
    }}
  />
)

// Custom UploadIcon component
const UploadIcon = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

// Type definition for page items
const sideNavItems = [
  // { id: 'vesti', label: 'Vesti', icon: VestiIcon },
  { id: 'dashboard', label: 'Dashboard', icon: ShirtIcon },
  { id: 'likes', label: 'Likes', icon: Heart },
  { id: 'recent', label: 'Recent', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'upload', label: 'Upload', icon: UploadIcon },
  { id: 'how-it-works', label: 'How It Works', icon: HelpCircle }
];

// Dark mode utility functions
const getInitialDarkMode = () => {
  if (typeof window === 'undefined') return true;
  
  // Check localStorage first
  const saved = localStorage.getItem('darkMode');
  if (saved !== null) {
    return JSON.parse(saved);
  }
  
  // Check system preference
  if (window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  
  // Default to dark mode
  return true;
};

const setDarkModeInDOM = (isDark) => {
  if (typeof window === 'undefined') return;
  
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

export default function Home() {
  const router = useRouter();
  const { login, user, webimage } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [imgUrl, setImgUrl] = useState(null);
  const [token, setToken] = useState(null);
  const [activePage, setActivePage] = useState('upload');
  const [activeCollections, setActiveCollections] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All Items");
  const [productURL, setproductURL] = useState(null);
  const [webImageURL, setwebImageURL] = useState(null);
  const [ip, setIp] = useState("192.168.0.0");
  const [location, setLocation] = useState("USA");
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);
  const [imageHover, setImageHover] = useState(false);
  const [showClosetTooltip, setShowClosetTooltip] = useState(false);
  const [showOriginalTooltip, setShowOriginalTooltip] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showMyClosetPage, setShowMyClosetPage] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [recentProfilePhotos, setRecentProfilePhotos] = useState([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);

  // Initialize dark mode in DOM
  useEffect(() => {
    setDarkModeInDOM(isDarkMode);
  }, [isDarkMode]);

  // Save dark mode preference to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    }
  }, [isDarkMode]);

  // Listen for system theme changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      // Only update if user hasn't manually set a preference
      const saved = localStorage.getItem('darkMode');
      if (saved === null) {
        setIsDarkMode(e.matches);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Dark mode toggle function
  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  // Helper function to check if user has profile photo
  const hasProfilePhoto = user?.profilePhoto && (
    typeof user.profilePhoto === 'string' || 
    (user.profilePhoto.blurDataURL && user.profilePhoto.blurDataURL !== '')
  );

  // Set initial active page based on profile photo
  useEffect(() => {
    if (user ) {
      if (hasProfilePhoto) {
        setActivePage('dashboard');
      } else {
        setActivePage('upload');
      }
    }
  }, []);

  const handlePageChange = (pageId) => {
    // Check if user has a profile photo for restricted pages
    const restrictedPages = ['dashboard', 'likes', 'recent'];

    if (restrictedPages.includes(pageId) && !hasProfilePhoto) {
      // Redirect to upload page if no profile photo
      setActivePage('upload');
      setShowClosetTooltip(false);
      setShowOriginalTooltip(false);
      return;
    }

    setActivePage(pageId);
    setShowClosetTooltip(false);
    setShowOriginalTooltip(false);
  };

  // Map the old sidetab values to new page IDs
  const sideTabToPageMapping = {
    0: 'dashboard',
    1: 'upload',
    3: 'likes',
    4: 'how-it-works',
    5: 'settings',
    6: 'recent'
  };

  // Map the new page IDs to old sidetab values for compatibility
  const pageToSideTabMapping = {
    'dashboard': 0,
    'upload': 1,
    'likes': 3,
    'how-it-works': 4,
    'settings': 5,
    'recent': 6
  };

  // For backward compatibility until all code is migrated
  const currentSideTab = pageToSideTabMapping[activePage] || 0;

  // Helper function to check if a page is accessible
  const isPageAccessible = (pageId) => {
    const restrictedPages = ['dashboard', 'likes', 'recent'];
    return !restrictedPages.includes(pageId) || hasProfilePhoto;
  };

  const categories = [
    { name: "All Items", icon: Gift },
    { name: "Tops", icon: Shirt },
    { name: "Bottoms", icon: null },
    { name: "Full Body", icon: Target },
  ];

  useEffect(() => {
    const fetchUserHistory = async () => {
      if (user?.email) {
        try {
          const history = await getHistoryByEmail(user.email);

          console.log("history", history);

          if (history && history.length > 0) {
            const formattedCollections = history.map(item => ({
              src: item.generatedimgurl,
              alt: item.productName || "Item",
              loaded: true,
              category: item.category || "All Items",
              oldImageURL: item.oldImage,
              productUrl: item.producturl, 
              retailer: item.retailer,
              timestamp: item.timestamp
            }));

            setActiveCollections(formattedCollections);
          }
        } catch (error) {
          console.error("Error fetching user history:", error);
        }
      }
    };

    fetchUserHistory();
  }, [user?.email]);

  // Function to add a new collection item
  const addNewCollection = (newItem) => {
    setActiveCollections(prevState => {
      // Ensure prevState is treated as an array
      const currentState = Array.isArray(prevState) ? prevState : [];
      return [...currentState, newItem];
    });
  };

  const updateCollectionItemfromsrc = (targetSrc, updates) => {
    setActiveCollections(prevState =>
      prevState.map(item =>
        item.src === targetSrc ? { ...item, ...updates } : item
      )
    );
  };

  const updateCollectionItemFromIndex = (targetIndex, updates) => {
    setActiveCollections(prevState => {
      if (!prevState || prevState.length === 0 || targetIndex < 0 || targetIndex >= prevState.length) {
        return prevState;
      }

      const newArray = [...prevState];
      newArray[targetIndex] = { ...newArray[targetIndex], ...updates };
      return newArray;
    });
  };

  useEffect(() => {
    if (activeCollections && activeCollections.length > 0) {
      const message = {
        id: "setActiveCollection",
        content: activeCollections
      };
      window.parent.postMessage(message, "*");
    }
  }, [activeCollections]);

  const [imgLoading, setImgLoading] = useState(false);

  useEffect(() => {
    if (webimage && user) {
      setImgLoading(true);
      setImgUrl(null);

      sendImageUrlToBackend(webimage, user, Date.now(), null, null, null, "All Items")
        .then((url) => {
          setImgUrl(url);
        })
        .finally(() => {
          setImgLoading(false);
        });
    }
  }, [webimage, user]);

  useEffect(() => {
    const handleMessage = async (event) => {
      if (!event.data || !event.data.id) return;

      setproductURL(event?.data?.content?.productData?.productUrl);

      if (event.data.id === "receiveVestiToken") {
        setToken(event.data.content);
      }

      if (event.data.id === "receiveActiveCollection") {
        const collections = Array.isArray(event.data.content) ? event.data.content : [];
        setActiveCollections(collections);
      }

      if (user && hasProfilePhoto && event.data.id === "finishedGeneration" && event.data.content.image && event.data.content.requsting) {
        // Navigate to dashboard for better UX
        setActivePage('dashboard');
        
        const newItem = {
          alt: event.data.content.productName || "New Item",
          loaded: false,
          category: event.data.content.category || "All Items",
          oldImageURL: user?.profilePhoto?.blurDataURL ? 'https://res.cloudinary.com/djzvspy6w/image/upload/v1742644667/pic2_b221jh.jpg' : user.profilePhoto,
          productUrl: event?.data?.content?.productData?.productUrl,
        };

        addNewCollection(newItem);
        setImgLoading(true);
        setImgUrl(null);

        const timestamp = Date.now();

        const pURL = "no-url"
  
        // Send the uploaded image URL to the backend
        const processedImageUrl = await sendImageUrlToBackend(
          event.data.content.image,
          user,
          timestamp,
          ip,
          location,
          pURL,
          event.data.content.category
        );
  
        const newIndex = activeCollections.length;
  
        // Update with the processed image
        setImgUrl(processedImageUrl);
        setImgLoading(false);
        setwebImageURL(newItem.oldImageURL);
  
        // Update the collection item with the processed image
        updateCollectionItemFromIndex(newIndex, {
          loaded: true,
          src: processedImageUrl
        });
  
      } else if (user && !hasProfilePhoto && event.data.id === "finishedGeneration" && event.data.content.image && event.data.content.requsting) {
        // User doesn't have profile photo - redirect to upload page
        setActivePage('upload');
        toast.error('Please upload a profile photo first to use try-on functionality');
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [user, activeCollections.length]);

  useEffect(() => {
    const setttingdata = async (email, isToken) => {
      try {
        const q = query(
          collection(db, "users"),
          where("email", "==", email)
        );
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          login(userData);
          if (isToken) {
            const message = {
              id: "setVestiToken",
              content: {
                token: userData.email
              }
            };
            window.parent.postMessage(message, "*");
          }
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      } catch (error) {
        setIsLoading(false);
      }
    }

    if (token) {
      setttingdata(token, true);
      return;
    }

    if (!user) {
      onAuthStateChanged(auth, async (users) => {
        if (users) {
          try {
            const q = query(
              collection(db, "users"),
              where("email", "==", users.email)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
              const userData = querySnapshot.docs[0].data();
              login(userData);
              const message = {
                id: "setVestiToken",
                content: {
                  token: userData.email
                }
              };
              window.parent.postMessage(message, "*");
              setIsLoading(false);
            } else {
              setIsLoading(false);
            }
          } catch (error) {
            setIsLoading(false);
          }
        } else {
          setIsLoading(false);
          router.push("/login");
        }
      });
    } else {
      setIsLoading(false);
    }

    return;
  }, [auth, db, login, router, token, user]);

  const filteredCollections = useMemo(() => {
    if (!activeCollections || activeCollections.length === 0) return [];
    return selectedCategory === "All Items"
      ? activeCollections
      : activeCollections.filter(item => item.category === selectedCategory);
  }, [activeCollections, selectedCategory]);

  // console.log(filteredCollections);


  useEffect(() => {
    if (filteredCollections.length > 0) {
      setImgUrl(filteredCollections[filteredCollections.length - 1]?.src);
      setwebImageURL(filteredCollections[filteredCollections.length - 1]?.oldImageURL);
      setproductURL(filteredCollections[filteredCollections.length - 1]?.productUrl);
    } else {
      setImgUrl(null);
    }
  }, [filteredCollections]);


  // Then update your handlePhotoUpload function
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };


  const handleTryon = async () => {
    if (!selectedImage) return;
    
    setImgLoading(true);
    setImgUrl(null);
    
    try {
      // Convert the dataURL to a blob
      const fetchResponse = await fetch(selectedImage);
      const blob = await fetchResponse.blob();
  
      // Use the helper function to upload the blob
      const uploadedImageUrl = await handleBlobUpload(blob);
  
      // Create a new placeholder item in the collection
      const newItem = {
        alt: "New Try-on",
        loaded: false,
        category: "All Items",
        oldImageURL: user?.profilePhoto?.blurDataURL 
          ? 'https://res.cloudinary.com/djzvspy6w/image/upload/v1742644667/pic2_b221jh.jpg' 
          : user.profilePhoto,
      };
  
      // Add the placeholder to the collection
      addNewCollection(newItem);
  
      // Get current timestamp for the request
      const timestamp = Date.now();

      const pURL = "no-url"
  
      // Send the uploaded image URL to the backend
      const processedImageUrl = await sendImageUrlToBackend(
        uploadedImageUrl,
        user,
        timestamp,
        ip,
        location,
        pURL,
        "Tops"
      );
  
      const newIndex = activeCollections.length;
  
      // Update with the processed image
      setImgUrl(processedImageUrl);
      setImgLoading(false);
      setwebImageURL(newItem.oldImageURL);
  
      // Update the collection item with the processed image
      updateCollectionItemFromIndex(newIndex, {
        loaded: true,
        src: processedImageUrl
      });
  
    } catch (error) {
      console.error("Error processing try-on:", error);
      setImgLoading(false);
      // Optionally show an error message to the user
    }
  };

  // Load user's recent profile photos
  useEffect(() => {
    if (user?.email) {
      loadRecentProfilePhotos();
    }
  }, [user]);

  const loadRecentProfilePhotos = async () => {
    try {
      setIsLoadingPhotos(true);
      const q = query(collection(db, "users"), where("email", "==", user.email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        const photos = userData.recentProfilePhotos || [];
        setRecentProfilePhotos(photos);
      }
      
    } catch (error) {
      console.error('Error loading recent profile photos:', error);
    } finally {
      setIsLoadingPhotos(false);
    }
  };

  const setAsProfilePhoto = async (photoUrl) => {
    if (!user?.email) {
      toast.error('User not authenticated');
      return;
    }

    // Don't do anything if it's already the current profile photo
    if (user.profilePhoto === photoUrl) {
      toast.info('This is already your current profile photo');
      return;
    }

    try {
      const q = query(collection(db, "users"), where("email", "==", user.email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id);
        
        // Update database
        await updateDoc(userDocRef, {
          profilePhoto: photoUrl
        });
        
        // Update user context
        login({
          ...user,
          profilePhoto: photoUrl
        });
        
        toast.success('Profile photo updated successfully!');
        setShowClosetTooltip(false);
      } else {
        toast.error('User not found in database');
      }
    } catch (error) {
      console.error('Error updating profile photo:', error);
      toast.error('Failed to update profile photo. Please try again.');
    }
  };

  const deleteProfilePhoto = async (photoUrl) => {
    if (!user?.email) {
      toast.error('User not authenticated');
      return;
    }

    // Don't allow deletion if only one photo remains
    if (recentProfilePhotos.length <= 1) {
      toast.error('Cannot delete the last profile photo');
      return;
    }

    try {
      const q = query(collection(db, "users"), where("email", "==", user.email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id);
        const userData = querySnapshot.docs[0].data();
        
        // Remove the photo from recent photos
        const updatedPhotos = recentProfilePhotos.filter(photo => photo !== photoUrl);
        
        // If this was the current profile photo, set the first remaining photo as current
        let newProfilePhoto = userData.profilePhoto;
        if (userData.profilePhoto === photoUrl) {
          newProfilePhoto = updatedPhotos[0] || null;
        }
        
        // Update database
        await updateDoc(userDocRef, {
          profilePhoto: newProfilePhoto,
          recentProfilePhotos: updatedPhotos
        });
        
        // Update local state
        setRecentProfilePhotos(updatedPhotos);
        
        // Update user context if profile photo changed
        if (userData.profilePhoto === photoUrl) {
          login({
            ...user,
            profilePhoto: newProfilePhoto
          });
        }
        
        toast.success('Photo deleted successfully!');
      } else {
        toast.error('User not found in database');
      }
    } catch (error) {
      console.error('Error deleting profile photo:', error);
      toast.error('Failed to delete photo. Please try again.');
    }
  };

  // Render components based on active page
  const renderPageContent = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <div className="flex flex-col h-full">
            {/* Header with My Closet title and buttons */}
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <h2
                  className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold  hover:text-[#9333EA] transition-colors`}

                >
                  My Closet
                </h2>
                {/* Toggle My Closet dropdown: show X when open, ChevronDown when closed */}
                <button
                  onClick={() => setShowClosetTooltip(!showClosetTooltip)}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-60 scale-[1.02] group-hover:opacity-80 transition-opacity"></div>
                  <div className="relative w-7 h-7 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full flex items-center justify-center shadow-md shadow-purple-900/30 group-hover:from-[#9f47f5] group-hover:to-[#e52d83] transition-all duration-300 group-hover:scale-[1.02]">
                    {showClosetTooltip ? (
                      <X className="w-4 h-4 text-white" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-white" />
                    )}
                  </div>
                </button>
                <button
                  onClick={() => handlePageChange('upload')}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-60 group-hover:opacity-80 transition-opacity"></div>
                  <div className="relative w-7 h-7 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full flex items-center justify-center shadow-md shadow-purple-900/30 group-hover:from-[#9f47f5] group-hover:to-[#e52d83] transition-all duration-300">
                    <Plus className="w-4 h-4 text-white stroke-[2.5]" />
                  </div>
                </button>
                {showClosetTooltip && (
                  <div className="absolute left-2 top-10 w-64 bg-[#9333EA] text-white p-2 rounded-lg shadow-lg z-50">
                    <div className="grid grid-cols-2 gap-2">
                      {isLoadingPhotos ? (
                        <div className="flex items-center justify-center py-4">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      ) : recentProfilePhotos.length > 0 ? (
                        recentProfilePhotos.map((photo, index) => (
                          <div
                            key={index}
                            className="relative group cursor-pointer"
                            onClick={() => setAsProfilePhoto(photo)}
                          >
                            <img
                              src={photo}
                              alt={`Profile photo ${index + 1}`}
                              className="w-full h-36 object-cover rounded-md transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-md"></div>
                            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-black/50 to-transparent rounded-b-md flex items-end p-1">
                              <span className="text-white text-[10px] font-medium">
                                {user?.profilePhoto === photo ? "Current" : ""}
                              </span>
                            </div>

                            {/* Current profile indicator */}
                            {user?.profilePhoto === photo && (
                              <div className="absolute top-1 right-1 w-4 h-4 bg-green-500 text-white rounded-full flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-white/70 text-xs mb-2">No profile photos yet</p>
                          <button
                            onClick={() => {
                              setShowClosetTooltip(false);
                              handlePageChange('upload');
                            }}
                            className="bg-white/20 hover:bg-white/30 text-white text-xs py-1 px-2 rounded-lg transition-colors"
                          >
                            Upload Photo
                          </button>
                        </div>
                      )}
                    </div>
                    {/* Help text */}
                    {recentProfilePhotos.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/20">
                        <p className="text-white/60 text-[9px] text-center">
                          {recentProfilePhotos.length === 1 
                            ? "Upload more photos to enable deletion" 
                            : "Click to select •"}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Photo Upload Modal */}
            {showUploadModal && (
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
                onClick={() => setShowUploadModal(false)}
              >
                <div
                  className={`w-72 ${isDarkMode ? 'bg-[#0c0a10] border-white/10' : 'bg-white border-gray-200'} border rounded-xl p-4`}
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-white">Upload Photo</h3>
                  </div>

                  <div
                    className={`relative h-40 rounded-lg border-2 border-dashed ${isDarkMode ? 'border-white/20 hover:border-white/30' : 'border-gray-200 hover:border-gray-300'} transition-colors`}
                  >
                    <input
                      type="file"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      onClick={e => e.stopPropagation()}
                    />

                    {selectedImage ? (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <img
                          src={selectedImage}
                          alt="Preview"
                          className="max-h-full max-w-full object-contain rounded-lg"
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div className={`w-10 h-10 rounded-full ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'} flex items-center justify-center mb-2`}>
                          <UploadIcon className={`w-5 h-5 ${isDarkMode ? 'text-white/70' : 'text-gray-400'}`} />
                        </div>
                        <p className={`text-xs ${isDarkMode ? 'text-white/70' : 'text-gray-500'} text-center`}>
                          Drag and drop your photo here<br />or click to browse
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => setShowUploadModal(false)}
                      className={`flex-1 py-2 rounded-lg ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white/70' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'} text-xs font-medium transition-colors`}
                    >
                      Cancel
                    </button>
                    <button
                      className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white text-xs font-medium flex items-center justify-center gap-1.5"
                      onClick={() => {
                        handleTryon();
                        setShowUploadModal(false);
                      }}

                    >
                      <Plus className="w-3.5 h-3.5" />
                      Try on
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Main image display area */}
            {imgLoading ? (
              <div
                className={`flex-1 mx-2 my-2 rounded-2xl overflow-hidden shadow-xl ${isDarkMode ? 'shadow-black/40' : 'shadow-black/10'} relative group hover:shadow-2xl ${isDarkMode ? 'hover:shadow-black/50' : 'hover:shadow-black/20'} transition-all duration-300`}
              >
                <AnimatedLoading isVisible={imgLoading} isDarkMode={isDarkMode} isInline={true} />
              </div>
            ) : imgUrl ? (
              <div
                className={`flex-1 mx-2 my-2 rounded-2xl overflow-hidden shadow-xl ${isDarkMode ? 'shadow-black/40' : 'shadow-black/10'} relative group hover:shadow-2xl ${isDarkMode ? 'hover:shadow-black/50' : 'hover:shadow-black/20'} transition-all duration-300`}
                onMouseEnter={() => setImageHover(true)}
                onMouseLeave={() => setImageHover(false)}
              >
                <div className="h-full w-full flex flex-col relative">
                  <div className={`absolute inset-0 rounded-2xl border ${isDarkMode ? 'border-white/5' : 'border-gray-200'} pointer-events-none z-10`}></div>
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-10"></div>
                  <div className={`flex-1 overflow-hidden ${isDarkMode ? ' bg-gradient-to-br from-[#191524] to-[#0d0a12]' : 'bg-gradient-to-br from-white to-gray-50'} relative`}>
                    <Trypic
                      image={imgUrl}
                      user={user}
                      productURL={productURL}
                      oldImageURL={webImageURL}
                      category={filteredCollections.find(item => item.src === imgUrl)?.category || "All Items"}
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${isDarkMode ? 'from-[#0d0a12]/60 via-[#0d0a12]/15' : 'from-black/50 via-black/10'} to-transparent pointer-events-none`}></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 px-4 py-8">
                <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 p-8 rounded-2xl w-24 h-24 flex items-center justify-center mb-8 shadow-lg shadow-purple-500/10">
                  <ShirtIcon className="w-12 h-12 text-gradient-to-r from-violet-400 to-pink-400" />
                </div>
                <h2 className="text-2xl font-bold mb-3">
                  <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {selectedCategory === "All Items"
                      ? "Your Collection Is Empty"
                      : `No ${selectedCategory} Items Found`}
                  </span>
                </h2>
                <p className="text-zinc-400 max-w-md mb-8 text-lg">
                  {selectedCategory === "All Items"
                    ? "Start building your style collection by using the Vesti button on your favorite online stores to try on items virtually."
                    : `Try adding some ${selectedCategory} to your collection or select a different category.`}
                </p>
                <button 
                  className="bg-gradient-to-r from-violet-500 to-pink-500 text-white px-8 py-4 rounded-xl flex items-center space-x-3 hover:from-violet-600 hover:to-pink-600 transition-all duration-300 shadow-lg shadow-purple-500/20 transform hover:scale-105"
                  onClick={() => {
                    if (!hasProfilePhoto) {
                      setActivePage('upload');
                    } else {
                      // Handle try on functionality
                      setShowUploadModal(true);
                    }
                  }}
                >
                  <span className="font-semibold">Try On Now</span>
                </button>
              </div>
            )}

            {/* Bottom tab filters */}
            <div className="px-1.5 py-2.5 border-t border-white/5">
              <div className="flex p-0.5 bg-white/5 backdrop-blur-sm rounded-full">
                <button
                  onClick={() => setSelectedCategory('All Items')}
                  className={`flex-1 px-1.5 py-1 text-[10px] font-medium rounded-full flex items-center justify-center gap-1 relative group ${selectedCategory === 'All Items'
                    ? 'text-white'
                    : isDarkMode ? 'text-white/70 hover:text-white/90' : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  {selectedCategory === 'All Items' && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-50 scale-[1.02]"></div>
                  )}
                  <span className="relative">All Items</span>
                </button>

                {categories.slice(1).map((category) => (
                  <button
                    key={category.name}
                    onClick={() => setSelectedCategory(category.name)}
                    className={`flex-1 px-1.5 py-1 text-[10px] font-medium rounded-full flex items-center justify-center gap-1 relative group ${selectedCategory === category.name
                      ? 'text-white'
                      : isDarkMode ? 'text-white/70 hover:text-white/90' : 'text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    {selectedCategory === category.name && (
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-50 scale-[1.02]"></div>
                    )}
                    {category.icon && <category.icon className="w-3 h-3" />}
                    <span className="relative">{category.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="h-24 overflow-y-auto">
              <GridView
                items={filteredCollections.slice().reverse()}
                isDarkMode={isDarkMode}
                onItemClick={(item) => {
                  if (!hasProfilePhoto) {
                    setActivePage('upload');
                    return;
                  }
                  setImgUrl(item.src);
                  setwebImageURL(item.oldImageURL);
                  setproductURL(item.productUrl);
                  setActivePage('dashboard');
                }}
                itemHeight="h-16" // This ensures all items have height of 16 (h-16)
                columns={{
                  default: 4
                }}
              />
            </div>
          </div>
        );

      case 'upload':
        return <Upload
          onCancel={() => handlePageChange('dashboard')}
          isDarkMode={isDarkMode}
          user={user}
        />;

      case 'likes':
        return <Favourites user={user} isDarkMode={isDarkMode} />;

      case 'how-it-works':
        return <HowItWorks isDarkMode={isDarkMode} />;

      case 'settings':
        return <SettingsPage 
          user={user} 
          initialDarkMode={isDarkMode} 
          onDarkModeChange={toggleDarkMode}
        />;


      case 'recent':
        return <Recents isDarkMode={isDarkMode} activeCollections={activeCollections} setImgUrl={setImgUrl} setwebImageURL={setwebImageURL} setproductURL={setproductURL} setActivePage={setActivePage} />;


      case 'vesti':
        return <Vesti isDarkMode={isDarkMode} />;


      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen bg-zinc-900 text-white items-center justify-center">
        <div className="w-16 h-16 mb-4">
          <Loader2 className="w-full h-full text-purple-500 animate-spin" />
        </div>
        <p className="text-zinc-400">Loading Vesti...</p>
      </div>
    );
  }

  return (
    <div className={`flex h-screen ${isDarkMode ? 'bg-[#0c0a10] text-white' : 'bg-white text-gray-900'}`}>
      {/* Side Navigation */}
      <div className={`w-16 h-full py-4 flex flex-col items-center border-r ${isDarkMode ? 'border-white/5 bg-[#0c0a10]/80' : 'border-gray-100 bg-white'}`}>
        {/* Top Profile Section */}
        <div className="mb-6">
          <button
            key="vesti"
            className="w-12 h-12 mb-2 flex items-center justify-center relative group"
            title="Vesti Home"
            aria-label="Vesti Home"
            onClick={() => handlePageChange('vesti')}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-50 scale-[1.05]"></div>
            <div className="w-12 h-12 bg-gradient-to-tr from-[#9333EA] to-[#DB2777] rounded-full flex items-center justify-center shadow-md shadow-purple-900/30 relative">
              <img
                src="/logo.png"
                alt="Vesti Logo"
                // className="w-8 h-8"
                style={{
                  filter: 'brightness(0) invert(1)',
                  objectFit: 'contain'
                }}
              />
            </div>
          </button>
        </div>

        {/* Nav Items */}
        <div className="flex-1 flex flex-col items-center space-y-4">
          {sideNavItems.map((item) => {
            const isDisabled = !isPageAccessible(item.id);
            const isActive = activePage === item.id;
            
            return (
              <button
                key={item.id}
                className={`relative group w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  isDisabled 
                    ? 'text-white/20 cursor-not-allowed opacity-50'
                    : isActive
                      ? 'text-white'
                      : isDarkMode
                        ? 'text-white/50 hover:text-white hover:bg-white/5'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                }`}
                onClick={() => !isDisabled && handlePageChange(item.id)}
                disabled={isDisabled}
                title={isDisabled ? 'Upload a profile photo first' : item.label}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#9333EA] to-[#DB2777] rounded-xl blur-sm opacity-60 scale-[1.02]"></div>
                )}
                <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-tr from-[#9333EA] to-[#DB2777] shadow-md shadow-purple-900/30'
                    : 'group-hover:bg-gradient-to-tr group-hover:from-[#9333EA]/10 group-hover:to-[#DB2777]/10'
                }`}>
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : ''}`} />
                </div>
                {isDisabled && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative overflow-hidden">
        {renderPageContent()}
      </div>
    </div>
  );
}
