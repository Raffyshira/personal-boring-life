"use client"

import { useEffect, useState } from "react"
import { Sparkles, X } from "lucide-react"
import { useAuth } from "@/providers/auth-providers"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { motion, AnimatePresence } from "motion/react"

export function WelcomeAlert() {
  const { user } = useAuth()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Cek apakah alert sudah pernah ditampilkan di sesi ini
    const hasSeenAlert = sessionStorage.getItem("hasSeenWelcomeAlert")

    if (!hasSeenAlert) {
      // Delay sedikit agar lebih mulus setelah load
      const showTimer = setTimeout(() => setIsVisible(true), 500)

      // Auto close setelah 6 detik
      const hideTimer = setTimeout(() => {
        setIsVisible(false)
        sessionStorage.setItem("hasSeenWelcomeAlert", "true")
      }, 6500)

      return () => {
        clearTimeout(showTimer)
        clearTimeout(hideTimer)
      }
    }
  }, [])

  const handleClose = () => {
    setIsVisible(false)
    sessionStorage.setItem("hasSeenWelcomeAlert", "true")
  }

  if (!isVisible || !user) return null

  // Format nama dari metadata atau mengambil dari nama depan email
  const name = user.user_metadata?.name || user.email?.split('@')[0] || "User"

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 50, scale: 0.9, rotate: 2 }}
          animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, x: 50, scale: 0.9, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="fixed top-6 right-6 z-50 w-full max-w-[320px] pointer-events-auto"
        >
          <Alert className="relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <Sparkles className="size-4" />
            <AlertTitle className="text-sm font-bold">Halo, {name}!</AlertTitle>
            <AlertDescription className="text-xs opacity-90 pr-4">
              Selamat datang kembali. Mari kelola keuangan Anda hari ini!
            </AlertDescription>
            <button
              onClick={handleClose}
              className="absolute right-3 top-3 rounded-base outline-2 outline-transparent hover:bg-black/10 focus-visible:outline-border p-1 transition-all"
            >
              <X className="size-3" />
              <span className="sr-only">Close</span>
            </button>
          </Alert>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
