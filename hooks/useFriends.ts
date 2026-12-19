"use client";

import { useCallback, useEffect, useState } from "react";
import { Friend } from "@/types/friend";
import supabase from "@/lib/supabase/client";

export function useFriends() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFriends = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: friendError } = await supabase
      .from("friend")
      .select("*");

    if (friendError) {
      console.error(friendError);
      setError(friendError.message);
      setLoading(false);
      return;
    }

    setFriends(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  const getAuthedUserAndTarget = async (friendId: string) => {
    const { data, error: authError } = await supabase.auth.getUser();
    const currentUser = data?.user;

    if (authError || !currentUser) {
      const errorMessage = authError?.message ?? "User is not authenticated";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    const { data: receiver, error: receiverError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", friendId)
      .single();

    if (receiverError || !receiver) {
      const errorMessage = receiverError?.message ?? "User not found";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    return { currentUserId: currentUser.id, targetUserId: receiver.id };
  };

  const addFriend = async (friendId: string) => {
    setError(null);
    const { currentUserId, targetUserId } =
      await getAuthedUserAndTarget(friendId);

    if (currentUserId === targetUserId) {
      const errorMessage = "You cannot add yourself as a friend.";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    const { data: friend, error: friendError } = await supabase
      .from("friend")
      .insert({
        user_id: currentUserId,
        friend_id: targetUserId,
        accepted: false,
      })
      .select()
      .single();

    if (friendError) {
      console.error("Failed to add friend:", friendError);
      setError(friendError.message);
      throw new Error(friendError.message);
    }

    await fetchFriends();
    return friend;
  };

  const deleteFriend = async (friendId: string) => {
    setError(null);
    const { currentUserId, targetUserId } =
      await getAuthedUserAndTarget(friendId);

    const { error: friendError } = await supabase
      .from("friend")
      .delete()
      .or(
        `and(user_id.eq.${currentUserId},friend_id.eq.${targetUserId}),and(user_id.eq.${targetUserId},friend_id.eq.${currentUserId})`,
      );

    if (friendError) {
      console.error("Failed to delete friend:", friendError);
      setError(friendError.message);
      throw new Error(friendError.message);
    }

    await fetchFriends();
  };

  const updateFriend = async (friendId: string) => {
    setError(null);
    const { currentUserId, targetUserId } =
      await getAuthedUserAndTarget(friendId);

    const { data: friend, error: friendError } = await supabase
      .from("friend")
      .update({ accepted: true })
      .eq("user_id", targetUserId)
      .eq("friend_id", currentUserId)
      .select()
      .single();

    if (friendError) {
      console.error("Failed to accept friend request:", friendError);
      setError(friendError.message);
      throw new Error(friendError.message);
    }

    await fetchFriends();
    return friend;
  };

  return {
    friends,
    loading,
    error,
    addFriend,
    updateFriend,
    deleteFriend,
    refetch: fetchFriends,
  };
}
