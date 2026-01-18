"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { PriceChart } from "@/components/organisms/PriceChart";
import { OrderBook } from "@/components/organisms/OrderBook";
import { BidForm } from "@/components/organisms/BidForm";
import { CountdownTimer } from "@/components/molecules/CountdownTimer";
import { PriceDisplay } from "@/components/molecules/PriceDisplay";
import { Badge } from "@/components/atoms/Badge";

interface StockDetailPageProps {
  params: {
    id: Id<"stocks">;
  };
}

export default function StockDetailPage({ params }: StockDetailPageProps) {
  const stock = useQuery(api.stocks.get, { id: params.id });
  const bids = useQuery(api.bids.listByStock, { stockId: params.id });

  if (!stock) {
    return <div>Loading stock details...</div>;
  }

  const highestBid = bids && bids.length > 0 ? bids[0] : null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">{stock.companyName} ({stock.symbol})</h1>
        <Badge
          variant={stock.auctionStatus === "active" ? "default" : "secondary"}
        >
          {stock.auctionStatus}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <PriceChart stockId={stock._id} />
          <div className="flex items-center gap-4">
            <p className="text-xl font-semibold">Current Price:</p>
            <PriceDisplay price={stock.currentPrice} className="text-2xl" />
          </div>
          <div className="flex items-center gap-4">
            <p className="text-xl font-semibold">Time Remaining:</p>
            <CountdownTimer endTime={stock.auctionEndTime} className="text-2xl" />
          </div>
          {highestBid && (
            <div className="flex items-center gap-4">
              <p className="text-xl font-semibold">Highest Bid:</p>
              <PriceDisplay price={highestBid.bidAmount} className="text-2xl text-primary" />
            </div>
          )}
          <BidForm stockId={stock._id} currentPrice={stock.currentPrice} />
        </div>
        <div className="lg:col-span-1">
          <OrderBook stockId={stock._id} />
        </div>
      </div>
    </div>
  );
}
