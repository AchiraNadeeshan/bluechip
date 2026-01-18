"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import toast from "react-hot-toast";

interface NotificationPreferencesProps {
  initialEmailEnabled: boolean;
  initialInAppEnabled: boolean;
}

export const NotificationPreferences = ({
  initialEmailEnabled,
  initialInAppEnabled,
}: NotificationPreferencesProps) => {
  const [emailEnabled, setEmailEnabled] = useState(initialEmailEnabled);
  const [inAppEnabled, setInAppEnabled] = useState(initialInAppEnabled);
  const updateNotificationPreferences = useMutation(
    api.users.updateNotificationPreferences
  );

  const handleEmailToggle = async () => {
    try {
      await updateNotificationPreferences({
        emailNotificationsEnabled: !emailEnabled,
      });
      setEmailEnabled(!emailEnabled);
      toast.success("Email notification preferences updated.");
    } catch (error: any) {
      toast.error(`Error updating preferences: ${error.message}`);
    }
  };

  const handleInAppToggle = async () => {
    try {
      await updateNotificationPreferences({
        inAppNotificationsEnabled: !inAppEnabled,
      });
      setInAppEnabled(!inAppEnabled);
      toast.success("In-app notification preferences updated.");
    } catch (error: any) {
      toast.error(`Error updating preferences: ${error.message}`);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span>Email Notifications</span>
        <input
          type="checkbox"
          checked={emailEnabled}
          onChange={handleEmailToggle}
          className="toggle toggle-primary"
        />
      </div>
      <div className="flex items-center justify-between">
        <span>In-App Notifications</span>
        <input
          type="checkbox"
          checked={inAppEnabled}
          onChange={handleInAppToggle}
          className="toggle toggle-primary"
        />
      </div>
    </div>
  );
};
