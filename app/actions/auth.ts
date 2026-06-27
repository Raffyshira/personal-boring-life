'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

export async function login(data: { email: string; password: string }) {
  const { email, password } = data

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const headerList = await headers()
  const ipAddress = headerList.get('x-forwarded-for')?.split(',')[0] || headerList.get('x-real-ip') || 'unknown'

  const supabase = await createClient()

  // 1. Check lock status securely via RPC
  const { data: lockStatus } = await supabase.rpc('check_login_rate_limits', {
    client_ip: ipAddress,
    client_email: email
  })

  if (lockStatus && !lockStatus.allowed) {
    return { error: lockStatus.message }
  }

  // 1.5. Cek apakah email terdaftar sama sekali
  const { data: emailExists } = await supabase.rpc('check_email_exists', {
    client_email: email
  })

  if (!emailExists) {
    return { error: "Akun dengan email ini belum terdaftar. Silakan buat akun terlebih dahulu." }
  }

  // 2. Attempt Supabase Login
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    // 3. Handle failure securely via RPC
    const { data: incrementStatus } = await supabase.rpc('increment_login_rate_limits', {
      client_ip: ipAddress,
      client_email: email
    })

    if (incrementStatus && !incrementStatus.allowed) {
      return { error: incrementStatus.message }
    }

    const baseError = getLoginErrorMessage(error)
    
    // Tambahkan info sisa percobaan jika errornya kredensial salah
    if (baseError === "Email atau password salah" && incrementStatus && typeof incrementStatus.remaining_email_attempts === 'number') {
      const remaining = incrementStatus.remaining_email_attempts;
      return { error: `${baseError}. Tersisa ${remaining} percobaan lagi sebelum akun dikunci.` }
    }

    return { error: baseError }
  }

  // 4. Reset attempts on success securely via RPC
  await supabase.rpc('reset_login_rate_limits', {
    client_ip: ipAddress,
    client_email: email
  })

  return { success: true }
}

export async function signup(data: { email: string; password: string; name: string; confirmPassword?: string }) {
  const { email, password, name, confirmPassword } = data

  if (!email || !password || !name) {
    return { error: 'All fields are required' }
  }

  if (confirmPassword && password !== confirmPassword) {
    return { error: 'Passwords do not match' }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username: name,
      }
    }
  })

  if (error) {
    return { error: getLoginErrorMessage(error) }
  }

  return { success: true }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

function getLoginErrorMessage(error: any): string {
  const message = error.message.toLowerCase();

  if (message.includes("invalid login credentials")) {
    return "Email atau password salah";
  }
  if (message.includes("user not found")) {
    return "Akun tidak ditemukan";
  }
  if (message.includes("network error") || message.includes("fetch")) {
    return "Koneksi internet bermasalah";
  }
  if (message.includes("rate limit") || message.includes("too many requests")) {
    return "Terlalu banyak percobaan login, coba lagi nanti";
  }

  return "Terjadi kesalahan saat login";
}