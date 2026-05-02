import React from 'react';

export default function PageLoader() {
  return (
    <div className="w-full min-h-[60vh] flex flex-col p-8 gap-8 max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between w-full">
        <div className="w-32 h-8 bg-gray-200 rounded-lg animate-pulse" />
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
          <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
        </div>
      </div>
      
      {/* Hero/Content Skeleton */}
      <div className="w-full h-64 md:h-96 bg-gray-100 rounded-2xl animate-pulse flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
      
      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="w-full h-48 bg-gray-100 rounded-xl animate-pulse" />
            <div className="w-3/4 h-5 bg-gray-200 rounded animate-pulse" />
            <div className="w-1/2 h-4 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
