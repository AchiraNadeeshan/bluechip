"use client";

import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/atoms/Button";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/atoms/AlertDialog";

export const SystemReset = () => {
  const resetSystem = useMutation(api.stocks.resetSystem);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleReset = async () => {
    setError(null);
    setSuccess(null);
    try {
      await resetSystem();
      setSuccess("System reset successfully!");
      setIsConfirming(false);
    } catch (err: any) {
      setError(err.message);
      setIsConfirming(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 border border-border rounded-md">
      <h2 className="text-2xl font-semibold">System Reset</h2>
      <p className="text-muted-foreground">
        This action will clear all bids, price history, subscriptions, and
        notifications. Stock definitions will be preserved, but their current
        prices will be reset to opening prices and auction status to scheduled.
        This action cannot be undone.
      </p>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      {success && <p className="text-green-500 text-sm">{success}</p>}

      <AlertDialog open={isConfirming} onOpenChange={setIsConfirming}>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="max-w-fit">
            Reset System
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all
              bids, price history, subscriptions, and notifications, and reset
              stock prices.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>
              Reset System
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
