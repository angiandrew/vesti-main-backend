import React, { useState } from 'react'
import ImageWithLoading from './ImageWithLoading';
import {
    History,
    Gift,
    Shirt,
    Target,
    Globe
} from "lucide-react";

function Recents({ isDarkMode, activeCollections, setImgUrl, setwebImageURL, setproductURL, setActivePage }) {
    const [selectedCategory, setSelectedCategory] = useState("All Items");

    const categories = [
        { name: "All Items", icon: Gift },
        { name: "Tops", icon: Shirt },
        { name: "Bottoms", icon: null },
        { name: "Full Body", icon: Target },
    ];

    const filteredCollections = activeCollections.filter(item => 
        selectedCategory === "All Items" ? true : item.category === selectedCategory
    );

    console.log("filteredCollections", filteredCollections);

    const formatTimestamp = (timestamp) => {
        if (!timestamp) return 'Today';
        
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
        const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        // Format time as "2:30 PM"
        const timeString = date.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
        });
        
        if (diffInDays === 0) {
            return `Today`;
        } else if (diffInDays === 1) {
            return `Yesterday`;
        } else if (diffInDays < 7) {
            return `${date.toLocaleDateString('en-US', { weekday: 'short' })}`;
        } else {
            return `${date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            })}`;
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                    <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm font-semibold`}>
                        Recent Try-Ons
                    </h2>
                </div>
            </div>

            {/* Recent activity timeline */}
            <div className="flex-1 overflow-y-auto p-2">
                {filteredCollections.length > 0 ? (
                    <div className="space-y-2">
                        {filteredCollections.slice().reverse().map((item, index) => (
                            <div
                                key={index}
                                className={`flex gap-2 p-2 rounded-lg ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-colors cursor-pointer`}
                            >
                                <div className="w-10 h-12 rounded overflow-hidden flex-shrink-0">
                                    <ImageWithLoading
                                        src={item.src}
                                        alt={item.alt}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className={`text-xs font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                                            {item.retailer || "Unknown"}
                                        </h3>
                                        <a
                                            href={item.productUrl || '#'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="ml-1 flex-shrink-0"
                                            title="Go to retailer"
                                        >
                                            <Globe className="w-3 h-3 text-gray-400 hover:text-[#9333EA] transition-colors" />
                                        </a>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <span className={`text-[10px] ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                                                {formatTimestamp(item.timestamp)}
                                            </span>
                                            <div className={`px-1.5 py-0.5 rounded-full text-[9px] ${isDarkMode ? 'bg-white/10 text-white/70' : 'bg-gray-200 text-gray-700'}`}>
                                                {item.category}
                                            </div>
                                        </div>
                                        <button
                                            className="bg-[#9333EA] hover:bg-[#7e22ce] text-white text-[10px] px-2 py-1 rounded-full font-medium transition-colors flex-shrink-0"
                                            onClick={() => {
                                                setImgUrl(item.src);
                                                setwebImageURL(item.oldImageURL);
                                                setproductURL(item.productUrl);
                                                setActivePage('dashboard');
                                            }}
                                        >
                                            Try on
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className={`p-3 rounded-full ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'} mb-2`}>
                            <History className={`w-5 h-5 ${isDarkMode ? 'text-white/70' : 'text-gray-500'}`} />
                        </div>
                        <h3 className={`text-xs font-medium mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>No recent activity</h3>
                        <p className={`text-[10px] ${isDarkMode ? 'text-white/50' : 'text-gray-500'} max-w-[180px]`}>
                            Your try-on history will appear here once you start using Vesti
                        </p>
                    </div>
                )}
            </div>

            {/* Bottom tab filters */}
            <div className="px-1 py-2 border-t border-white/5">
                <div className="flex p-0.5 bg-white/5 backdrop-blur-sm rounded-full">
                    <button
                        onClick={() => setSelectedCategory('All Items')}
                        className={`flex-1 px-1 py-1 text-[9px] font-medium rounded-full flex items-center justify-center gap-0.5 relative group ${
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
                            className={`flex-1 px-1 py-1 text-[9px] font-medium rounded-full flex items-center justify-center gap-0.5 relative group ${
                                selectedCategory === category.name
                                    ? 'text-white'
                                    : isDarkMode ? 'text-white/70 hover:text-white/90' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {selectedCategory === category.name && (
                                <div className="absolute inset-0 bg-gradient-to-tr from-[#9333EA] to-[#DB2777] rounded-full blur-sm opacity-50 scale-[1.02]"></div>
                            )}
                            {category.icon && <category.icon className="w-2.5 h-2.5" />}
                            <span className="relative">{category.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Recents