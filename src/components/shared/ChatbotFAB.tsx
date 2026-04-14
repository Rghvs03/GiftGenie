"use client"

import { Sparkles } from "lucide-react"

export function ChatbotFAB() {
  return (
    <div className="fixed bottom-8 right-8 z-[60]">
      {/* Pulsing Ring */}
      <div className="absolute inset-0 bg-secondary rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] opacity-30 scale-150"></div>
      
      <button className="relative w-16 h-16 bg-primary-dark text-white rounded-full shadow-2xl shadow-primary-dark/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform duration-200 group border-2 border-secondary/20">
        <Sparkles className="w-7 h-7 text-secondary group-hover:rotate-12 transition-transform" />
      </button>
    </div>
  )
}
