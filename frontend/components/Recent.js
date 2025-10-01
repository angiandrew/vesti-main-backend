import React from 'react'

function Recent() {
    return (
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">

              <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold`}>
                Recent Try-Ons
              </h2>
            </div>
          </div>
          
          {/* Recent activity timeline */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeCollections.length > 0 ? (
              <div className="space-y-4">
                {activeCollections.slice().reverse().map((item, index) => (
                  <div 
                    key={index}
                    className={`flex gap-3 p-3 rounded-lg ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-colors cursor-pointer`}
                    onClick={() => {
                      setImgUrl(item.src);
                      setwebImageURL(item.oldImageURL);
                      setproductURL(item.productUrl);
                      setActivePage('dashboard');
                    }}
                  >
                    <div className="w-14 h-18 rounded overflow-hidden flex-shrink-0">
                      <ImageWithLoading
                        src={item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {item.alt || `${item.category} Item`}
                        </h3>
                        <span className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                          Today
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className={`px-2 py-0.5 rounded-full text-[10px] ${isDarkMode ? 'bg-white/10 text-white/70' : 'bg-gray-200 text-gray-700'}`}>
                          {item.category}
                        </div>
                        {item.productUrl && (
                          <button 
                            className="flex items-center gap-1 text-[10px] text-[#9333EA]"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(item.productUrl, "_blank");
                            }}
                          >
                            <Link2 className="w-2.5 h-2.5" />
                            <span>View Original</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className={`p-4 rounded-full ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'} mb-3`}>
                  <History className={`w-6 h-6 ${isDarkMode ? 'text-white/70' : 'text-gray-500'}`} />
                </div>
                <h3 className={`text-sm font-medium mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No recent activity</h3>
                <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'} max-w-[200px]`}>
                  Your try-on history will appear here once you start using Vesti
                </p>
              </div>
            )}
          </div>
        </div>
      );
}

export default Recent