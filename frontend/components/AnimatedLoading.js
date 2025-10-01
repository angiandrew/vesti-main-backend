import { useState, useEffect } from 'react';

const AnimatedLoading = ({ isVisible, isDarkMode, isInline = false }) => {
  const [waterLevel, setWaterLevel] = useState(0);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  const loadingTexts = [
    "Putting magic...",
    "Changing clothes...",
    "Applying the model...",
    "Processing image...",
    "Generating result...",
    "Almost done..."
  ];

  useEffect(() => {
    if (!isVisible) {
      setWaterLevel(0);
      setCurrentTextIndex(0);
      return;
    }

    const waterInterval = setInterval(() => {
      setWaterLevel(prev => {
        if (prev >= 100) {
          clearInterval(waterInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 80);

    const textInterval = setInterval(() => {
      setCurrentTextIndex(prev => (prev + 1) % loadingTexts.length);
    }, 1333);

    return () => {
      clearInterval(waterInterval);
      clearInterval(textInterval);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  // Inline version for image display area
  if (isInline) {
    return (
      <div className={`h-full w-full flex flex-col relative ${isDarkMode ? 'bg-gradient-to-br from-[#191524] to-[#0d0a12]' : 'bg-gradient-to-br from-white to-gray-50'}`}>
        <div className={`absolute inset-0 rounded-2xl border ${isDarkMode ? 'border-white/5' : 'border-gray-200'} pointer-events-none z-10`}></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-10"></div>
        
        {/* Water Container */}
        <div className="flex-1 flex items-center justify-center relative">
          <div className="relative w-24 h-24">
            <div className={`absolute inset-0 rounded-full border-4 ${isDarkMode ? 'border-white/20' : 'border-gray-300'} overflow-hidden`}>
              <div 
                className="absolute bottom-0 left-0 right-0 transition-all duration-300 ease-out"
                style={{ 
                  height: `${waterLevel}%`,
                  background: `linear-gradient(to top, #9333EA 0%, #A855F7 50%, #DB2777 100%)`
                }}
              >
                {/* Water surface with ripple effect */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-b from-[#DB2777]/80 to-transparent rounded-t-full"></div>
                
                {/* Moving water particles with ripple effect */}
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-0.5 h-0.5 bg-white/60 rounded-full"
                    style={{
                      left: `${10 + (i * 12)}%`,
                      bottom: `${Math.random() * 20 + 10}%`,
                      animation: `waterRipple 3s ease-in-out infinite ${i * 0.3}s`
                    }}
                  />
                ))}
                
                {/* Bubbles rising with enhanced animation */}
                {[...Array(4)].map((_, i) => (
                  <div
                    key={`bubble-${i}`}
                    className="absolute w-1.5 h-1.5 bg-white/40 rounded-full"
                    style={{
                      left: `${15 + (i * 15)}%`,
                      bottom: `${Math.random() * 30 + 5}%`,
                      animation: `bubbleRise 4s ease-out infinite ${i * 0.6}s`
                    }}
                  />
                ))}
                
                {/* Additional smaller bubbles */}
                {[...Array(3)].map((_, i) => (
                  <div
                    key={`small-bubble-${i}`}
                    className="absolute w-0.5 h-0.5 bg-white/30 rounded-full"
                    style={{
                      left: `${20 + (i * 20)}%`,
                      bottom: `${Math.random() * 25 + 15}%`,
                      animation: `bubbleRise 3s ease-out infinite ${i * 0.8}s`
                    }}
                  />
                ))}
              </div>
              
              {/* Water waves at the top with enhanced animation */}
              {waterLevel > 10 && (
                <div className="absolute top-0 left-0 right-0 h-3 overflow-hidden">
                  <div className="relative w-full h-full">
                    <div 
                      className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-b from-[#DB2777]/60 to-transparent"
                      style={{
                        borderRadius: '50% 50% 0 0',
                        transform: 'translateY(-50%)',
                        animation: 'wave 2s ease-in-out infinite'
                      }}
                    />
                    <div 
                      className="absolute top-1 left-0 right-0 h-1 bg-gradient-to-b from-[#A855F7]/40 to-transparent"
                      style={{
                        borderRadius: '50% 50% 0 0',
                        transform: 'translateY(-50%)',
                        animation: 'wave 2s ease-in-out infinite 0.5s'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            {/* Center icon with pulsing effect */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full animate-pulse opacity-30"></div>
                <div className="relative w-full h-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rotating Text */}
        <div className="absolute bottom-4 left-0 right-0 text-center">
          <div className="h-4 flex items-center justify-center">
            <span 
              className={`text-xs font-medium transition-all duration-500 ease-in-out ${
                isDarkMode ? 'text-white/90' : 'text-gray-700'
              }`}
            >
              {loadingTexts[currentTextIndex]}
            </span>
          </div>
          
          {/* Progress dots */}
          <div className="flex justify-center mt-2 space-x-1">
            {loadingTexts.map((_, index) => (
              <div
                key={index}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  index === currentTextIndex
                    ? 'bg-gradient-to-r from-[#9333EA] to-[#DB2777] scale-125 shadow-lg shadow-purple-500/50'
                    : isDarkMode 
                      ? 'bg-white/30' 
                      : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-t ${isDarkMode ? 'from-[#0d0a12]/60 via-[#0d0a12]/15' : 'from-black/50 via-black/10'} to-transparent pointer-events-none`}></div>
      </div>
    );
  }

  // Full screen overlay version (original)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className={`relative p-8 rounded-2xl ${isDarkMode ? 'bg-[#0c0a10] border border-white/10' : 'bg-white border border-gray-200'} shadow-2xl`}>
        <div className="relative w-32 h-32 mb-6 mx-auto">
          <div className={`absolute inset-0 rounded-full border-4 ${isDarkMode ? 'border-white/20' : 'border-gray-300'} overflow-hidden`}>
            <div 
              className="absolute bottom-0 left-0 right-0 transition-all duration-300 ease-out"
              style={{ 
                height: `${waterLevel}%`,
                background: `linear-gradient(to top, #9333EA 0%, #A855F7 50%, #DB2777 100%)`
              }}
            >
              {/* Water surface with ripple effect */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-b from-[#DB2777]/80 to-transparent rounded-t-full"></div>
              
              {/* Moving water particles with ripple effect */}
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-white/60 rounded-full"
                  style={{
                    left: `${10 + (i * 10)}%`,
                    bottom: `${Math.random() * 20 + 10}%`,
                    animation: `waterRipple 3s ease-in-out infinite ${i * 0.3}s`
                  }}
                />
              ))}
              
              {/* Bubbles rising with enhanced animation */}
              {[...Array(6)].map((_, i) => (
                <div
                  key={`bubble-${i}`}
                  className="absolute w-2 h-2 bg-white/40 rounded-full"
                  style={{
                    left: `${15 + (i * 12)}%`,
                    bottom: `${Math.random() * 30 + 5}%`,
                    animation: `bubbleRise 4s ease-out infinite ${i * 0.6}s`
                  }}
                />
              ))}
              
              {/* Additional smaller bubbles */}
              {[...Array(4)].map((_, i) => (
                <div
                  key={`small-bubble-${i}`}
                  className="absolute w-1 h-1 bg-white/30 rounded-full"
                  style={{
                    left: `${20 + (i * 15)}%`,
                    bottom: `${Math.random() * 25 + 15}%`,
                    animation: `bubbleRise 3s ease-out infinite ${i * 0.8}s`
                  }}
                />
              ))}
            </div>
            
            {/* Water waves at the top with enhanced animation */}
            {waterLevel > 10 && (
              <div className="absolute top-0 left-0 right-0 h-4 overflow-hidden">
                <div className="relative w-full h-full">
                  <div 
                    className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-b from-[#DB2777]/60 to-transparent"
                    style={{
                      borderRadius: '50% 50% 0 0',
                      transform: 'translateY(-50%)',
                      animation: 'wave 2s ease-in-out infinite'
                    }}
                  />
                  <div 
                    className="absolute top-1 left-0 right-0 h-1.5 bg-gradient-to-b from-[#A855F7]/40 to-transparent"
                    style={{
                      borderRadius: '50% 50% 0 0',
                      transform: 'translateY(-50%)',
                      animation: 'wave 2s ease-in-out infinite 0.5s'
                    }}
                  />
                  <div 
                    className="absolute top-2 left-0 right-0 h-1 bg-gradient-to-b from-[#9333EA]/30 to-transparent"
                    style={{
                      borderRadius: '50% 50% 0 0',
                      transform: 'translateY(-50%)',
                      animation: 'wave 2s ease-in-out infinite 1s'
                    }}
                  />
                </div>
              </div>
            )}
          </div>
          
          {/* Center icon with pulsing effect */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-8 h-8 mx-auto mb-2 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full animate-pulse opacity-30"></div>
                <div className="relative w-full h-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rotating Text with enhanced transitions */}
        <div className="text-center">
          <div className="h-6 flex items-center justify-center">
            <span 
              className={`text-sm font-medium transition-all duration-500 ease-in-out ${
                isDarkMode ? 'text-white/90' : 'text-gray-700'
              }`}
            >
              {loadingTexts[currentTextIndex]}
            </span>
          </div>
          
          {/* Progress dots with enhanced animation */}
          <div className="flex justify-center mt-4 space-x-1">
            {loadingTexts.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentTextIndex
                    ? 'bg-gradient-to-r from-[#9333EA] to-[#DB2777] scale-125 shadow-lg shadow-purple-500/50'
                    : isDarkMode 
                      ? 'bg-white/30' 
                      : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Enhanced glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA]/20 to-[#DB2777]/20 rounded-2xl blur-xl -z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#9333EA]/10 to-[#DB2777]/10 rounded-2xl blur-2xl -z-20"></div>
      </div>
    </div>
  );
};

export default AnimatedLoading; 