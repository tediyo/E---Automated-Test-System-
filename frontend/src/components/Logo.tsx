import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Logo({ className = '', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`${sizeClasses[size]} ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="url(#gradient)"
          stroke="#3B82F6"
          strokeWidth="2"
        />
        
        {/* Test automation symbol - gear with checkmark */}
        <g transform="translate(50, 50)">
          {/* Gear teeth */}
          <path
            d="M-20,-5 L-15,-5 L-12,-12 L-8,-8 L-5,-15 L5,-15 L8,-8 L12,-12 L15,-5 L20,-5 L20,5 L15,5 L12,12 L8,8 L5,15 L-5,15 L-8,8 L-12,12 L-15,5 L-20,5 Z"
            fill="#FFFFFF"
            opacity="0.9"
          />
          
          {/* Inner circle */}
          <circle
            cx="0"
            cy="0"
            r="12"
            fill="#FFFFFF"
          />
          
          {/* Checkmark */}
          <path
            d="M-6,-2 L-2,2 L6,-6"
            stroke="#10B981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
        
        {/* Gradient definition */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
