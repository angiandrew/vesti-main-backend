import React, { useState, useEffect } from "react";
import { Heart, X, ChevronLeft, ChevronRight, Plus, Globe, ArrowLeft, Gift, Shirt, Target } from "lucide-react";
import { getFavoritesByEmail, removeFavorite, addFavorite } from "../lib/helper";

function Favorites({ user, isDarkMode, onGoBack }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);
  const [previewIndex, setPreviewIndex] = useState(null);
  const [favoriteStates, setFavoriteStates] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("All Items");

  const categories = [
    { name: "All Items", icon: Gift },
    { name: "Tops", icon: Shirt },
    { name: "Bottoms", icon: null },
    { name: "Full Body", icon: Target },
  ];

  useEffect(() => {
    loadFavorites();
  }, [user?.email]);

  async function loadFavorites() {
    try {
      if (!user?.email) {
        console.error("No email provided");
        setLoading(false);
        return;
      }

      const userFavorites = await getFavoritesByEmail(user.email);
      const favoritesArray = userFavorites || [];
      setFavorites(favoritesArray);
      
      // Initialize favorite states - all items in favorites are favorited
      const states = {};
      favoritesArray.forEach((_, index) => {
        states[index] = true;
      });
      setFavoriteStates(states);
    } catch (error) {
      console.error("Error loading favorites:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredFavorites = favorites.filter(favorite => 
    selectedCategory === "All Items" ? true : favorite.category === selectedCategory
  );

  console.log(favorites);

  const handleToggleFavorite = async (favorite, index, e) => {
    e.stopPropagation();
    
    try {
      if (!user?.email) {
        console.error("No email provided");
        return;
      }
      
      const isCurrentlyFavorited = favoriteStates[index];
      
      if (isCurrentlyFavorited) {
        // Remove from favorites
        await removeFavorite(user.email, favorite.imgurl, favorite.producturl, favorite.category);
        
        // Update local state to reflect the removal
        setFavorites(favorites.filter((_, i) => i !== index));
        
        // Update favorite states for remaining items
        const newStates = {};
        favorites.filter((_, i) => i !== index).forEach((_, newIndex) => {
          newStates[newIndex] = true;
        });
        setFavoriteStates(newStates);
        
        // Close preview if we're removing the currently previewed item
        if (previewIndex === index) {
          setPreviewImage(null);
          setPreviewIndex(null);
        } else if (previewIndex > index) {
          // Adjust preview index if needed
          setPreviewIndex(previewIndex - 1);
        }
      } else {
        // Add to favorites (this case shouldn't happen in favorites page, but keeping for completeness)
        await addFavorite(user.email, favorite.imgurl, favorite.producturl, favorite.category);
        setFavoriteStates(prev => ({ ...prev, [index]: true }));
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const openOriginalWebsite = (productUrl, e) => {
    e.stopPropagation();
    if (productUrl) {
      window.open(productUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="flex flex-col h-full rounded-t-xl overflow-hidden">
      {/* Header with title, counter and go back button */}
      <div className="px-3 py-2.5 flex items-center justify-between">
        <div className="flex items-center">
          <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold cursor-pointer relative group`}>
            Favorites
            <div className="absolute left-0 top-6 w-48 bg-[#9333EA] text-white p-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
              <p className="text-xs leading-tight">
                Store your favorite apparel and revisit them anytime. Click on any item to visit the original website.
              </p>
            </div>
          </h2>
          {!loading && filteredFavorites.length > 0 && (
            <span className="ml-2 text-xs text-gray-400">({filteredFavorites.length})</span>
          )}
        </div>
        
        {/* Go Back Button */}
        {onGoBack && (
          <button
            onClick={onGoBack}
            className={`p-1.5 rounded-full ${isDarkMode ? 'hover:bg-white/10 text-white/70 hover:text-white' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'} transition-colors duration-200`}
            title="Go back"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Grid of liked items */}
      {loading ? (
        <div className="flex items-center justify-center h-full">
          <p className={`${isDarkMode ? 'text-white/70' : 'text-gray-500'}`}>Loading your favorites...</p>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full">
          <p className={`${isDarkMode ? 'text-white/70' : 'text-gray-500'} text-sm mb-3`}>
            {selectedCategory === "All Items" 
              ? "You haven't added any favorites yet."
              : `No ${selectedCategory.toLowerCase()} in your favorites.`}
          </p>
          <button className="py-1.5 px-3 rounded-full bg-gradient-to-tr from-[#9333EA] to-[#DB2777] flex items-center justify-center text-white shadow-sm hover:from-[#9f47f5] hover:to-[#e52d83] transition-all duration-300 text-xs gap-1.5"
            title="Browse Collection"
            aria-label="Browse Collection"
          >
            <Plus className="w-3.5 h-3.5 stroke-2" />
            <span>Browse Collection</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5 px-1.5 pb-2 pt-1 overflow-y-auto h-full">
          {filteredFavorites.map((favorite, index) => (
            <div 
              key={index} 
              className="relative group aspect-square rounded-lg overflow-hidden cursor-pointer"
              onClick={() => {
                setPreviewImage(favorite.imgurl);
                setPreviewIndex(index);
              }}
            >
              <img
                src={favorite.imgurl || "/default-image.jpg"}
                alt={favorite.producturl || `Fashion item ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 pointer-events-none"></div>
              
              {/* Globe Icon Button - Opens original website */}
              <button 
                className="absolute top-1.5 right-1.5 z-10 p-1 bg-black/30 rounded-full text-white hover:bg-blue-500/70 hover:text-white transition-all duration-200"
                onClick={(e) => openOriginalWebsite(favorite.producturl, e)}
                title="Visit original website"
                aria-label="Visit original website"
              >
                <Globe className="w-3.5 h-3.5" />
              </button>

              {/* Heart Icon Button - Bottom left */}
              <button
                className={`absolute bottom-1.5 left-1.5 z-10 p-1 rounded-full transition-all duration-200 ${
                  favoriteStates[index] 
                    ? 'bg-[#DB2777]/90 text-white hover:bg-[#DB2777]' 
                    : 'bg-black/30 text-white hover:bg-[#DB2777]/70'
                }`}
                onClick={(e) => handleToggleFavorite(favorite, index, e)}
                title={favoriteStates[index] ? "Remove from favorites" : "Add to favorites"}
                aria-label={favoriteStates[index] ? "Remove from favorites" : "Add to favorites"}
              >
                <Heart className={`w-3.5 h-3.5 ${favoriteStates[index] ? 'fill-current' : ''}`} />
              </button>

              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2">
                <div className="flex flex-col">
                  <span className="text-white text-xs font-medium truncate">
                    {favorite.producturl?.split('/').pop() || `Item ${index + 1}`}
                  </span>
                  <span className="text-white/70 text-[10px]">
                    {favorite.category || "All Items"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom tab filters */}
      <div className="px-1.5 py-2.5 border-t border-white/5">
        <div className="flex p-0.5 bg-white/5 backdrop-blur-sm rounded-full">
          <button
            onClick={() => setSelectedCategory('All Items')}
            className={`flex-1 px-1.5 py-1 text-[10px] font-medium rounded-full flex items-center justify-center gap-1 relative group ${
              selectedCategory === 'All Items'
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
              className={`flex-1 px-1.5 py-1 text-[10px] font-medium rounded-full flex items-center justify-center gap-1 relative group ${
                selectedCategory === category.name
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
      
      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setPreviewImage(null)}
        >
          <div 
            className="relative w-4/5 max-h-4/5 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img 
                src={previewImage} 
                alt={`Preview of fashion item ${previewIndex + 1}`}
                className="w-full h-auto object-contain rounded-t-xl"
              />
              
              {/* Gradient overlay for buttons */}
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black to-transparent"></div>
              
              {/* Close button */}
              <button 
                className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                onClick={() => setPreviewImage(null)}
                title="Close preview"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>
              
              {/* Heart button in preview */}
              <button
                className={`absolute bottom-3 left-3 z-10 p-2 rounded-full transition-all duration-200 ${
                  favoriteStates[previewIndex] 
                    ? 'bg-[#DB2777]/90 text-white hover:bg-[#DB2777]' 
                    : 'bg-black/50 text-white hover:bg-[#DB2777]/70'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFavorite(filteredFavorites[previewIndex], previewIndex, e);
                }}
                title={favoriteStates[previewIndex] ? "Remove from favorites" : "Add to favorites"}
                aria-label={favoriteStates[previewIndex] ? "Remove from favorites" : "Add to favorites"}
              >
                <Heart className={`w-5 h-5 ${favoriteStates[previewIndex] ? 'fill-current' : ''}`} />
              </button>
              
              {/* Navigation buttons */}
              {previewIndex > 0 && (
                <button 
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    const newIndex = previewIndex - 1;
                    setPreviewIndex(newIndex);
                    setPreviewImage(filteredFavorites[newIndex].imgurl);
                  }}
                  title="Previous image"
                  aria-label="View previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              
              {previewIndex < filteredFavorites.length - 1 && (
                <button 
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    const newIndex = previewIndex + 1;
                    setPreviewIndex(newIndex);
                    setPreviewImage(filteredFavorites[newIndex].imgurl);
                  }}
                  title="Next image"
                  aria-label="View next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
            
            {/* Action buttons */}
            <div className="bg-white dark:bg-gray-900 p-4 rounded-b-xl">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-gray-900 dark:text-white text-sm font-medium">
                    {filteredFavorites[previewIndex].producturl?.split('/').pop() || `Item ${previewIndex + 1}`}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">
                    {filteredFavorites[previewIndex].category || "All Items"}
                  </p>
                </div>
                
                <button 
                  onClick={(e) => openOriginalWebsite(filteredFavorites[previewIndex].producturl, e)}
                  className="relative group"
                  title="Visit original item page"
                  aria-label="Visit the original source of this item"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-60 scale-105 group-hover:opacity-80 transition-opacity"></div>
                  <div className="bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white px-4 py-1.5 rounded-full text-xs font-medium shadow-md shadow-purple-900/30 relative flex items-center justify-center gap-1.5 group-hover:from-[#9f47f5] group-hover:to-[#e52d83] transition-all duration-300 group-hover:scale-105">
                    <Globe className="w-3 h-3" />
                    <span>Visit Website</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Favorites;