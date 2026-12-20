// Local design preview only. No credentials are saved or transmitted.
const email = 'demo@example.com'
const people = ['Sarah','David','Chloe'].map((name,i)=>({
  id:String(i+1),name,age:[24,27,26][i],photo_url:'/image'+(3+i)+'.jpg',
  city:'Lagos',denomination:'Baptist',faith_depth:'growing',interests:['Music','Travel'],favorite_scripture:'1 Corinthians 13:4'
}))
const demo = {...people[1],id:'preview',email,onboarded:true}
let user = demo
export async function preview(config) {
  const data = typeof config.data==='string' ? JSON.parse(config.data) : config.data
  const ok = data=>({data,status:200,statusText:'OK',headers:{},config})
  const fail = detail=>Promise.reject({response:{status:400,data:{detail}}})
  switch(config.url.split('?')[0]){
    case '/auth/login':
      if(data.email!==email || data.password!=='Preview123') return fail('Use the local demo account.')
      user=demo
      return ok({user,token:'local-preview'})
    case '/auth/signup':
      user={name:data.name,id:'signup',onboarded:false,interests:[]}
      return ok({token:'local-signup',user})
    case '/auth/me': return config.headers.Authorization==='Bearer local-signup' && user.id!=='signup' ? fail('Session ended') : ok(user)
    case '/profile/me': user={...user,...data}; return ok(user)
    case '/profile/discover': return ok(people.filter(p=>p.name!==user.name))
    case '/daily-verse': return ok({ref:'1 Corinthians 13:4',text:'Love is patient, love is kind.'})
    case '/streak/ping': return ok({streak:1})
    case '/swipe': return ok({matched:false})
    case '/churches': case '/matches': case '/prayers': return ok([])
    case '/upload':
      return ok({url:URL.createObjectURL(data.get('file'))})
    default: return fail('Unavailable in the local design preview.')
  }
}


