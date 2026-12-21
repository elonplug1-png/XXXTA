import {localClient} from './localAuth'
export const localOnly = !import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const client = url && key ? createClient(url, key) : localOnly ? localClient : null

const fields = ['name','age','gender','looking_for','denomination','relationship_goal',
  'faith_depth','interests','faith_statement','favorite_scripture','bio','city','onboarded']
const pick = data => Object.fromEntries(fields.filter(k => k in data).map(k => [k,data[k]]))
const photos = new Map()
export function profile(account) {
  if (!account) return null
  return {interests:[], ...pick(account.user_metadata || {}), id:account.id,
    email:account.email, photo_url:photos.get(account.id) || ''}
}
export async function saveProfile(data) {
  const {data:{user},error} = await client.auth.updateUser({data:pick(data)})
  if (error) throw error
  if (data.photo_url?.startsWith('blob:')) photos.set(user.id,data.photo_url)
  return profile(user)
}

