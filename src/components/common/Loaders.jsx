import React from 'react';

export function Spinner() {
  return (
    <div className="inline-block">
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
    </div>
  );
}

export function SkeletonLoader() {
  return (
    <div className="animate-pulse">
      <div className="bg-gray-300 h-40 rounded mb-4"></div>
      <div className="bg-gray-300 h-4 rounded w-3/4 mb-2"></div>
      <div className="bg-gray-300 h-4 rounded w-1/2"></div>
    </div>
  );
}
