import React, { useState, useRef, useEffect } from 'react'
import { Upload as UploadIcon, Camera, ArrowRight, ImagePlus, Trash2 } from 'lucide-react'
import { getFirestore, collection, query, where, doc, updateDoc, getDocs } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { toast } from 'sonner'
import { handleBlobUpload } from '../lib/helper'
import { useUser } from '../lib/UserContext'
import { app } from '../lib/firebase'
import Checklist from './Checklist'

const db = getFirestore(app)
const auth = getAuth(app)

export const Upload = ({ onCancel, isDarkMode }) => {
  const { user, login } = useUser()
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [croppedPhoto, setCroppedPhoto] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [showCropper, setShowCropper] = useState(false)
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 })
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const [startDragPosition, setStartDragPosition] = useState({ x: 0, y: 0 })
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [zoomLevel, setZoomLevel] = useState(1)
  const [isUploading, setIsUploading] = useState(false)
  const [recentProfilePhotos, setRecentProfilePhotos] = useState([])
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(true)
  const [showChecklist, setShowChecklist] = useState(false)
  const fileInputRef = useRef(null)
  const imageRef = useRef(null)
  const cropFrameRef = useRef(null)
  const cropperContainerRef = useRef(null)

  console.log(user)

  // Load user's recent profile photos on component mount
  useEffect(() => {
    if (user?.email) {
      loadRecentProfilePhotos()
    } else {
      setIsLoadingPhotos(false)
    }
  }, [user])

  const loadRecentProfilePhotos = async () => {
    try {
      setIsLoadingPhotos(true)
      const q = query(collection(db, "users"), where("email", "==", user.email))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data()
        const photos = userData.recentProfilePhotos || []
        setRecentProfilePhotos(photos)
      }

    } catch (error) {
      console.error('Error loading recent profile photos:', error)
    } finally {
      setIsLoadingPhotos(false)
    }
  }

  const handleNextClick = async () => {
    if (croppedPhoto) {
      await uploadProfilePhoto(croppedPhoto)
    }
  }

  const uploadProfilePhoto = async (photoDataUrl) => {
    if (!user?.email) {
      toast.error('User not authenticated')
      return
    }

    setIsUploading(true)
    try {
      // Convert data URL to blob
      const response = await fetch(photoDataUrl)
      const blob = await response.blob()

      // Upload to cloud storage
      const photoUrl = await handleBlobUpload(blob)

      // Update user data in database
      const q = query(collection(db, "users"), where("email", "==", user.email))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id)
        const userData = querySnapshot.docs[0].data()

        // Get current recent photos
        const currentPhotos = userData.recentProfilePhotos || []

        // Add new photo to the beginning and keep only latest 4
        const updatedPhotos = [photoUrl, ...currentPhotos].slice(0, 4)

        // Update database
        await updateDoc(userDocRef, {
          profilePhoto: photoUrl,
          recentProfilePhotos: updatedPhotos
        })

        // Update local state
        setRecentProfilePhotos(updatedPhotos)

        // Update user context
        login({
          ...user,
          profilePhoto: photoUrl
        })

        toast.success('Profile photo updated successfully!')

        // Reset states
        setSelectedPhoto(null)
        setCroppedPhoto(null)
        setShowCropper(false)
      } else {
        toast.error('User not found in database')
      }
    } catch (error) {
      console.error('Error uploading profile photo:', error)
      toast.error('Failed to upload profile photo. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const deleteProfilePhoto = async (photoUrl) => {
    if (!user?.email) {
      toast.error('User not authenticated')
      return
    }

    // Don't allow deletion if only one photo remains
    if (recentProfilePhotos.length <= 1) {
      toast.error('Cannot delete the last profile photo')
      return
    }

    try {
      const q = query(collection(db, "users"), where("email", "==", user.email))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id)
        const userData = querySnapshot.docs[0].data()

        // Remove the photo from recent photos
        const updatedPhotos = recentProfilePhotos.filter(photo => photo !== photoUrl)

        // If this was the current profile photo, set the first remaining photo as current
        let newProfilePhoto = userData.profilePhoto
        if (userData.profilePhoto === photoUrl) {
          newProfilePhoto = updatedPhotos[0] || null
        }

        // Update database
        await updateDoc(userDocRef, {
          profilePhoto: newProfilePhoto,
          recentProfilePhotos: updatedPhotos
        })

        // Update local state
        setRecentProfilePhotos(updatedPhotos)

        // Update user context if profile photo changed
        if (userData.profilePhoto === photoUrl) {
          login({
            ...user,
            profilePhoto: newProfilePhoto
          })
        }

        toast.success('Photo deleted successfully!')
      } else {
        toast.error('User not found in database')
      }
    } catch (error) {
      console.error('Error deleting profile photo:', error)
      toast.error('Failed to delete photo. Please try again.')
    }
  }

  const setAsProfilePhoto = async (photoUrl) => {
    if (!user?.email) {
      toast.error('User not authenticated')
      return
    }

    // Don't do anything if it's already the current profile photo
    if (user.profilePhoto === photoUrl) {
      toast.info('This is already your current profile photo')
      return
    }

    try {
      const q = query(collection(db, "users"), where("email", "==", user.email))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id)

        // Update database
        await updateDoc(userDocRef, {
          profilePhoto: photoUrl
        })

        // Update user context
        login({
          ...user,
          profilePhoto: photoUrl
        })

        toast.success('Profile photo updated successfully!')
      } else {
        toast.error('User not found in database')
      }
    } catch (error) {
      console.error('Error updating profile photo:', error)
      toast.error('Failed to update profile photo. Please try again.')
    }
  }

  const handleFileChange = async (e) => {
    if (isUploading) return; // Prevent new uploads while uploading
    const file = e.target.files && e.target.files[0];
    if (file) {
      try {
        if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
          setShowCropper(true);
          setSelectedPhoto(null);
          setCroppedPhoto(null);
          setImagePosition({ x: 0, y: 0 });
          setZoomLevel(1);
          setShowChecklist(false);
          setIsUploading(true);
          const formData = new FormData();
          formData.append('image', file);
          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });
          if (!uploadResponse.ok) {
            setIsUploading(false);
            toast.error('Failed to upload HEIC image');
            setShowCropper(false);
            return;
          }
          const data = await uploadResponse.json();
          setIsUploading(false);
          if (data.url) {
            setSelectedPhoto(data.url);
          }
        } else {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setSelectedPhoto(event.target.result);
              setCroppedPhoto(null);
              setShowCropper(true);
              setImagePosition({ x: 0, y: 0 });
              setZoomLevel(1);
              setShowChecklist(false);
            }
          };
          reader.readAsDataURL(file);
        }
      } catch (error) {
        setIsUploading(false);
        console.error('Failed to process file:', error);
        toast.error('Failed to process image file');
        setShowCropper(false);
      }
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = async (e) => {
    if (isUploading) return; // Prevent new uploads while uploading
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      try {
        if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
          setShowCropper(true);
          setSelectedPhoto(null);
          setCroppedPhoto(null);
          setImagePosition({ x: 0, y: 0 });
          setZoomLevel(1);
          setIsUploading(true);
          const formData = new FormData();
          formData.append('image', file);
          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });
          if (!uploadResponse.ok) {
            setIsUploading(false);
            toast.error('Failed to upload HEIC image');
            setShowCropper(false);
            return;
          }
          const data = await uploadResponse.json();
          setIsUploading(false);
          if (data.url) {
            setSelectedPhoto(data.url);
          }
        } else if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setSelectedPhoto(event.target.result);
              setCroppedPhoto(null);
              setShowCropper(true);
              setImagePosition({ x: 0, y: 0 });
              setZoomLevel(1);
            }
          };
          reader.readAsDataURL(file);
        }
      } catch (error) {
        setIsUploading(false);
        console.error('Failed to process file:', error);
        toast.error('Failed to process image file');
        setShowCropper(false);
      }
    }
  }

  // Function to restrict image position within valid bounds
  const getBoundedPosition = (position) => {
    if (!cropFrameRef.current || !imageRef.current || !cropperContainerRef.current) {
      return position;
    }

    const cropFrame = cropFrameRef.current.getBoundingClientRect();
    const container = cropperContainerRef.current.getBoundingClientRect();
    const img = imageRef.current;

    // Calculate the visible image dimensions after zoom
    const scaledImgWidth = img.offsetWidth * zoomLevel;
    const scaledImgHeight = img.offsetHeight * zoomLevel;

    // Calculate crop frame position relative to container
    const cropFrameLeft = cropFrame.left - container.left;
    const cropFrameTop = cropFrame.top - container.top;
    const cropFrameRight = cropFrameLeft + cropFrame.width;
    const cropFrameBottom = cropFrameTop + cropFrame.height;

    // Ensure the image covers the entire crop frame
    // This means: the image shouldn't be able to move if its edge would enter the crop frame
    let newX = position.x;
    let newY = position.y;

    // Right edge of image must be to the right of crop frame right edge
    const minX = cropFrameRight - scaledImgWidth;
    // Left edge of image must be to the left of crop frame left edge
    const maxX = cropFrameLeft;

    // Bottom edge of image must be below crop frame bottom edge
    const minY = cropFrameBottom - scaledImgHeight;
    // Top edge of image must be above crop frame top edge
    const maxY = cropFrameTop;

    // If the image is smaller than the crop frame after zoom, center it
    if (scaledImgWidth < cropFrame.width) {
      newX = cropFrameLeft + (cropFrame.width - scaledImgWidth) / 2;
    } else {
      newX = Math.min(maxX, Math.max(minX, newX));
    }

    if (scaledImgHeight < cropFrame.height) {
      newY = cropFrameTop + (cropFrame.height - scaledImgHeight) / 2;
    } else {
      newY = Math.min(maxY, Math.max(minY, newY));
    }

    return { x: newX, y: newY };
  };

  // Handle mouse down to start image dragging
  const handleImageMouseDown = (e) => {
    e.preventDefault();
    if (imageRef.current) {
      setIsDraggingImage(true);
      setStartDragPosition({
        x: e.clientX - imagePosition.x,
        y: e.clientY - imagePosition.y
      });
    }
  };

  // Handle mouse move to drag image
  const handleImageMouseMove = (e) => {
    e.preventDefault();
    if (isDraggingImage && cropperContainerRef.current && imageRef.current) {
      // Calculate new position
      let newX = e.clientX - startDragPosition.x;
      let newY = e.clientY - startDragPosition.y;

      // Apply boundary restrictions
      const boundedPosition = getBoundedPosition({ x: newX, y: newY });
      setImagePosition(boundedPosition);
    }
  };

  // Handle mouse up to end dragging
  const handleImageMouseUp = () => {
    setIsDraggingImage(false);
  };

  // Improved zoom handler with proper cursor position tracking and boundary enforcement
  const handleZoom = (e) => {
    e.preventDefault();
    if (showCropper && cropperContainerRef.current && imageRef.current) {
      // Get the mouse position relative to the container
      const rect = cropperContainerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Calculate the position of the mouse relative to the image
      const relativeX = (mouseX - imagePosition.x) / zoomLevel;
      const relativeY = (mouseY - imagePosition.y) / zoomLevel;

      // Calculate zoom delta - slower zoom for better control
      const zoomDelta = e.deltaY > 0 ? -0.05 : 0.05;

      // Enforce minimum zoom that ensures the crop frame is covered
      const minZoom = getMinimumRequiredZoom();
      const newZoom = Math.max(minZoom, Math.min(3, zoomLevel + zoomDelta));

      // If zoom didn't change, no need to update position
      if (newZoom === zoomLevel) return;

      // Calculate new position to zoom into/out of the point under cursor
      const newX = mouseX - relativeX * newZoom;
      const newY = mouseY - relativeY * newZoom;

      setZoomLevel(newZoom);

      // Apply boundary restrictions to the new position
      const boundedPosition = getBoundedPosition({ x: newX, y: newY });
      setImagePosition(boundedPosition);
    }
  };

  // Calculate minimum zoom required to cover the crop frame
  const getMinimumRequiredZoom = () => {
    if (!cropFrameRef.current || !imageRef.current) return 0.5;

    const cropFrame = cropFrameRef.current.getBoundingClientRect();
    const img = imageRef.current;

    // Calculate the zoom level needed for both width and height to cover the crop frame
    const widthRatio = cropFrame.width / img.offsetWidth;
    const heightRatio = cropFrame.height / img.offsetHeight;

    // Use the larger ratio to ensure the crop frame is completely covered
    return Math.max(widthRatio, heightRatio);
  };

  // Handle zoom slider change with improved positioning and boundary enforcement
  const handleZoomSliderChange = (e) => {
    const minZoom = getMinimumRequiredZoom();
    const newZoom = Math.max(minZoom, parseFloat(e.target.value));

    if (cropperContainerRef.current && imageRef.current) {
      // Get the center of the crop frame
      const cropFrame = cropFrameRef.current.getBoundingClientRect();
      const cropFrameCenterX = (cropFrame.left + cropFrame.right) / 2;
      const cropFrameCenterY = (cropFrame.top + cropFrame.bottom) / 2;

      // Get container position
      const containerRect = cropperContainerRef.current.getBoundingClientRect();

      // Calculate the mouse position relative to the container
      const mouseX = cropFrameCenterX - containerRect.left;
      const mouseY = cropFrameCenterY - containerRect.top;

      // Calculate the position of the center point relative to the image
      const relativeX = (mouseX - imagePosition.x) / zoomLevel;
      const relativeY = (mouseY - imagePosition.y) / zoomLevel;

      // Calculate new position to keep the center point fixed
      const newX = mouseX - relativeX * newZoom;
      const newY = mouseY - relativeY * newZoom;

      setZoomLevel(newZoom);

      // Apply boundary restrictions
      const boundedPosition = getBoundedPosition({ x: newX, y: newY });
      setImagePosition(boundedPosition);
    }
  };

  const handleCropComplete = () => {
    if (cropFrameRef.current && imageRef.current && selectedPhoto) {
      try {
        const canvas = document.createElement('canvas');
        const cropFrameRect = cropFrameRef.current.getBoundingClientRect();
        const containerRect = cropperContainerRef.current.getBoundingClientRect();

        // Set high-resolution canvas dimensions with 3:4 aspect ratio
        // Use a much higher resolution for better quality
        const targetWidth = 900; // High resolution width
        const targetHeight = 1200; // 3:4 aspect ratio (900 * 4/3 = 1200)

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');

        if (ctx) {
          // Get the natural dimensions of the image
          const img = imageRef.current;

          // Calculate the position of the crop frame relative to the container
          const cropFrameX = cropFrameRect.left - containerRect.left;
          const cropFrameY = cropFrameRect.top - containerRect.top;

          // Calculate scale factors between displayed size and natural size
          const scaleX = img.naturalWidth / (img.offsetWidth * zoomLevel);
          const scaleY = img.naturalHeight / (img.offsetHeight * zoomLevel);

          // Calculate the portion of the original image to use
          const sourceX = (cropFrameX - imagePosition.x) * scaleX;
          const sourceY = (cropFrameY - imagePosition.y) * scaleY;
          const sourceWidth = cropFrameRect.width * scaleX;
          const sourceHeight = cropFrameRect.height * scaleY;

          // Draw the selected portion of the image onto the high-resolution canvas
          ctx.drawImage(
            img,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            canvas.width,
            canvas.height
          );

          // Convert canvas to data URL with high quality
          const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.95);
          setCroppedPhoto(croppedDataUrl);
          setShowCropper(false);
        }
      } catch (error) {
        console.error("Error during crop:", error);
        // Fallback option - just use the original photo
        setCroppedPhoto(selectedPhoto);
        setShowCropper(false);
      }
    }
  };

  // Function to position and fit image initially
  const centerImage = () => {
    if (cropperContainerRef.current && imageRef.current && cropFrameRef.current && selectedPhoto) {
      const img = imageRef.current;
      const container = cropperContainerRef.current.getBoundingClientRect();
      const cropFrame = cropFrameRef.current.getBoundingClientRect();

      // Wait for image to load to get dimensions
      if (img.complete) {
        // Calculate initial zoom based on both width and height
        const imageRatio = img.naturalWidth / img.naturalHeight;
        const frameRatio = cropFrame.width / cropFrame.height;

        let initialZoom;

        // FIXED: Always ensure image fills the crop frame in both dimensions
        // If image is wider than tall (compared to frame), fit to height
        // If image is taller than wide (compared to frame), fit to width
        if (imageRatio > frameRatio) {
          // Image is wider than frame ratio, fit to frame height
          initialZoom = cropFrame.height / img.offsetHeight;
        } else {
          // Image is taller than frame ratio, fit to frame width
          initialZoom = cropFrame.width / img.offsetWidth;
        }

        // Ensure we're not below the minimum required zoom
        const minZoom = getMinimumRequiredZoom();
        initialZoom = Math.max(initialZoom, minZoom);

        // Add a small buffer to ensure the image fully covers the frame
        initialZoom *= 1.1;

        setZoomLevel(initialZoom);

        // Calculate position to center the image in the crop frame
        // For the container-relative coordinates
        const frameXCenter = cropFrame.left - container.left + cropFrame.width / 2;
        const frameYCenter = cropFrame.top - container.top + cropFrame.height / 2;

        // Calculate the position needed to center the image on the crop frame
        const xPos = frameXCenter - (img.offsetWidth * initialZoom) / 2;
        const yPos = frameYCenter - (img.offsetHeight * initialZoom) / 2;

        // Apply boundary restrictions to ensure image covers the crop frame
        const boundedPosition = getBoundedPosition({ x: xPos, y: yPos });
        setImagePosition(boundedPosition);
      } else {
        img.onload = () => {
          // Same calculation as above, but after image load
          const imageRatio = img.naturalWidth / img.naturalHeight;
          const frameRatio = cropFrame.width / cropFrame.height;

          let initialZoom;

          if (imageRatio > frameRatio) {
            initialZoom = cropFrame.height / img.offsetHeight;
          } else {
            initialZoom = cropFrame.width / img.offsetWidth;
          }

          // Ensure we're not below the minimum required zoom
          const minZoom = getMinimumRequiredZoom();
          initialZoom = Math.max(initialZoom, minZoom);

          // Add a small buffer to ensure the image fully covers the frame
          initialZoom *= 1.1;

          setZoomLevel(initialZoom);

          // Calculate position to center the image in the crop frame
          const frameXCenter = cropFrame.left - container.left + cropFrame.width / 2;
          const frameYCenter = cropFrame.top - container.top + cropFrame.height / 2;

          const xPos = frameXCenter - (img.offsetWidth * initialZoom) / 2;
          const yPos = frameYCenter - (img.offsetHeight * initialZoom) / 2;

          // Apply boundary restrictions
          const boundedPosition = getBoundedPosition({ x: xPos, y: yPos });
          setImagePosition(boundedPosition);
        };
      }
    }
  };

  // Center image when cropper is shown
  useEffect(() => {
    if (showCropper && selectedPhoto) {
      // Apply a short timeout to ensure the DOM has updated
      const timer = setTimeout(() => {
        centerImage();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [showCropper, selectedPhoto, imageSize]);

  const handleChecklistContinue = () => {
    // Directly trigger file input without hiding checklist
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Hidden file input for upload functionality - always accessible */}
      <input
        ref={fileInputRef}
        type="file"
        className="sr-only"
        accept="image/*,.heic"
        onChange={handleFileChange}
        aria-label="Upload photo"
        title="Upload photo"
        disabled={isUploading}
      />

      {/* Show Checklist if needed */}
      {showChecklist && (
        <Checklist onContinue={handleChecklistContinue} />
      )}

      {/* Main Layout - only show when checklist is not shown */}
      {!showChecklist && (
        <>
          <div className="flex-1 flex overflow-hidden">
            {/* Main Content */}
            <div className="flex-1 py-2 pl-1 pr-1.5 flex flex-col">
              {/* Header with close button */}
              <div className="px-3 py-2.5">
                <div className="w-full flex items-center justify-between mb-0.5">
                  <h2 className="text-[#9333EA] text-lg font-semibold">Upload Photo</h2>
                </div>
                <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs`}>For the best results, use a full-body photo</p>
              </div>

              {/* Main content area */}
              {/* Image Cropper */}
              {showCropper && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                  <div className="bg-white rounded-xl p-4 max-w-md w-full">
                    <h3 className="text-gray-800 font-medium mb-3 text-center">Position Your Photo</h3>
                    <p className="text-gray-500 text-xs text-center mb-4">Drag to adjust. Use slider or mouse wheel to zoom. Area inside box will be used.</p>
                    {isUploading || !selectedPhoto ? (
                      <div className="flex flex-col items-center justify-center h-80">
                        <div className="w-10 h-10 border-4 border-[#9333EA] border-t-transparent rounded-full animate-spin mb-4"></div>
                        <span className="text-gray-500 text-sm">Processing image...</span>
                      </div>
                    ) : (
                      <>
                        <div
                          ref={cropperContainerRef}
                          className="relative w-full aspect-square overflow-hidden mb-4 rounded-lg"
                          onMouseDown={handleImageMouseDown}
                          onMouseMove={handleImageMouseMove}
                          onMouseUp={handleImageMouseUp}
                          onMouseLeave={handleImageMouseUp}
                          onWheel={handleZoom}
                          style={{
                            touchAction: 'none',
                            backgroundColor: '#000',
                          }}
                        >
                          {/* Blurred background using the same image */}
                          <div
                            className="absolute inset-0 backdrop-blur-md bg-black/70"
                            style={{
                              backgroundImage: `url(${selectedPhoto})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              filter: 'blur(8px) brightness(0.3)',
                            }}
                          />

                          {/* The full image that can be moved and zoomed */}
                          <img
                            ref={imageRef}
                            src={selectedPhoto}
                            alt="Adjust this"
                            className="absolute cursor-move"
                            style={{
                              transform: `translate(${imagePosition.x}px, ${imagePosition.y}px) scale(${zoomLevel})`,
                              transformOrigin: 'top left',
                              maxWidth: 'none',
                              maxHeight: 'none'
                            }}
                            draggable="false"
                            crossOrigin="anonymous"
                          />

                          {/* Transparent mask with cutout for the crop area */}
                          <div className="absolute inset-0 ">
                            {/* This will create the transparent crop area */}
                            <div
                              ref={cropFrameRef}
                              className="absolute border-2 border-white left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-full aspect-[3/4]"
                              style={{
                                backgroundColor: 'transparent',
                                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)'
                              }}
                            >
                              {/* Grid overlay for 3:4 guidance */}
                              <div className="absolute inset-0 pointer-events-none grid grid-cols-3 opacity-30">
                                <div className="border-r border-white"></div>
                                <div className="border-r border-white"></div>
                                <div></div>
                              </div>
                              <div className="absolute inset-0 pointer-events-none grid grid-rows-4 opacity-30">
                                <div className="border-b border-white"></div>
                                <div className="border-b border-white"></div>
                                <div className="border-b border-white"></div>
                                <div></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Zoom slider */}
                        <div className="flex items-center mb-4 px-2">
                          <span className="text-gray-500 text-xs mr-2">-</span>
                          <input
                            type="range"
                            min={getMinimumRequiredZoom()}
                            max="3"
                            step="0.01"
                            value={zoomLevel}
                            onChange={handleZoomSliderChange}
                            className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                          <span className="text-gray-500 text-xs ml-2">+</span>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => {
                              setShowCropper(false)
                              setSelectedPhoto(null)
                            }}
                            className="flex-1 bg-gray-100 text-gray-800 py-2.5 rounded-lg font-medium text-sm"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleCropComplete}
                            className="flex-1 bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-medium py-2.5 rounded-lg text-sm"
                          >
                            OK
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Selected/Cropped Photo Display */}
              {(croppedPhoto || selectedPhoto) && !showCropper && (
                <div className="flex-1 relative rounded-xl overflow-hidden mb-3">
                  <img
                    src={croppedPhoto || selectedPhoto}
                    alt="Selected photo"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent py-3 px-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white text-xs font-medium">Photo ready for processing</span>
                      <button
                        onClick={() => {
                          setSelectedPhoto(null)
                          setCroppedPhoto(null)
                        }}
                        className="bg-white/20 hover:bg-white/30 text-white text-xs py-1 px-2.5 rounded-lg transition-colors"
                        title="Choose another photo"
                        aria-label="Choose another photo"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Profile Photos Section */}
              {!selectedPhoto && !croppedPhoto && recentProfilePhotos.length > 0 && (
                <div className="px-3 py-4">
                  <h3 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm font-semibold mb-3`}>Your Profile Photos</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {recentProfilePhotos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <button
                          onClick={() => setAsProfilePhoto(photo)}
                          className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 hover:scale-105 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-[#9333EA] focus:ring-opacity-50"
                          title={user?.profilePhoto === photo ? "Current profile photo" : "Click to set as profile photo"}
                        >
                          <img
                            src={photo}
                            alt={`Profile photo ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        {/* Delete button - only show if more than 1 photo */}
                        {recentProfilePhotos.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteProfilePhoto(photo)
                            }}
                            className="absolute top-1 left-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                            title="Delete photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                        {/* Current profile indicator */}
                        {user?.profilePhoto === photo && (
                          <div className="absolute top-1 right-1 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center z-10">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs mt-2`}>
                    {recentProfilePhotos.length === 1
                      ? "Upload more photos to enable deletion"
                      : "Click photos to set as profile • Hover to delete"}
                  </p>
                </div>
              )}

              {/* Loading state */}
              {isLoadingPhotos && (
                <div className="px-3 py-4">
                  <div className="flex items-center justify-center py-8">
                    <div className="w-8 h-8 border-2 border-[#9333EA] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
              )}

              {/* How It Works Steps - only show if no profile photos and not loading */}
              {!isLoadingPhotos && recentProfilePhotos.length === 0 && (
                <div className="px-3 py-4">
                  <h3 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm font-semibold mb-3`}>How It Works</h3>
                  <div className="space-y-3">
                    {[
                      {
                        number: 1,
                        title: "Upload Your Photo",
                        description: "Upload full-body photos to use as your models. For the best results, ensure good lighting and a plain background."
                      },
                      {
                        number: 2,
                        title: "Shop Your Style",
                        description: "Choose your apparel, then click 'Try On' in the top right corner to see how it looks on you."
                      },
                      {
                        number: 3,
                        title: "See the Magic",
                        description: "See how the clothing looks on you instantly."
                      },
                      {
                        number: 4,
                        title: "Save and Revisit",
                        description: "Save to favorites and click your liked photo to revisit the original website for purchases."
                      }
                    ].map((step) => (
                      <div key={`step-${step.number}`} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#9333EA] to-[#DB2777] flex items-center justify-center text-white font-semibold flex-shrink-0 text-xs">
                          {step.number}
                        </div>
                        <div>
                          <h4 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-xs font-semibold mb-0.5`}>{step.title}</h4>
                          <p className={`${isDarkMode ? 'text-white/70' : 'text-gray-600'} text-xs leading-relaxed`}>
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-auto pb-4">
            <div className="px-4 space-y-2">
              {!croppedPhoto ? (
                <button
                  onClick={() => {
                    setShowChecklist(true)
                  }}
                  disabled={isUploading}
                  className="w-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-medium py-2.5 rounded-lg text-center relative overflow-hidden group text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="flex items-center justify-center gap-1.5">
                    {isUploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <span>Upload Photo</span>
                    )}
                  </div>
                </button>
              ) : (
                <button
                  onClick={handleNextClick}
                  disabled={isUploading}
                  className="w-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-medium py-2.5 rounded-lg text-center relative overflow-hidden group text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="flex items-center justify-center gap-1.5">
                    {isUploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <span>Continue</span>
                    )}
                  </div>
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}