"use client";

import React from "react";

export const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div className="relative">
        <div className="absolute -inset-2 blur-lg bg-gradient-to-r from-green-600/30 to-green-900/30 rounded-full animate-pulse"></div>
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border-4 border-green-500/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-green-500 border-t-transparent animate-spin"></div>
        </div>
      </div>
    </div>
  );
};