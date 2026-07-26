"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { User } from "@supabase/supabase-js"

const AuthContext = createContext<{ user: User | null }>({ user: null })

export function AuthProvider({
    children,
    initialUser
}: {
    children: React.ReactNode,
    initialUser: User | null
}) {
    const [user, setUser] = useState<User | null>(initialUser)
    // Wrap createClient in useState so it's only created once per component lifecycle
    const [supabase] = useState(() => createClient())

    useEffect(() => {
        // Sinkronisasi jika ada perubahan auth (login/logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (session) {
                setUser(session.user)
            } else {
                setUser(null)
                // Hapus state alert agar saat login kembali, alert muncul lagi
                sessionStorage.removeItem("hasSeenWelcomeAlert")
            }
        })

        return () => subscription.unsubscribe()
    }, [supabase])

    return (
        <AuthContext.Provider value={{ user }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
