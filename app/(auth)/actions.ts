'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    let msg = error.message
    if (msg.includes('Invalid login credentials')) {
      msg = 'Email yoki parol xato'
    }
    redirect('/login?error=' + encodeURIComponent(msg))
  }

  // Check user role to redirect appropriately
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id as string

  if (userId) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single()

    revalidatePath('/', 'layout')

    if (profile?.role === 'seller') {
      redirect('/seller/dashboard')
    }
  }

  revalidatePath('/', 'layout')
  redirect('/home')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('full_name') as string
  const role = (formData.get('role') as string) || 'user'

  const { error, data: authData } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  })

  if (error) {
    let msg = error.message
    if (msg === '{}' || !msg) {
      msg = "So'rovlar soni oshib ketdi yoki xatolik yuz berdi. Iltimos, birozdan so'ng qayta urinib ko'ring yoki kiritilgan email band emasligini tekshiring."
    } else if (msg.toLowerCase().includes('already registered')) {
      msg = 'Bu akkaunt allaqachon mavjud. Iltimos, login qiling.'
    }
    redirect('/signup?error=' + encodeURIComponent(msg))
  }

  // Update profile role if seller
  if (authData.user && role === 'seller') {
    await supabase
      .from('profiles')
      .update({ role: 'seller' })
      .eq('id', authData.user.id)
  }

  // Redirect to verify step
  redirect(`/signup?verify=true&email=${encodeURIComponent(email)}&role=${role}`)
}

export async function verifySignupOtp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const token = formData.get('code') as string
  const role = formData.get('role') as string

  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'signup'
  })

  if (error) {
    redirect(`/signup?verify=true&email=${encodeURIComponent(email)}&role=${role}&error=${encodeURIComponent('Kod xato yoki eskirgan')}`)
  }

  revalidatePath('/', 'layout')

  if (role === 'seller') {
    redirect('/seller/dashboard')
  }
  redirect('/home')
}

export async function resendSignupOtp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const role = formData.get('role') as string

  await supabase.auth.resend({
    type: 'signup',
    email,
  })

  redirect(`/signup?verify=true&email=${encodeURIComponent(email)}&role=${role}&message=${encodeURIComponent('Yangi kod yuborildi')}`)
}

export async function signInWithGoogle() {
  const supabase = await createClient()
  const headersList = await headers()
  const origin = headersList.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    redirect('/login?error=' + encodeURIComponent(error.message))
  }

  if (data.url) {
    redirect(data.url)
  }
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const headersList = await headers()
  const origin = headersList.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/update-password`,
  })

  if (error) {
    redirect('/forgot-password?error=' + encodeURIComponent(error.message))
  }

  redirect('/forgot-password?message=' + encodeURIComponent("Parolni tiklash havolasi emailingizga yuborildi!"))
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  const password = formData.get('password') as string

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    redirect('/update-password?error=' + encodeURIComponent(error.message))
  }

  redirect('/login?message=' + encodeURIComponent("Parol muvaffaqiyatli yangilandi!"))
}
export async function logOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
