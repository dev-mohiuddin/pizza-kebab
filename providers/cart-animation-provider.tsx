"use client";

import React, { createContext, useContext, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag } from "lucide-react";

interface CartAnimationContextType {
  cartIconRef: React.RefObject<HTMLDivElement | null>;
  triggerAddToCartAnimation: (source: any, imageUrl?: string) => void;
}

const CartAnimationContext = createContext<CartAnimationContextType | null>(null);

export const useCartAnimation = () => {
  const context = useContext(CartAnimationContext);
  if (!context) {
    throw new Error("useCartAnimation must be used within a CartAnimationProvider");
  }
  return context;
};

export const CartAnimationProvider = ({ children }: { children: React.ReactNode }) => {
  const cartIconRef = useRef<HTMLDivElement>(null);
  const [animations, setAnimations] = useState<{ id: number; x: number; y: number; imageUrl?: string }[]>([]);

  const triggerAddToCartAnimation = useCallback((source: any, imageUrl?: string) => {
    let startX = 0;
    let startY = 0;

    // Check if it's a React Event containing currentTarget
    if (source && source.currentTarget instanceof HTMLElement) {
      const rect = source.currentTarget.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    } 
    // Check if it's direct HTMLElement
    else if (source instanceof HTMLElement) {
      const rect = source.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    } 
    // Check if it's a mouse event with coordinates
    else if (source && typeof source.clientX === 'number') {
      startX = source.clientX;
      startY = source.clientY;
    }

    if (startX === 0 && startY === 0) return;

    const id = Date.now() + Math.random();
    setAnimations((prev) => [...prev, { id, x: startX, y: startY, imageUrl }]);
  }, []);

  const removeAnimation = useCallback((id: number) => {
    setAnimations((prev) => prev.filter((anim) => anim.id !== id));
  }, []);

  return (
    <CartAnimationContext.Provider value={{ cartIconRef, triggerAddToCartAnimation }}>
      {children}
      <div className="fixed inset-0 pointer-events-none z-[99999]" aria-hidden="true">
        <AnimatePresence>
          {animations.map((anim) => (
            <FlyingItem
              key={anim.id}
              anim={anim}
              targetRef={cartIconRef}
              onComplete={() => removeAnimation(anim.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </CartAnimationContext.Provider>
  );
};

const FlyingItem = ({ anim, targetRef, onComplete }: { anim: any; targetRef: React.RefObject<HTMLDivElement | null>; onComplete: () => void }) => {
  const [targetPos, setTargetPos] = useState<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    const updatePosition = () => {
      if (targetRef.current) {
        const rect = targetRef.current.getBoundingClientRect();
        // Check if visible and has size
        if (rect.width > 0 && rect.height > 0) {
          setTargetPos({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          });
        }
      }
    };

    updatePosition();
    const timer = setTimeout(updatePosition, 100); // Small delay to ensure everything is rendered
    return () => clearTimeout(timer);
  }, [targetRef]);

  if (!targetPos) return null;

  return (
    <motion.div
      initial={{ 
        left: anim.x, 
        top: anim.y, 
        scale: 1, 
        opacity: 1,
        x: "-50%",
        y: "-50%"
      }}
      animate={{
        left: targetPos.x,
        top: targetPos.y,
        scale: 0.1,
        opacity: 0,
      }}
      onAnimationComplete={onComplete}
      transition={{ 
        duration: 0.8, 
        ease: [0.4, 0, 0.2, 1]
      }}
      style={{ position: 'fixed', zIndex: 99999 }}
      className="w-16 h-16 flex items-center justify-center rounded-full bg-cyellow text-white shadow-2xl overflow-hidden border-2 border-white pointer-events-none"
    >
      {anim.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={anim.imageUrl} alt="" className="w-full h-full object-cover" />
      ) : (
        <ShoppingBag className="w-8 h-8" />
      )}
    </motion.div>
  );
};
