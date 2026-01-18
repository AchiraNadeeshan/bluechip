"use client";

import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface PriceDisplayProps {
  price: number;
  className?: string;
}

export const PriceDisplay = ({ price, className }: PriceDisplayProps) => {
  const [displayPrice, setDisplayPrice] = useState(price);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (price !== displayPrice) {
      setPulsing(true);
      const timer = setTimeout(() => setPulsing(false), 500); // Pulse for 0.5s
      setDisplayPrice(price);
      return () => clearTimeout(timer);
    }
  }, [price, displayPrice]);

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(displayPrice);

  return (
    <AnimatePresence>
      <motion.p
        key={displayPrice} // Key change forces re-render and animation
        initial={{ color: "var(--foreground)" }}
        animate={pulsing ? { color: "var(--primary)" } : { color: "var(--foreground)" }}
        transition={{ duration: 0.5 }}
        className={cn("text-lg font-semibold", className)}
      >
        {formattedPrice}
      </motion.p>
    </AnimatePresence>
  );
};

