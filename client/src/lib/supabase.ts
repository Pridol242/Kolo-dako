import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Use demo values if not configured yet
const defaultUrl = 'https://demo.supabase.co'
const defaultKey = 'demo_key_replace_with_your_actual_key'

const finalUrl = supabaseUrl || defaultUrl
const finalKey = supabaseAnonKey || defaultKey

console.log('Supabase config:', { url: finalUrl, hasKey: !!finalKey })

export const supabase = createClient(finalUrl, finalKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Auth helper functions
export const signInWithGoogle = async () => {
  try {
    if (finalUrl === defaultUrl) {
      throw new Error('Supabase non configuré. Veuillez configurer vos clés Supabase.');
    }
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/app`
      }
    })
    return { data, error }
  } catch (error) {
    return { data: null, error: error as any }
  }
}

export const signInWithPhone = async (phone: string) => {
  try {
    if (finalUrl === defaultUrl) {
      throw new Error('Supabase non configuré. Veuillez configurer vos clés Supabase.');
    }
    
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        shouldCreateUser: true
      }
    })
    return { data, error }
  } catch (error) {
    return { data: null, error: error as any }
  }
}

export const verifyOtp = async (phone: string, token: string) => {
  try {
    if (finalUrl === defaultUrl) {
      throw new Error('Supabase non configuré. Veuillez configurer vos clés Supabase.');
    }
    
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms'
    })
    return { data, error }
  } catch (error) {
    return { data: null, error: error as any }
  }
}

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    return { error }
  } catch (error) {
    return { error: error as any }
  }
}

export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  } catch (error) {
    return { user: null, error: error as any }
  }
}