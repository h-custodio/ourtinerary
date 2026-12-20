"use client";

import type { Tables } from "@/types/database.types";
import { Button } from "@/components/ui/button";
import { FRIEND_TYPES, FriendType } from "@/types/friend";

interface FriendListProps {
  filteredUsers: Tables<"profile">[];
  friendType: FriendType;
  handleUpdate: (friendId: string) => Promise<void>;
  handleDelete: (friendId: string) => Promise<void>;
}

export default function FriendList({
  filteredUsers,
  friendType,
  handleUpdate,
  handleDelete,
}: FriendListProps) {
  return (
    <div>
      {filteredUsers.length === 0 ? (
        <p className="text-muted-foreground">No Friends Found</p>
      ) : (
        filteredUsers.map((user) => (
          <div
            key={user.id}
            className="flex justify-between items-center border rounded-xl border-border bg-card p-3 mb-3 text-card-foreground shadow-sm"
          >
            {/* Profile Identifiers */}
            <p className="pb-0 mb-0 font-bold">
              {user.name ?? user.email ?? user.id}
            </p>

            {/* Contextual Action Buttons depending on active tab */}
            <div className="flex items-center gap-2">
              {/* Accepted Friends Tab */}
              {friendType === FRIEND_TYPES.FRIENDS && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(user.id)}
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
                    onClick={() => handleUpdate(user.id)}
                    className="rounded-full"
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(user.id)}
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
                  onClick={() => handleDelete(user.id)}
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
