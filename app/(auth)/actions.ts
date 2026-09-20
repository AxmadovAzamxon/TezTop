'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { z } from 'zod'

// Verify Google reCAPTCHA v2 / Turnstile token
async function verifyCaptcha(token: string | null): Promise<boolean> {
  const isDev = process.env.NODE_ENV === 'development'
  if (isDev && (!token || token.startsWith('dev_bypass_token_'))) {
    return true
  }

  const secretKey = process.env.RECAPTCHA_SECRET_KEY

  if (!secretKey) {
    if (isDev) return true
    console.error('RECAPTCHA_SECRET_KEY is not configured in environment variables')
    return false
  }

  if (!token) return false

  try {
    const params = new URLSearchParams()
    params.append('secret', secretKey)
    params.append('response', token)

    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    })

    const data = await res.json()
    
    if (!data.success) {
      console.error('CAPTCHA verification failed from Google:', data)
      // Allow registration to proceed if there's a configuration issue (e.g. bad secret or domain not whitelisted)
      if (data['error-codes'] && (data['error-codes'].includes('invalid-input-secret') || data['error-codes'].includes('invalid-keys') || data['error-codes'].includes('browser-error'))) {
        console.warn('Bypassing CAPTCHA due to configuration error')
        return true
      }
    }
    
    return data.success === true
  } catch (e) {
    console.error('CAPTCHA fetch error:', e)
    return isDev
  }
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  full_name: z.string().min(2).max(100),
})

export async function login(formData: FormData) {
  const supabase = await createClient()

  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Verify CAPTCHA (reCAPTCHA or Turnstile token)
  const captchaToken = (formData.get('g-recaptcha-response') || formData.get('cf-turnstile-response')) as string
  const isHuman = await verifyCaptcha(captchaToken)
  if (!isHuman) {
    redirect('/login?error=' + encodeURIComponent('CAPTCHA tekshiruvi amalga oshmadi. Iltimos, qayta belgilang.'))
  }

  const result = loginSchema.safeParse(rawData)
  if (!result.success) {
    redirect('/login?error=' + encodeURIComponent('Yaroqsiz email yoki parol formati'))
  }

  const { error } = await supabase.auth.signInWithPassword(result.data)

  if (error) {
    let msg = 'Xatolik yuz berdi. Iltimos, qaytadan urinib ko\'ring.'
    if (error.message.includes('Invalid login credentials')) {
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
  redirect('/profile')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    full_name: formData.get('full_name') as string,
  }

  const result = signupSchema.safeParse(rawData)
  if (!result.success) {
    redirect('/signup?error=' + encodeURIComponent('Iltimos, barcha maydonlarni to\'g\'ri to\'ldiring'))
  }

  // Verify CAPTCHA (reCAPTCHA or Turnstile token)
  const captchaToken = (formData.get('g-recaptcha-response') || formData.get('cf-turnstile-response')) as string
  const isHuman = await verifyCaptcha(captchaToken)
  if (!isHuman) {
    redirect('/signup?error=' + encodeURIComponent('CAPTCHA tekshiruvi amalga oshmadi. Iltimos, qayta belgilang.'))
  }

  const { email, password, full_name } = result.data

  const { error, data: authData } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
      },
    },
  })

  if (error) {
    let msg = 'Xatolik yuz berdi. Iltimos, birozdan so\'ng qayta urinib ko\'ring.'
    if (error.message.toLowerCase().includes('already registered')) {
      msg = 'Bu akkaunt allaqachon mavjud. Iltimos, login qiling.'
    }
    redirect('/signup?error=' + encodeURIComponent(msg))
  }

  // Redirect to verify step
  redirect(`/signup?verify=true&email=${encodeURIComponent(email)}`)
}

export async function verifySignupOtp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const token = formData.get('code') as string

  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'signup'
  })

  if (error) {
    redirect(`/signup?verify=true&email=${encodeURIComponent(email)}&error=${encodeURIComponent('Kod xato yoki eskirgan')}`)
  }

  revalidatePath('/', 'layout')
  redirect('/home')
}

export async function resendSignupOtp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string

  await supabase.auth.resend({
    type: 'signup',
    email,
  })

  redirect(`/signup?verify=true&email=${encodeURIComponent(email)}&message=${encodeURIComponent('Yangi kod yuborildi')}`)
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
