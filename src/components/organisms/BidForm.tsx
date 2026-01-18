import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import toast from "react-hot-toast";

interface BidFormProps {
  stockId: Id<"stocks">;
  currentPrice: number;
}

export const BidForm = ({ stockId, currentPrice }: BidFormProps) => {
  const [bidAmount, setBidAmount] = useState<number | undefined>();
  const placeBid = useMutation(api.bids.placeBid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount) return;

    try {
      await placeBid({
        stockId,
        bidAmount,
      });
      toast.success("Bid placed successfully!");
      setBidAmount(undefined);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        type="number"
        value={bidAmount ?? ""}
        onChange={(e) => setBidAmount(Number(e.target.value))}
        placeholder={`Minimum bid: $${currentPrice + 1}`}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setBidAmount((currentPrice ?? 0) + 10)}
        >
          +$10
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setBidAmount((currentPrice ?? 0) + 50)}
        >
          +$50
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setBidAmount((currentPrice ?? 0) + 100)}
        >
          +$100
        </Button>
      </div>
      <Button type="submit" disabled={!bidAmount}>
        Place Bid
      </Button>
    </form>
  );
};
