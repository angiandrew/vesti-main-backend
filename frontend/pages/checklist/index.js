"use client"

import React from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import logo from "../../public/logo.png";

export default function Checklist() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#12121a] to-[#0c0c14] text-white">
      <div className="w-full max-w-md p-6 rounded-2xl shadow-lg bg-black/80 border border-white/10">
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] flex items-center justify-center">
              <img
                src={logo}
                alt="Vesti Logo"
                className="w-4 h-4"
                style={{
                  filter: 'brightness(0) invert(1)',
                  objectFit: 'contain'
                }}
              />
            </div>
            <span className="text-xl font-semibold tracking-tight">Vesti</span>
          </div>
          <h2 className="text-2xl font-bold mb-1 text-center">How to get the best results</h2>
        </div>
        <div className="flex gap-4 mb-6">
          {/* Good Example */}
          <div className="flex-1 flex flex-col items-center bg-[#18181b] rounded-xl p-3 border-2 border-green-500/60">
            <span className="text-xs font-bold text-green-400 mb-1">GOOD EXAMPLE</span>
            <img src="/caa2.jpg" alt="Good Example" className="rounded-lg object-cover w-28 h-40 mb-2 border-2 border-green-500/60" />
            <span className="text-green-400 text-lg">✔</span>
          </div>
          {/* Bad Example */}
          <div className="flex-1 flex flex-col items-center bg-[#18181b] rounded-xl p-3 border-2 border-red-500/60">
            <span className="text-xs font-bold text-red-400 mb-1">BAD EXAMPLE</span>
            <img src="/caa1.jpg" alt="Bad Example" className="rounded-lg object-cover w-28 h-40 mb-2 border-2 border-red-500/60" />
            <span className="text-red-400 text-lg">✘</span>
          </div>
        </div>
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-green-400"><span>✔</span> Full body</li>
              <li className="flex items-center gap-2 text-green-400"><span>✔</span> Good lighting</li>
              <li className="flex items-center gap-2 text-green-400"><span>✔</span> Just you</li>
              <li className="flex items-center gap-2 text-green-400"><span>✔</span> No hands in pockets</li>
            </ul>
          </div>
          <div className="flex-1">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-red-400"><span>✘</span> Sitting down</li>
              <li className="flex items-center gap-2 text-red-400"><span>✘</span> Facing backwards</li>
              <li className="flex items-center gap-2 text-red-400"><span>✘</span> Baggy clothes</li>
              <li className="flex items-center gap-2 text-red-400"><span>✘</span> Multiple people</li>
            </ul>
          </div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-xs text-center text-white/80 mb-6">
          Note: Body shapes and personal features may not be accurately displayed
        </div>
        <Button 
          className="w-full bg-gradient-to-r from-[#9333EA] to-[#DB2777] text-white font-semibold py-3 rounded-lg text-lg" 
          onClick={() => router.push("/")}
        >
          Continue
        </Button>
      </div>
    </div>
  );
} 