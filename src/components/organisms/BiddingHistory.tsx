"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/atoms/Button";
import { PriceDisplay } from "@/components/molecules/PriceDisplay";
import { CountdownTimer } from "@/components/molecules/CountdownTimer";
import Link from "next/link";
import { Id } from "../../../convex/_generated/dataModel";
import toast from "react-hot-toast";

interface BiddingHistoryItemProps {
  bid: {
    _id: Id<"bids">;
    stockId: Id<"stocks">;
    bidAmount: number;
    timestamp: number;
    status: "active" | "cancelled" | "outbid" | "won";
    isHighestBid: boolean;
    stock: {
      _id: Id<"stocks">;
      symbol: string;
      companyName: string;
      auctionEndTime: number;
      auctionStatus: "active" | "ended" | "scheduled";
    } | null;
  };
}

const BiddingHistoryItem = ({ bid }: BiddingHistoryItemProps) => {
  const cancelBid = useMutation(api.bids.cancelBid);

  const handleCancelBid = async () => {
    try {
      await cancelBid({ bidId: bid._id });
      toast.success("Bid cancelled successfully!");
    } catch (error: any) {
      toast.error(`Error cancelling bid: ${error.message}`);
    }
  };

  return (
    <div className="border border-border p-4 rounded-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
      <div className="flex flex-col">
        <Link href={`/stocks/${bid.stockId}`} className="text-lg font-semibold text-primary hover:underline">
          {bid.stock?.companyName} ({bid.stock?.symbol})
        </Link>
        <PriceDisplay price={bid.bidAmount} />
        <p className="text-sm text-muted-foreground">Bid placed: {new Date(bid.timestamp).toLocaleString()}</p>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            bid.status === "active"
              ? "bg-blue-500 text-white"
              : bid.status === "won"
              ? "bg-green-500 text-white"
              : "bg-gray-500 text-white"
          }`}
        >
          {bid.status}
        </span>
        {bid.stock?.auctionStatus === "active" && (
          <CountdownTimer endTime={bid.stock.auctionEndTime} />
        )}
        {bid.status === "active" && bid.stock?.auctionStatus === "active" && (
          <Button variant="destructive" size="sm" onClick={handleCancelBid}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
};

export const BiddingHistory = () => {
  const userBids = useQuery(api.bids.listByUser);

  if (!userBids) {
    return <div>Loading bidding history...</div>;
  }

  if (userBids.length === 0) {
    return <div>You have not placed any bids yet.</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {userBids.map((bid) => (
        <BiddingHistoryItem key={bid._id} bid={bid} />
      ))}
    </div>
  );
};
