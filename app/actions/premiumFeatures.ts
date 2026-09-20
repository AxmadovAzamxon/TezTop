'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// --- SHOPPING LIST ---
export async function getShoppingList() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { items: [] }

  const { data, error } = await supabase
    .from('user_shopping_lists')
    .select('items')
    .eq('user_id', user.id)
    .single()

  if (error || !data) return { items: [] }
  return { items: data.items || [] }
}

export async function saveShoppingList(items: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('user_shopping_lists')
    .upsert(
      { user_id: user.id, items, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    )

  if (error) return { error: error.message }
  return { success: true }
}


// --- BUDGET OPTIMIZER ---
export async function getBudget() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { budget: 1500000, categoryId: 'all' }

  const { data, error } = await supabase
    .from('user_budgets')
    .select('budget_amount, category_id')
    .eq('user_id', user.id)
    .single()

  if (error || !data) return { budget: 1500000, categoryId: 'all' }
  return { budget: data.budget_amount, categoryId: data.category_id || 'all' }
}

export async function saveBudget(budgetAmount: number, categoryId: string | null) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('user_budgets')
    .upsert(
      { 
        user_id: user.id, 
        budget_amount: budgetAmount, 
        category_id: categoryId === 'all' ? null : categoryId,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id' }
    )

  if (error) return { error: error.message }
  return { success: true }
}


// --- CHAT HISTORY ---
export async function getChatHistory(sessionType: 'shopping' | 'business') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { messages: [] }

  const { data, error } = await supabase
    .from('ai_chat_history')
    .select('messages')
    .eq('user_id', user.id)
    .eq('session_type', sessionType)
    .single()

  if (error || !data) return { messages: [] }
  return { messages: data.messages || [] }
}

export async function saveChatHistory(sessionType: 'shopping' | 'business', messages: any[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('ai_chat_history')
    .upsert(
      { user_id: user.id, session_type: sessionType, messages, updated_at: new Date().toISOString() },
      { onConflict: 'user_id, session_type' }
    )

  if (error) return { error: error.message }
  return { success: true }
}
