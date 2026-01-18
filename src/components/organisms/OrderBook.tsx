"use client";

import { useQuery, useConvexAuth } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { DisplayNameBadge } from "../molecules/DisplayNameBadge";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface OrderBookProps {
  stockId: Id<"stocks">;
}

export const OrderBook = ({ stockId }: OrderBookProps) => {
  const bids = useQuery(api.bids.listByStock, { stockId });
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(api.users.currentUser);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-lg font-semibold">Order Book</h3>
      <div className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {bids?.map((bid) => (
            <motion.div
              key={bid._id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "flex justify-between items-center p-2 rounded-md",
                isAuthenticated && currentUser?._id === bid.userId && "bg-primary/20 border border-primary"
              )}
            >
              <DisplayNameBadge
                displayName={bid.displayName}
                // avatarUrl={bid.avatarUrl} // Add avatarUrl to bid type
              />
              <p className="font-mono">${bid.bidAmount.toFixed(2)}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
