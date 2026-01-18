"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/atoms/Avatar";

interface DisplayNameBadgeProps {
  displayName: string;
  avatarUrl?: string;
}

export const DisplayNameBadge = ({
  displayName,
  avatarUrl,
}: DisplayNameBadgeProps) => {
  return (
    <div className="flex items-center gap-2">
      <Avatar>
        <AvatarImage src={avatarUrl} alt={displayName} />
        <AvatarFallback>{displayName.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <p className="font-semibold">{displayName}</p>
    </div>
  );
};
