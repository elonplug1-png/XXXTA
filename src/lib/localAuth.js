const sessionKey = 'xxxta.preview.session'
const key = email => 'xxxta.preview.account.' + email.trim().toLowerCase()
const read = id => JSON.parse(localStorage.getItem(id) || 'null')
const current = () => {
  const id = localStorage.getItem(sessionKey)
  return id?.startsWith('xxxta.preview.account.') ? read(id) : null
}
const listeners = new Set()
function notify(){
  const user = current()?.user
  for(const fn of listeners) fn(user?'SIGNED_IN':'SIGNED_OUT',user?{user}:null)
}
async function derive(password,salt){
  const encode = value => new TextEncoder().encode(value)
  const material = await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits'])
  const bytes = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode(salt),iterations:600000},material,256)
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
function start(id,user){
  localStorage.setItem(sessionKey,id)
  notify()
  return {data:{session:{user}}}
}
export const localClient = {auth:{
  onAuthStateChange(fn){
    listeners.add(fn)
    window.addEventListener('storage',notify)
    notify()
    return {data:{subscription:{unsubscribe(){
      listeners.delete(fn)
      window.removeEventListener('storage',notify)
    }}}}
  },
  async signUp({email,password,options}){
    const id=key(email)
    const salt=crypto.randomUUID()
    const verifier=await derive(password,salt)
    if(read(id)) throw Error('This email already has a local account. Please sign in.')
    const user={email,id:crypto.randomUUID(),user_metadata:options.data}
    localStorage.setItem(id,JSON.stringify({user,salt,verifier}))
    return start(id,user)
  },
  async signInWithPassword({email,password}){
    const account=read(key(email))
    if(!account || await derive(password,account.salt)!==account.verifier)
      throw Error('Incorrect email or password for this browser.')
    return start(key(email),account.user)
  },
  async updateUser({data}){
    const account=current()
    if(!account) throw Error('Please sign in again.')
    Object.assign(account.user.user_metadata,data)
    localStorage.setItem(key(account.user.email),JSON.stringify(account))
    notify()
    return {data:{user:account.user}}
  },
  async getUser(){return {data:{user:current()?.user}}},
  async signOut(){localStorage.removeItem(sessionKey);notify();return {}}
}}
