import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

const GridView = ({ 
  items, 
  isDarkMode = false,
  onItemClick,
  columns = {
    default: 4
  },
  gap = 4,
  padding = 4,
  itemHeight = 'h-16'
}) => {
  console.log('GridView items:', items);
  return (
    <div className={`grid grid-cols-4 gap-${gap} p-${padding}`}>
      {items.map((item, index) => (
        <GridItem 
          key={index}
          item={item}
          isDarkMode={isDarkMode}
          onClick={() => onItemClick(item)}
          heightClass={itemHeight}
        />
      ))}
    </div>
  );
};

const GridItem = ({ 
  item, 
  isDarkMode, 
  onClick,
  heightClass = 'h-16'
}) => {
  return (
    <div
      className={`group relative ${heightClass} rounded-xl overflow-hidden shadow-md ${
        isDarkMode 
          ? 'bg-gray-800 hover:bg-gray-700' 
          : 'bg-gray-100 hover:bg-gray-200'
      } transition-all duration-300 cursor-pointer hover:shadow-lg`}
      onClick={onClick}
    >
      {/* Show loading spinner if item is not loaded */}
      {!item.loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-zinc-800/90 to-zinc-900/90 backdrop-blur-sm rounded-lg z-10">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      )}

      {/* Image container with consistent height */}
      <div className="absolute inset-0 w-full h-full">
        <ImageWithLoading
          src={item.src}
          alt={item.alt || 'Item'}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          fill
        />
      </div>
      

    </div>
  );
};

const ImageWithLoading = ({ 
  src, 
  alt = 'Image', // Default alt text for accessibility
  width, 
  height, 
  className = '', 
  fill = false,
  onClick 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  const handleImageLoad = () => {
    setIsLoaded(true);
  };

  const handleImageError = () => {
    console.error('Image failed to load:', src);
    setIsLoaded(true); // Hide the spinner even if the image fails
  };

  return (
    <div
      onClick={onClick}
      className="relative w-full h-full overflow-hidden"
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-zinc-800/90 to-zinc-900/90 backdrop-blur-sm rounded-lg z-10">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      )}
      <Image
        src={src}
        alt={alt} // Ensure alt text is always provided
        width={width}
        height={height}
        fill={fill}
        className={`transition-all duration-500 ${className} ${
          isLoaded 
            ? 'opacity-100 filter-none' 
            : 'opacity-0 blur-sm'
        }`}
        style={{
          objectFit: 'cover',
          objectPosition: 'center'
        }}
        onLoad={handleImageLoad}
        onError={handleImageError} // Added error handler
      />
    </div>
  );
};

export default GridView;