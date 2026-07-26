import { ProfileView } from "@/components/dashboard/views/profile-view";
import { createClient } from "@/utils/supabase/server";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil Saya",
  description: "Profil Saya",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch profile data
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id)
    .single();

  const initialData = {
    fullName: profile?.username || user?.user_metadata?.username || "",
    email: user?.email || "",
    latitude: profile?.latitude || 0,
    longitude: profile?.longitude || 0,
    address_text: profile?.address_text || "",
    avatar_url: profile?.avatar_url || user?.user_metadata?.avatar_url || "",
    twoFactorEnabled: false,
  };

  return (
    <div className="mx-auto w-full max-w-3xl p-4 md:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Profil Saya</h1>
        <p className="mt-2 text-muted-foreground">
          Kelola informasi pribadi dan preferensi keamanan akun Anda.
        </p>
      </div>
      <ProfileView initialData={initialData} />
    </div>
  );
}
