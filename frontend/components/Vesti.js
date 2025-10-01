import React from 'react'
import {
    UserCircle2,
    Heart,
    Shirt,

} from "lucide-react";
import logo from "../public/logo.png";

function Vesti({ isDarkMode }) {
    const VestiIcon = () => (
        <img
            src="/logo.png"
            alt="Vesti Logo"
            // className="w-4 h-4"
            style={{
                filter: 'brightness(0) invert(1)',
                objectFit: 'contain'
            }}
        />
    )

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/5">
                <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} text-base font-semibold`}>
                    About Vesti
                </h2>

            </div>

            <div className="flex-1 overflow-y-auto p-4">
                <div className="mb-6 flex justify-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] p-1">
                        <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                            <VestiIcon />
                        </div>
                    </div>
                </div>

                <h1 className="text-center text-xl font-bold mb-2 bg-gradient-to-r from-[#9333EA] to-[#DB2777] bg-clip-text text-transparent">
                    Vesti
                </h1>
                <p className="text-center text-sm text-white/70 mb-6">
                    Virtual Try-On for Online Shopping
                </p>

                <div className="space-y-4">
                    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                        <h3 className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            How it works
                        </h3>
                        <p className={`text-xs ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
                            Vesti uses AI technology to let you see how clothes will look on you before you buy them.
                            Simply use our browser extension while shopping online to try on any item.
                        </p>
                    </div>

                    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                        <h3 className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Features
                        </h3>
                        <ul className={`text-xs ${isDarkMode ? 'text-white/70' : 'text-gray-600'} space-y-2`}>
                            <li className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] flex items-center justify-center">
                                    <UserCircle2 className="w-2.5 h-2.5 text-white" />
                                </div>
                                <span>Personalized virtual try-on</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] flex items-center justify-center">
                                    <Heart className="w-2.5 h-2.5 text-white" />
                                </div>
                                <span>Save favorite items</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] flex items-center justify-center">
                                    <Shirt className="w-2.5 h-2.5 text-white" />
                                </div>
                                <span>Works with tops, bottoms, and dresses</span>
                            </li>
                        </ul>
                    </div>

                    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                        <h3 className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Version
                        </h3>
                        <p className={`text-xs ${isDarkMode ? 'text-white/70' : 'text-gray-600'}`}>
                            Vesti v1.0
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Vesti