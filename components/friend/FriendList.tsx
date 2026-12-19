"use client";

import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { FRIEND_TYPES, FriendType } from "@/types/friend";

interface FriendListProps {
  filteredFriends: User[];
  friendType: FriendType;
  handleUpdate: (friendId: string) => Promise<void>;
  handleDelete: (friendId: string) => Promise<void>;
}

export default function FriendList({
  filteredFriends,
  friendType,
  handleUpdate,
  handleDelete,
}: FriendListProps) {
  return (
    <div>
      {filteredFriends.length === 0 ? (
        <p className="text-muted-foreground">No Friends Found</p>
      ) : (
        filteredFriends.map((friend) => (
          <div
            key={friend.id}
            className="flex justify-between items-center border rounded-xl border-border bg-card p-3 mb-3 text-card-foreground shadow-sm"
          >
            {/* Profile Identifiers */}
            <p className="pb-0 mb-0 font-bold">{friend.id}</p>

            {/* Contextual Action Buttons depending on active tab */}
            <div className="flex items-center gap-2">
              {/* Accepted Friends Tab */}
              {friendType === FRIEND_TYPES.FRIENDS && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(friend.id)}
                  className="rounded-full"
                >
                  Remove
                </Button>
              )}

              {/* Pending Incoming Requests Tab */}
              {friendType === FRIEND_TYPES.REQUESTS && (
                <>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleUpdate(friend.id)}
                    className="rounded-full"
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(friend.id)}
                    className="rounded-full"
                  >
                    Decline
                  </Button>
                </>
              )}

              {/* Pending Outgoing Requests Tab */}
              {friendType === FRIEND_TYPES.SENT && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(friend.id)}
                  className="rounded-full"
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
