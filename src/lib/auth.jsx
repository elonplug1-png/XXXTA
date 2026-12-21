import { createContext, useContext, useEffect, useState } from 'react'
import { client, profile } from './supabase'
import { toast } from 'sonner'

const AuthContext = createContext(null)
function auth() {
  if (!client) throw new Error('Sign-in is unavailable until Supabase is configured.')
  return client.auth
}

export function AuthProvider({children}) {
  const [user,setUser] = useState(null)
  const [loading,setLoading] = useState(Boolean(client))
  useEffect(()=>{
    localStorage.removeItem('xxxta_token')
    if (!client) return
    const {data:{subscription}} = client.auth.onAuthStateChange((event,session)=>{
      setUser(profile(session?.user))
      setLoading(false)
    })
    return ()=>subscription.unsubscribe()
  },[])
  async function authenticate(request) {
    const {data,error} = await request
    if (error) throw error
    if (!data.session) return null
    const next = profile(data.session.user)
    setUser(next)
    return next
  }
  const login = (email,password)=>authenticate(auth().signInWithPassword({email:email.trim(),password}))
  const signup = (email,password,name)=>authenticate(auth().signUp({
    email:email.trim(),password,options:{data:{name:name.trim()},emailRedirectTo:window.location.origin+'/app'}
  }))
  async function logout(){
    const {error}=await auth().signOut({scope:'local'})
    if(error) return toast.error(error.message)
    window.location.replace('/')
  }
  async function refresh(){
    const {data,error}=await auth().getUser()
    if(!error) setUser(profile(data.user))
  }
  return <AuthContext.Provider value={{user,setUser,loading,login,signup,logout,refresh}}>{children}</AuthContext.Provider>
}
export const useAuth = ()=>useContext(AuthContext)
