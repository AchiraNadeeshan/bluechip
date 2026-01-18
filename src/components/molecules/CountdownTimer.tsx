"use client";

import { useEffect, useState } from "react";
import { differenceInSeconds } from "date-fns";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
  endTime: number;
  className?: string;
}

const formatTime = (seconds: number) => {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m ${secs}s`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};

export const CountdownTimer = ({ endTime, className }: CountdownTimerProps) => {
  const [remainingTime, setRemainingTime] = useState(
    differenceInSeconds(new Date(endTime), new Date())
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const newRemainingTime = differenceInSeconds(
        new Date(endTime),
        new Date()
      );
      if (newRemainingTime <= 0) {
        clearInterval(interval);
        setRemainingTime(0);
      } else {
        setRemainingTime(newRemainingTime);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <p
      className={cn(
        "text-sm",
        remainingTime > 0 && remainingTime < 300 && "text-primary",
        className
      )}
    >
      {remainingTime > 0 ? formatTime(remainingTime) : "Auction ended"}
    </p>
  );
};
