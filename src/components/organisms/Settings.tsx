"use client";

import { Input } from "@/components/atoms/Input";
import { useState } from "react";
import { NotificationPreferences } from "./NotificationPreferences";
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
import { useSignOut } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export const Settings = () => {
  const currentUser = useQuery(api.users.currentUser);
  const updateDisplayName = useMutation(api.users.updateDisplayName);
  const deleteUser = useMutation(api.users.deleteUser);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { signOut } = useSignOut();
  const router = useRouter();

  const validateDisplayName = (name: string) => {
    if (name.length < 3 || name.length > 20) {
      return "Display name must be between 3 and 20 characters.";
    }
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      return "Display name can only contain letters, numbers, and underscores.";
    }
    return null;
  };

  const handleUpdateDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    setError(null);

    const validationError = validateDisplayName(displayName);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await updateDisplayName({ displayName });
      setSuccess("Display name updated successfully!");
    } catch (err: any) {
      setError(err.data?.message || "An error occurred.");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUser();
      toast.success("Account deleted successfully. Redirecting...");
      await signOut(() => router.push("/"));
    } catch (error: any) {
      toast.error(`Error deleting account: ${error.message}`);
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold mb-4">Display Name</h2>
        <form onSubmit={handleUpdateDisplayName} className="flex flex-col gap-4">
          <Input
            type="text"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setError(null);
              setSuccess(null);
            }}
            placeholder="Your display name"
            className="max-w-md"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-500 text-sm">{success}</p>}
          <Button type="submit" className="max-w-fit">
            Update Display Name
          </Button>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Notification Preferences</h2>
        {currentUser && (
          <NotificationPreferences
            initialEmailEnabled={currentUser.emailNotificationsEnabled}
            initialInAppEnabled={currentUser.inAppNotificationsEnabled}
          />
        )}
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Account Deletion</h2>
        <p className="text-muted-foreground mb-4">
          Deleting your account is permanent and cannot be undone. All your bids,
          subscriptions, and notifications will be removed.
        </p>
        <AlertDialog open={isDeleting} onOpenChange={setIsDeleting}>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="max-w-fit">
              Delete Account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                account and remove all your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteAccount}>
                Delete My Account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};
