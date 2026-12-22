import FriendHeader from "@/components/friend/FriendHeader";
import { redirect } from "next/navigation";
import createClient from "@/lib/supabase/server";

export default async function FriendPage() {
  const supabaseServer = await createClient();

  const {
    data: { user },
    error,
  } = await supabaseServer.auth.getUser();

  if (error) {
    console.error("Failed to get user:", error);
    return null;
  }

  if (!user) {
    console.log("user not authenticated, no access");
    redirect("/auth/login");
  }

  return <FriendHeader user={user} />;
}
