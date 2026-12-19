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
import { Friend, FRIEND_TYPES, FriendType } from "@/types/friend";
import { useFriends } from "@/hooks/useFriends";

// Utility Functions
import { fetchFriendProfiles } from "@/utils/friendUtils";

import FriendList from "./FriendList";
import type { User } from "@supabase/supabase-js";

interface FriendHeaderProps {
  user: User;
}

export default function FriendHeader({ user }: FriendHeaderProps) {
  // Extract CRUD methods and status flags from the custom friends hook
  // (If useFriends returns `friends` or `refetch`, use that instead of local `friends` state)
  const {
    error: friendError,
    loading,
    addFriend,
    updateFriend,
    deleteFriend,
  } = useFriends();

  // State Management
  const [friends, setFriends] = useState<Friend[]>([]);
  const [filteredFriends, setFilteredFriends] = useState<User[]>([]);
  const [friendId, setFriendId] = useState<string>("");
  const [friendType, setFriendType] = useState<FriendType>(
    FRIEND_TYPES.FRIENDS,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Transient error message state for form validations and API errors
  const [formError, setFormError] = useState<string | null>(null);

  const showError = (message: string) => {
    setFormError(message);
    setTimeout(() => {
      setFormError(null);
    }, 2500);
  };

  const handleAdd = async (targetId: string) => {
    if (!targetId.trim()) {
      showError("Please enter a friend ID.");
      return;
    }

    try {
      await addFriend(targetId.trim());
      setFriendId("");
      setIsDialogOpen(false);
    } catch {
      console.error("Error adding friend:", friendError);
      showError("Failed to add friend");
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
      setFilteredFriends(profiles);
    }

    fetchTargetProfiles();
  }, [friends, user, friendType]);

  return (
    <div className="flex-1 px-8 py-12 max-w-2xl mx-auto w-full text-foreground">
      {/* Toast Error Banner */}
      {formError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] rounded-md bg-red-500 px-4 py-3 text-sm text-white shadow-lg">
          {formError}
        </div>
      )}

      {/* Header and Add Friend Dialog */}
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-black">Friends</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button size="lg">Add Friend</Button>} />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enter your Friend&apos;s ID</DialogTitle>
            </DialogHeader>
            <Field>
              <Label htmlFor="friendId">Friend ID</Label>
              <Input
                id="friendId"
                name="friendId"
                value={friendId}
                onChange={(e) => setFriendId(e.target.value)}
                placeholder="john123"
              />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button disabled={loading} onClick={() => handleAdd(friendId)}>
                Send Friend Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter Tabs */}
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

      {/* Friends List Render */}
      <FriendList
        filteredFriends={filteredFriends}
        friendType={friendType}
        handleUpdate={handleUpdate}
        handleDelete={handleDelete}
      />
    </div>
  );
}
