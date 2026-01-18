"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/atoms/Button";
import Link from "next/link";

interface SubscriptionItemProps {
  subscription: {
    _id: Id<"subscriptions">;
    stockId: Id<"stocks">;
    isActive: boolean;
    stock: {
      _id: Id<"stocks">;
      symbol: string;
      companyName: string;
    } | null;
  };
}

const SubscriptionItem = ({ subscription }: SubscriptionItemProps) => {
  const toggleSubscription = useMutation(api.subscriptions.toggleSubscription);

  const handleToggleSubscription = async () => {
    try {
      await toggleSubscription({ stockId: subscription.stockId });
    } catch (error: any) {
      alert(`Error toggling subscription: ${error.message}`);
    }
  };

  return (
    <div className="border border-border p-4 rounded-md flex justify-between items-center">
      <Link href={`/stocks/${subscription.stockId}`} className="text-lg font-semibold text-primary hover:underline">
        {subscription.stock?.companyName} ({subscription.stock?.symbol})
      </Link>
      <div className="flex items-center gap-2">
        <Button
          variant={subscription.isActive ? "destructive" : "default"}
          onClick={handleToggleSubscription}
        >
          {subscription.isActive ? "Unsubscribe" : "Subscribe"}
        </Button>
      </div>
    </div>
  );
};

export const Subscriptions = () => {
  const userSubscriptions = useQuery(api.subscriptions.listByUser);

  if (!userSubscriptions) {
    return <div>Loading subscriptions...</div>;
  }

  if (userSubscriptions.length === 0) {
    return <div>You have no active subscriptions.</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {userSubscriptions.map((subscription) => (
        <SubscriptionItem key={subscription._id} subscription={subscription} />
      ))}
    </div>
  );
};
