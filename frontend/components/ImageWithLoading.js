import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

const ImageWithLoading = ({ 
  src, 
  alt, 
  width = 60, 
  height = 60, 
  className = '', 
  ClickHandler 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  const handleImageLoad = () => {
    setIsLoaded(true);
  };

  return (
    <div
      onClick={ClickHandler}
      className="relative overflow-hidden rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md hover:shadow-purple-500/20 transform hover:scale-105 flex items-center justify-center"
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-zinc-800/90 to-zinc-900/90 backdrop-blur-sm rounded-lg z-10">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      )}
      <div className="relative flex items-center justify-center">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={`transition-all duration-500 ${className} ${
            isLoaded 
              ? 'opacity-100 filter-none' 
              : 'opacity-0 blur-sm'
          }`}
          style={{
            objectFit: 'contain',
            objectPosition: 'center',
            maxWidth: '100%',
            maxHeight: '100%',
            margin: '0 auto',
            display: 'block'
          }}
          onLoad={handleImageLoad}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
    </div>
  );
};

export default ImageWithLoading;