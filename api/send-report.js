export const config={runtime:'edge'};
const SU='https://qpgntyeqmfywdfpnsimm.supabase.co';
const SK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwZ250eWVxbWZ5d2RmcG5zaW1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIxMjY5NTcsImV4cCI6MjA5NzcwMjk1N30.r97ldLpXuaCL1XxG5J4yBppjPivH9GtRRsrnZ6WxnOg';
const RK='re_ZiyV5BMt_5V1hy4ZKw6UFahCQ1xKHc6ZM';
const TO='marco.ferrari@idntt.it';
export default async function handler(req){
try{
const res=await fetch(SU+'/rest/v1/hub_state?id=eq.1&select=data',{headers:{'apikey':SK,'Authorization':'Bearer '+SK}});
if(!res.ok)return new Response(JSON.stringify({ok:false,status:res.status,body:await res.text()}));
const rows=await res.json();
if(!rows.length)return new Response(JSON.stringify({ok:false,msg:'Nessuna riga in hub_state'}));
let S=rows[0].data;
if(typeof S==='string')try{S=JSON.parse(S);}catch(e){}
if(!S||!S.interventi)return new Response(JSON.stringify({ok:false,msg:'Dati non validi',type:typeof S,keys:S?Object.keys(S):[],raw:JSON.stringify(S).slice(0,200)}));
const TODAY=new Date().toISOString().slice(0,10);
const TOM=new Date(Date.now()+864e5).toISOString().slice(0,10);
const dd=d=>Math.round((new Date(d+'T00:00:00')-new Date(TODAY+'T00:00:00'))/864e5);
const fd=s=>s?new Date(s+'T00:00:00').toLocaleDateString('it-IT',{day:'2-digit',month:'short',year:'numeric'}):'';
const cats=S.cats||[];
const gc=id=>cats.find(c=>c.id===id)||{l:id,e:'🔧'};
const rl=S.alertRules||{intGiorniBefore:2,segGiorniAperta:3};
const iA=(S.interventi||[]).filter(i=>i.stato==='pianificato'&&i.data_inizio&&dd(i.data_inizio)>=0&&dd(i.data_inizio)<=rl.intGiorniBefore);
const iC=(S.interventi||[]).filter(i=>i.stato==='in_corso');
const sO=(S.segnalazioni||[]).filter(s=>s.stato!=='risolta');
const aT=(S.appuntamenti||[]).filter(a=>a.data===TODAY&&a.stato!=='completato');
const aM=(S.appuntamenti||[]).filter(a=>a.data===TOM&&a.stato!=='completato');
const eS=(S.eventi||[]).filter(e=>e.data_inizio&&dd(e.data_inizio)>=0&&dd(e.data_inizio)<=3);
const tot=iA.length+iC.length+sO.length+aT.length+aM.length+eS.length;
if(tot===0)return new Response(JSON.stringify({ok:true,msg:'Nessun alert, email non inviata',interventi:S.interventi.length,segnalazioni:S.segnalazioni.length}));
const ds=new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
let h='<div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto">';
h+='<div style="background:#0F1623;padding:20px 24px;border-radius:12px 12px 0 0"><div style="color:#fff;font-weight:700;font-size:18px">🏢 IDNTT HUB</div><div style="color:#6B7280;font-size:12px">Briefing — '+ds+'</div></div>';
h+='<div style="padding:24px;border:1px solid #E5E7EB;border-top:none;border-radius:0 0 12px 12px">';
const sec=(t,c,ico,items,render)=>{if(!items.length)return;h+='<div style="margin-bottom:20px"><div style="font-size:14px;font-weight:700;color:'+c+';margin-bottom:8px">'+ico+' '+t+' ('+items.length+')</div>';items.forEach(render);h+='</div>';};
const card=(bg,bc,title,sub)=>{h+='<div style="padding:10px 14px;background:'+bg+';border-left:3px solid '+bc+';border-radius:6px;margin-bottom:6px"><div style="font-weight:600">'+title+'</div><div style="font-size:12px;color:#6B7280">'+sub+'</div></div>';};
sec('APPUNTAMENTI OGGI','#14B8A6','🤝',aT,a=>card('#F0FDFA','#14B8A6',a.titolo,(a.ora||'')+(a.con_chi?' · '+a.con_chi:'')));
sec('INTERVENTI IN SCADENZA','#F59E0B','🔧',iA,i=>{const c=gc(i.categoria);const d=dd(i.data_inizio);card('#FFFBEB','#F59E0B',c.e+' '+i.titolo,(d===0?'OGGI':'Tra '+d+'gg')+' · '+fd(i.data_inizio)+(i.fornitore?' · '+i.fornitore:''));});
sec('IN CORSO','#0EA5E9','🔧',iC,i=>{const c=gc(i.categoria);card('#E0F2FE','#0EA5E9',c.e+' '+i.titolo,fd(i.data_inizio)+(i.fornitore?' · '+i.fornitore:''));});
sec('SEGNALAZIONI APERTE','#EF4444','⚠️',sO,s=>{const c=gc(s.categoria);const d=Math.abs(dd(s.data));card('#FEE2E2','#EF4444',c.e+' '+s.titolo,(s.stato==='aperta'?'Aperta':'In gestione')+' da '+d+'gg'+(s.zona?' · '+s.zona:''));});
sec('DOMANI','#6366F1','📅',aM,a=>card('#EEF2FF','#6366F1',a.titolo,(a.ora||'')+(a.con_chi?' · '+a.con_chi:'')));
sec('EVENTI PROSSIMI','#EC4899','🎉',eS,e=>{const d=dd(e.data_inizio);card('#FDF2F8','#EC4899',e.titolo,(d===0?'OGGI':d===1?'Domani':'Tra '+d+'gg')+' · '+fd(e.data_inizio)+(e.ora_inizio?' '+e.ora_inizio:''));});
h+='<div style="margin-top:20px;text-align:center"><a href="https://idntt-hub-facility.vercel.app" style="display:inline-block;padding:10px 24px;background:#00A896;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Apri IDNTT HUB</a></div>';
h+='<div style="text-align:center;margin-top:12px;font-size:11px;color:#9CA3AF">IDNTT HUB Facility Manager</div></div></div>';
const er=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':'Bearer '+RK,'Content-Type':'application/json'},body:JSON.stringify({from:'IDNTT HUB <onboarding@resend.dev>',to:[TO],subject:'🏢 Briefing IDNTT HUB — '+ds,html:h})});
const ed=await er.json();
return new Response(JSON.stringify({ok:er.ok,alerts:tot,email:ed}));
}catch(err){return new Response(JSON.stringify({ok:false,error:err.message}),{status:500});}
}
