"use client";

import React, { useEffect } from 'react';

export function CursorBubbleAnimation() {
  useEffect(() => {
    let lastMove = 0;
    const handleMouseMove = (e: MouseEvent) => {
      // Throttle the event to prevent performance issues
      if (Date.now() - lastMove < 30) {
          return;
      }
      lastMove = Date.now();

      const bubble = document.createElement('div');
      bubble.className = 'cursor-bubble';
      document.body.appendChild(bubble);

      const size = Math.random() * 20 + 10;
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      
      // Position the bubble at the cursor's coordinates
      bubble.style.left = `${e.pageX}px`;
      bubble.style.top = `${e.pageY}px`;
      
      // Style the bubble to match the site's primary color theme
      const hue = 142; 
      bubble.style.backgroundColor = `hsla(${hue}, 71%, 45%, 0.4)`;
      bubble.style.boxShadow = `0 0 ${size / 2}px hsla(${hue}, 71%, 45%, 0.7)`;
      
      // Remove the bubble from the DOM after its animation completes
      setTimeout(() => {
        bubble.remove();
      }, 1500); // This duration should match the CSS animation duration
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return null; // This component does not render any visible elements itself
}
