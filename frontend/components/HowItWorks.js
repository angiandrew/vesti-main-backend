import React from 'react';

function HowItWorks({ isDarkMode }) {
  // Use relative paths to the public folder or absolute paths
  const images = [
    "/hiw1.png",
    "/hiw2.png", 
    "/hiw3.png"
  ];

  return (
    <div className="flex flex-col h-full rounded-t-xl overflow-hidden">
      {/* Header with title and close button */}
      <div className="px-3 py-2.5 flex items-center justify-between">
        <div className="flex items-center">
          <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold`}>How It Works</h2>
        </div>
      </div>
      
      {/* How It Works Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="space-y-8">
          {/* Image rectangles */}
          <div className="grid grid-cols-3 gap-4">
            {images.map((imageSrc, index) => (
              <div 
                key={`image-box-${index + 1}`}
                className="aspect-[3/4] rounded-lg overflow-hidden bg-gradient-to-br from-[#9333EA]/20 to-[#DB2777]/20 flex items-center justify-center relative"
              >
                <img 
                  src={imageSrc} 
                  alt={`How it works step ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error(`Failed to load image: ${imageSrc}`);
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            ))}
          </div>

          {/* Steps */}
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
            <div key={`step-${step.number}`} className="flex items-start gap-4">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#9333EA] to-[#DB2777] flex items-center justify-center text-white font-semibold flex-shrink-0 text-xs">
                {step.number}
              </div>
              <div>
                <h3 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm font-semibold mb-1`}>{step.title}</h3>
                <p className={`${isDarkMode ? 'text-white/70' : 'text-gray-600'} text-xs leading-relaxed`}>
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HowItWorks;