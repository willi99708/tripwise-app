// Fixed read-only fallback for networks where direct Cloud Functions calls stall.
export default async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store");
  if(req.method!=="POST")return res.status(405).json({ok:false});
  const data=req.body?.initData;
  if(typeof data!=="string"||!data||data.length>32768)return res.status(400).json({ok:false});
  try {
    const upstream=await fetch("https://functions.yandexcloud.net/d4e3hpvr0lrijksc8i1r?action=list-trips",{
      method:"POST",headers:{"Content-Type":"application/json"},redirect:"error",
      body:JSON.stringify({initData:data}),signal:AbortSignal.timeout(8500)
    });
    const body=await upstream.json();
    if([401,403].includes(upstream.status)||body?.error==="invalid initData")
      return res.status(401).json({ok:false,error:"invalid initData"});
    if(!upstream.ok||!body?.ok||!Array.isArray(body.trips))return res.status(502).json({ok:false});
    return res.status(200).json({ok:true,trips:body.trips});
  }catch{return res.status(503).json({ok:false});}
}
