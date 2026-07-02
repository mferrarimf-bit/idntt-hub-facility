export const config = { runtime: 'edge' };
const SUPA_URL='https://qpgntyeqmfywdfpnsimm.supabase.co';
const SUPA_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwZ250eWVxbWZ5d2RmcG5zaW1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIxMjY5NTcsImV4cCI6MjA5NzcwMjk1N30.r97ldLpXuaCL1XxG5J4yBppjPivH9GtRRsrnZ6WxnOg';
const RESEND_KEY='re_ZiyV5BMt_5V1hy4ZKw6UFahCQ1xKHc6ZM';
const TO_EMAIL='marco.ferrari@idntt.it';
export default async function handler(req){
  try{
    const res=await fetch(SUPA_URL+'/rest/v1/hub_state?id=eq.1&select=data',{headers:{'apikey':SUPA_KEY,'Authorization':'Bearer '+SUPA_KEY}});
    if(!res.ok)throw new Error('Supabase fetch failed');
    const rows=await res.json();
    if(!rows.length||!rows[0].data)return new Response(JSON.stringify({ok:false,msg:'No data'}));
    const S=rows[0].data;
    const TODAY=new Date().toISOString().slice(0,10);
    const TOMORROW=new Date(Date.now()+864e5).toISOString().slice(0,10);
    const daysDiff=d=>Math.round((new Date(d+'T00:00:00')-new Date(TODAY+'T00:00:00'))/864e5);
    const fdate=s=>s?new Date(s+'T00:00:00').toLocaleDateString('it-IT',{day:'2-digit',month:'short',year:'numeric'}):'—';
    const cats=S.cats||[];
    const gc=id=>cats.find(c=>c.id===id)||{l:id,e:'🔧',c:'#6B7280'};
    const rules=S.alertRules||{intGiorniBefore:2,segGiorniAperta:3};
    const intAlert=(S.interventi||[]).filter(i=>i.stato==='pianificato'&&i.data_inizio&&daysDiff(i.data_inizio)>=0&&daysDiff(i.data_inizio)<=rules.intGiorniBefore);
    const intCorso=(S.interventi||[]).filter(i=>i.stato==='in_corso');
    const segOpen=(S.segnalazioni||[]).filter(s=>s.stato!=='risolta');
    const appToday=(S.appuntamenti||[]).filter(a=>a.data===TODAY&&a.stato!=='completato');
    const appTomorrow=(S.appuntamenti||[]).filter(a=>a.data===TOMORROW&&a.stato!=='completato');
    const evSoon=(S.eventi||[]).filter(e=>e.data_inizio&&daysDiff(e.data_inizio)>=0&&daysDiff(e.data_inizio)<=3);
    const tot=intAlert.length+intCorso.length+segOpen.length+appToday.length+appTomorrow.length+evSoon.length;
    if(tot===0)return new Response(JSON.stringify({ok:true,msg:'No alerts'}));
    const ds=new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    let h='<div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto">';
    h+='<div style="background:#0F1623;padding:20px 24px;border-radius:12px 12px 0 0"><div style="color:#fff;font-weight:700;font-size:18px">🏢 IDNTT HUB</div><div style="color:#6B7280;font-size:12px">Briefing — '+ds+'</div></div>';
    h+='<div style="padding:24px;border:1px solid #E5E7EB;border-top:none;border-radius:0 0 12px 12px">';
    if(appToday.length>0){h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:#14B8A6;margin-bottom:8px">🤝 APPUNTAMENTI OGGI ('+appToday.length+')</div>';appToday.forEach(a=>{h+='<div style="padding:10px 14px;background:#F0FDFA;border-left:3px solid #14B8A6;border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+a.titolo+'</div><div style="font-size:12px;color:#6B7280">'+(a.ora?'🕐 '+a.ora:'')+(a.con_chi?' · '+a.con_chi:'')+'</div></div>';});h+='</div>';}
    if(intAlert.length>0){h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:#F59E0B;margin-bottom:8px">🔧 INTERVENTI IN SCADENZA ('+intAlert.length+')</div>';intAlert.forEach(i=>{const cat=gc(i.categoria);const dd=daysDiff(i.data_inizio);h+='<div style="padding:10px 14px;background:#FFFBEB;border-left:3px solid #F59E0B;border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+cat.e+' '+i.titolo+'</div><div style="font-size:12px;color:#6B7280">'+(dd===0?'⚠️ OGGI':'Tra '+dd+' giorn'+(dd===1?'o':'i'))+' · '+fdate(i.data_inizio)+(i.fornitore?' · '+i.fornitore:'')+'</div></div>';});h+='</div>';}
    if(intCorso.length>0){h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:#0EA5E9;margin-bottom:8px">🔧 IN CORSO ('+intCorso.length+')</div>';intCorso.forEach(i=>{const cat=gc(i.categoria);h+='<div style="padding:10px 14px;background:#E0F2FE;border-left:3px solid #0EA5E9;border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+cat.e+' '+i.titolo+'</div><div style="font-size:12px;color:#6B7280">'+fdate(i.data_inizio)+(i.fornitore?' · '+i.fornitore:'')+'</div></div>';});h+='</div>';}
    if(segOpen.length>0){h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:#EF4444;margin-bottom:8px">⚠️ SEGNALAZIONI APERTE ('+segOpen.length+')</div>';segOpen.forEach(s=>{const cat=gc(s.categoria);const dd=Math.abs(daysDiff(s.data));h+='<div style="padding:10px 14px;background:#FEE2E2;border-left:3px solid #EF4444;border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+cat.e+' '+s.titolo+'</div><div style="font-size:12px;color:#6B7280">'+(s.stato==='aperta'?'🔴 Aperta':'🟡 In gestione')+' da '+dd+'gg · '+(s.zona||'')+'</div></div>';});h+='</div>';}
    if(appTomorrow.length>0){h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:#6366F1;margin-bottom:8px">📅 DOMANI ('+appTomorrow.length+')</div>';appTomorrow.forEach(a=>{h+='<div style="padding:10px 14px;background:#EEF2FF;border-left:3px solid #6366F1;border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+a.titolo+'</div><div style="font-size:12px;color:#6B7280">'+(a.ora?'🕐 '+a.ora:'')+(a.con_chi?' · '+a.con_chi:'')+'</div></div>';});h+='</div>';}
    if(evSoon.length>0){h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:#EC4899;margin-bottom:8px">🎉 EVENTI PROSSIMI ('+evSoon.length+')</div>';evSoon.forEach(e=>{const dd=daysDiff(e.data_inizio);h+='<div style="padding:10px 14px;background:#FDF2F8;border-left:3px solid #EC4899;border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+e.titolo+'</div><div style="font-size:12px;color:#6B7280">'+(dd===0?'OGGI':dd===1?'Domani':'Tra '+dd+'gg')+' · '+fdate(e.data_inizio)+(e.ora_inizio?' · 🕐 '+e.ora_inizio:'')+'</div></div>';});h+='</div>';}
    h+='<div style="margin-top:20px;text-align:center"><a href="https://idntt-hub-facility.vercel.app" style="display:inline-block;padding:10px 24px;background:#00A896;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Apri IDNTT HUB →</a></div>';
    h+='<div style="text-align:center;margin-top:12px;font-size:11px;color:#9CA3AF">IDNTT HUB Facility Manager</div></div></div>';
    const emailRes=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':'Bearer '+RESEND_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:'IDNTT HUB <onboarding@resend.dev>',to:[TO_EMAIL],subject:'🏢 IDNTT HUB Briefing — '+ds,html:h})});
    const emailData=await emailRes.json();
    return new Response(JSON.stringify({ok:emailRes.ok,data:emailData,alerts:tot}));
  }catch(err){return new Response(JSON.stringify({ok:false,error:err.message}),{status:500});}
}
