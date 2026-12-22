import {saveProfile} from './supabase'
const people = ['Sarah','David','Chloe'].map((name,i)=>({
  id:String(i+1),name,age:[24,27,26][i],photo_url:'/image'+(3+i)+'.jpg',
  city:['New York, NY, USA','Austin, TX, USA','Los Angeles, CA, USA'][i],denomination:'Baptist',faith_depth:'growing',interests:['Music','Travel'],favorite_scripture:'1 Corinthians 13:4'
}))
export async function preview(config) {
  const data = typeof config.data==='string' ? JSON.parse(config.data) : config.data
  const ok = data=>({data,status:200,statusText:'OK',headers:{},config})
  const fail = detail=>Promise.reject({response:{status:400,data:{detail}}})
  switch(config.url.split('?')[0]){
    case '/profile/me': return ok(await saveProfile(data))
    case '/profile/discover': return ok(people)
    case '/daily-verse': return ok({ref:'1 Corinthians 13:4',text:'Love is patient, love is kind.'})
    case '/streak/ping': return ok({streak:1})
    case '/swipe': return ok({matched:false})
    case '/churches': case '/matches': case '/prayers': return ok([])
    case '/upload':
      return ok({url:URL.createObjectURL(data.get('file'))})
    default: return fail('Unavailable in the local design preview.')
  }
}


