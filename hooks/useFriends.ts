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

  const getAuthedUser = async () => {
    const { data, error: authError } = await supabase.auth.getUser();
    const currentUser = data?.user;

    if (authError || !currentUser) {
      const errorMessage = authError?.message ?? "User is not authenticated";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    return currentUser;
  };

  const getTargetUserIdById = async (friendId: string) => {
    const { data: receiver, error: receiverError } = await supabase
      .from("profile")
      .select("id")
      .eq("id", friendId)
      .single();

    if (receiverError || !receiver) {
      const errorMessage = receiverError?.message ?? "User not found";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    return receiver.id;
  };

  const addFriend = async (email: string) => {
    setError(null);
    const currentUser = await getAuthedUser();
    const normalizedEmail = email.trim().toLowerCase();

    const { data: receiver, error: receiverError } = await supabase
      .from("profile")
      .select("id, email")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (receiverError) {
      console.error("Profile lookup failed:", receiverError);
      setError(receiverError.message);
      throw new Error(receiverError.message);
    }

    if (!receiver) {
      const errorMessage = "No user found with that email.";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    if (currentUser.id === receiver.id) {
      const errorMessage = "You cannot add yourself as a friend.";
      setError(errorMessage);
      throw new Error(errorMessage);
    }

    const { data: friend, error: friendError } = await supabase
      .from("friend")
      .insert({
        user_id: currentUser.id,
        friend_id: receiver.id,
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
    const currentUser = await getAuthedUser();
    const targetUserId = await getTargetUserIdById(friendId);

    const { error: friendError } = await supabase
      .from("friend")
      .delete()
      .or(
        `and(user_id.eq.${currentUser.id},friend_id.eq.${targetUserId}),and(user_id.eq.${targetUserId},friend_id.eq.${currentUser.id})`,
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
    const currentUser = await getAuthedUser();
    const targetUserId = await getTargetUserIdById(friendId);

    const { data: friend, error: friendError } = await supabase
      .from("friend")
      .update({ accepted: true })
      .eq("user_id", targetUserId)
      .eq("friend_id", currentUser.id)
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
