import Image from "next/image";
import { Heart, Eye, Link2 } from "lucide-react";
import { useState, useEffect } from "react";
import { addFavorite, getFavoritesByEmail } from "../lib/helper";

export default function Trypic({ oldImageURL, image, user, productURL, category }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [showOriginal, setShowOriginal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const loadFavorites = async () => {
      try {
        if (!user?.email) return;

        setIsLoading(true);
        const userFavorites = await getFavoritesByEmail(user.email);
        setFavorites(userFavorites || []);
      } catch (error) {
        console.error("Error loading favorites:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFavorites();
  }, [user?.email]);

  // Check if current image is favorited
  useEffect(() => {
    if (!isLoading) {
      const isFav = favorites.some(fav => fav.imgurl === image);
      setIsFavorite(isFav);
    }
  }, [favorites, image, isLoading]);

  const handleFavoriteClick = async () => {
    if (!user?.email) {
      console.error("User email not available");
      return;
    }

    try {
      await addFavorite(user.email, image || "/default-image.jpg", productURL, category || "All Items");
      setIsFavorite(prev => !prev);
    } catch (error) {
      console.error("Error updating favorites:", error);
    }
  };

  const toggleOriginalView = () => {
    setShowOriginal(prev => !prev);
  };

  const handleProductLinkClick = () => {
    if (productURL) {
      window.open(productURL, '_blank');
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Image display area */}
      <div className="relative w-full h-full overflow-hidden">
        {oldImageURL && image ? (
          <>
            {/* Main image with toggle between original and try-on */}
            <Image
              src={showOriginal ? oldImageURL : image}
              alt={showOriginal ? "Original clothing item" : "Virtual try-on result"}
              fill
              className="object-cover transition-opacity duration-300 "
              priority
              onLoad={() => setIsLoading(false)}
            />

            {/* View toggle button */}
            <div className="absolute bottom-3 right-3 z-10">
              <button
                onClick={toggleOriginalView}
                className="relative group flex items-center gap-1.5"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur-sm opacity-60 scale-105 group-hover:opacity-80 transition-opacity"></div>
                <div className="relative bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1.5 rounded-full text-xs font-medium shadow-md shadow-purple-900/30 flex items-center justify-center group-hover:from-purple-500 group-hover:to-pink-500 transition-all duration-300">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showOriginal ? "Try-On" : "Original"}</span>
                </div>
              </button>
            </div>

            {/* Current view indicator */}
            <div className="absolute top-3 right-3 z-10 bg-gradient-to-r from-purple-600/90 to-pink-600/90 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md shadow-lg">
              {showOriginal ? "Original" : "Try-On"}
            </div>
          </>
        ) : image ? (
          <Image
            src={image}
            alt="Virtual try-on result"
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
            <span className="text-white/50 text-sm">No image available</span>
          </div>
        )}

          <button
            onClick={handleProductLinkClick}
            className="absolute top-3 left-3 z-10 p-2 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
            aria-label="View product"
            disabled={!productURL}
          >
            <div className="absolute inset-0 rounded-full bg-black/50 hover:bg-black/70 blur-sm opacity-70 scale-90 transition-opacity"></div>
            <div className="relative text-white/80 hover:text-white">
              <Link2 size={18} className="transition-all duration-200" strokeWidth={2} />
            </div>
          </button>
        

        {/* Favorite button */}
        <button
          onClick={handleFavoriteClick}
          className="absolute bottom-3 left-3 z-10 p-2 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          disabled={isLoading}
        >
          <div className={`absolute inset-0 rounded-full ${isFavorite
              ? 'bg-gradient-to-r from-purple-600 to-pink-600'
              : 'bg-black/50 hover:bg-black/70'
            } blur-sm opacity-70 scale-90 transition-opacity`}></div>
          <div className={`relative ${isFavorite
              ? 'text-white'
              : 'text-white/80 hover:text-white'
            }`}>
            <Heart
              size={18}
              fill={isFavorite ? "currentColor" : "none"}
              className="transition-all duration-200"
              strokeWidth={isFavorite ? 0 : 2}
            />
          </div>
        </button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-20">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      )}
    </div>
  );
}