import supabase from "@/lib/supabase/client";
import { FRIEND_TYPES, FriendType, Friend } from "@/types/friend";
import type { Tables } from "@/types/database.types";
import type { User } from "@supabase/supabase-js";

interface LoadFriendProfilesProps {
  friends: Friend[];
  user: User | null;
  friendType: FriendType;
}

export async function fetchFriendProfiles({
  friends,
  user,
  friendType,
}: LoadFriendProfilesProps): Promise<Tables<"profile">[]> {
  if (!user) {
    return [];
  }

  let targetIds: string[] = [];

  if (friendType === FRIEND_TYPES.FRIENDS) {
    targetIds = friends
      .filter(
        (friend) =>
          friend.accepted === true &&
          (friend.user_id === user.id || friend.friend_id === user.id),
      )
      .map((friend) =>
        friend.user_id === user.id ? friend.friend_id : friend.user_id,
      );
  } else if (friendType === FRIEND_TYPES.REQUESTS) {
    targetIds = friends
      .filter(
        (friend) => friend.accepted === false && friend.friend_id === user.id,
      )
      .map((friend) => friend.user_id);
  } else {
    targetIds = friends
      .filter(
        (friend) => friend.accepted === false && friend.user_id === user.id,
      )
      .map((friend) => friend.friend_id);
  }

  const uniqueTargetIds = Array.from(new Set(targetIds));
  if (uniqueTargetIds.length === 0) {
    return [];
  }

  const { data: friendProfiles, error } = await supabase
    .from("profile")
    .select("id, email, name")
    .in("id", uniqueTargetIds);

  if (error) {
    console.error("Error fetching profiles:", error);
    return [];
  }

  return (friendProfiles ?? []) as Tables<"profile">[];
}
