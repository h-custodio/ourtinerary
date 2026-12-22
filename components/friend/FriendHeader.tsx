"use client";

import { useState, useEffect } from "react";

// UI Components
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Types & Custom Hooks
import { FRIEND_TYPES, FriendType } from "@/types/friend";
import { useFriends } from "@/hooks/useFriends";

// Utility Functions
import { fetchFriendProfiles } from "@/utils/friendUtils";

import FriendList from "./FriendList";
import type { Tables } from "@/types/database.types";
import type { User } from "@supabase/supabase-js";

interface FriendHeaderProps {
  user: User;
}

export default function FriendHeader({ user }: FriendHeaderProps) {
  const {
    friends,
    error: friendError,
    loading,
    addFriend,
    updateFriend,
    deleteFriend,
  } = useFriends();

  const [filteredUsers, setFilteredUsers] = useState<Tables<"profile">[]>([]);
  const [friendEmail, setFriendEmail] = useState<string>("");
  const [friendType, setFriendType] = useState<FriendType>(
    FRIEND_TYPES.FRIENDS,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const showError = (message: string) => {
    setFormError(message);
    setTimeout(() => {
      setFormError(null);
    }, 2500);
  };

  const handleAdd = async (targetEmail: string) => {
    const trimmed = targetEmail.trim();
    if (!trimmed) {
      showError("Please enter a friend's email.");
      return;
    }

    try {
      await addFriend(trimmed);
      setFriendEmail("");
      setIsDialogOpen(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to add friend";
      console.error("Error adding friend:", err);
      showError(message);
    }
  };

  const handleUpdate = async (targetId: string) => {
    try {
      await updateFriend(targetId);
    } catch {
      console.error("Error updating friend request:", friendError);
      showError("Failed to accept friend request");
    }
  };

  const handleDelete = async (targetId: string) => {
    try {
      await deleteFriend(targetId);
    } catch {
      console.error("Error deleting friend relationship:", friendError);
      showError("Failed to delete friend");
    }
  };

  useEffect(() => {
    async function fetchTargetProfiles() {
      const profiles = await fetchFriendProfiles({
        friends,
        user,
        friendType,
      });
      setFilteredUsers(profiles);
    }

    fetchTargetProfiles();
  }, [friends, user, friendType]);

  return (
    <div className="flex-1 px-8 py-12 max-w-2xl mx-auto w-full text-foreground">
      {formError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] rounded-md bg-red-500 px-4 py-3 text-sm text-white shadow-lg">
          {formError}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-black">Friends</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button size="lg">Add Friend</Button>} />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enter your Friend&apos;s Email</DialogTitle>
            </DialogHeader>
            <Field>
              <Label htmlFor="friendEmail">Email</Label>
              <Input
                id="friendEmail"
                name="friendEmail"
                type="email"
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
                placeholder="john@example.com"
              />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button disabled={loading} onClick={() => handleAdd(friendEmail)}>
                Send Friend Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex justify-start my-8 gap-2">
        <Button
          size="lg"
          variant={
            friendType === FRIEND_TYPES.FRIENDS ? "default" : "secondary"
          }
          onClick={() => setFriendType(FRIEND_TYPES.FRIENDS)}
        >
          Friends
        </Button>
        <Button
          size="lg"
          variant={
            friendType === FRIEND_TYPES.REQUESTS ? "default" : "secondary"
          }
          onClick={() => setFriendType(FRIEND_TYPES.REQUESTS)}
        >
          Requests
        </Button>
        <Button
          size="lg"
          variant={friendType === FRIEND_TYPES.SENT ? "default" : "secondary"}
          onClick={() => setFriendType(FRIEND_TYPES.SENT)}
        >
          Sent
        </Button>
      </div>

      <FriendList
        filteredUsers={filteredUsers}
        friendType={friendType}
        handleUpdate={handleUpdate}
        handleDelete={handleDelete}
      />
    </div>
  );
}
