import React, { createContext, useState, useContext, useEffect } from 'react';

// Create the context
const ImageContext = createContext();

// Create a provider component
export const ImageProvider = ({ children }) => {
    const [imagepic, setImagePic] = useState(null);
    const [isImageStored, setIsImageStored] = useState(false);
    const [imagesetting, setIsImageSetting] = useState(false);

    // Use `useEffect` to log updated state values
    useEffect(() => {
    }, [imagepic, isImageStored, imagesetting]);

    // ✅ Ensure `chrome.storage` is available before accessing
useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.storage) {
        chrome.storage.local.get(["imagepic", "isImageStored", "imagesetting"], (data) => {
            if (data.imagepic) setImagePic(data.imagepic);
            if (data.isImageStored !== undefined) setIsImageStored(data.isImageStored);
            if (data.imagesetting !== undefined) setIsImageSetting(data.imagesetting);
        });

        chrome.storage.onChanged.addListener((changes) => {
            if (changes.imagepic) setImagePic(changes.imagepic.newValue);
            if (changes.isImageStored) setIsImageStored(changes.isImageStored.newValue);
            if (changes.imagesetting) setIsImageSetting(changes.imagesetting.newValue);
        });
    }
}, []);

    const storeImage = (newImage, flag, flag2) => {
        setImagePic(newImage);
        setIsImageStored(flag);
        setIsImageSetting(flag2);
        if (typeof chrome !== "undefined" && chrome.storage) {
            chrome.storage.local.set({ imagepic: newImage, isImageStored: flag, imagesetting: flag2 }, () => {
            });
        }
    };

    const clearImage = () => {
        setImagePic(null);
        setIsImageStored(false);
    };

    return (
        <ImageContext.Provider value={{ imagepic, isImageStored, storeImage, clearImage, imagesetting }}>
            {children}
        </ImageContext.Provider>
    );
};

// Custom hook to use the context
export const useImage = () => useContext(ImageContext);