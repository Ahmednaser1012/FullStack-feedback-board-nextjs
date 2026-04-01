import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { profilesDb } from "@/lib/db";
import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";

export default async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile = null;
  if (user) {
    profile = await profilesDb.getById(user.id);
  }

  return (
    <nav className="border-b bg-white sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg text-gray-900 hover:text-blue-600 transition-colors">
          Feedback Board
        </Link>

        <div className="flex items-center gap-3">
          {user && profile ? (
            <>
              <div className="flex items-center gap-2">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.username}
                    width={28}
                    height={28}
                    className="rounded-full object-cover ring-2 ring-gray-100"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                    {profile.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm text-gray-600 hidden sm:block">@{profile.username}</span>
              </div>
              <form action={signOut}>
                <Button variant="ghost" size="sm" type="submit" className="text-gray-500">
                  Log out
                </Button>
              </form>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
