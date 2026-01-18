"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/atoms/DropdownMenu";
import { Badge } from "@/components/atoms/Badge";

export const NotificationCenter = () => {
  const notifications = useQuery(api.notifications.list);
  const unreadCount = notifications?.filter((n) => !n.isRead).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className="relative">
          <Bell />
          {unreadCount && unreadCount > 0 ? (
            <Badge className="absolute -top-2 -right-2">
              {unreadCount}
            </Badge>
          ) : null}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {notifications?.map((notification) => (
          <DropdownMenuItem key={notification._id}>
            {notification.message}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
