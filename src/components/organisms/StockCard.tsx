"use client";

import { Badge } from "@/components/atoms/Badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { CountdownTimer } from "@/components/molecules/CountdownTimer";
import { PriceDisplay } from "@/components/molecules/PriceDisplay";
import { Stock } from "@/convex/types";
import Link from "next/link";

interface StockCardProps {
  stock: Stock;
}

export const StockCard = ({ stock }: StockCardProps) => {
  return (
    <Link href={`/stocks/${stock._id}`}>
      <Card className="hover:border-primary">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {stock.companyName}
            <Badge
              variant={
                stock.auctionStatus === "active" ? "default" : "secondary"
              }
            >
              {stock.auctionStatus}
            </Badge>
          </CardTitle>
          <p className="text-sm text-gray-400">{stock.symbol}</p>
        </CardHeader>
        <CardContent>
          <PriceDisplay price={stock.currentPrice} />
        </CardContent>
        <CardFooter>
          {stock.auctionStatus === "active" && (
            <CountdownTimer endTime={stock.auctionEndTime} />
          )}
        </CardFooter>
      </Card>
    </Link>
  );
};
