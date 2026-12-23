/* 跑酷工作坊：資料在 Supabase（ws_workshops、ws_signups），登入後才讀得到。這份程式不含任何學員資料。 */
{
const SB_URL='https://xzjgaghdhgcumsxgnvuk.supabase.co',SB_KEY='sb_publishable_LLErKKVrhM_UwKO_dFnZqw_T5KdrgdG',VER='1.0',FORM='https://forms.gle/AdueV6Y39nncjjMU7';
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),clone=o=>JSON.parse(JSON.stringify(o));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let sb,W=[],G=[],link=null,cur=null,tab=0,loaded=false,stale=false,logView='s',shoot=false,q='',chan;const open=new Set();
const w=()=>W.find(x=>x.id==cur),say=t=>$('save').textContent=t;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dstr=(d,y)=>{const m=/^(\d+)-(\d+)-(\d+)/.exec(d||'');return m?`${y?m[1]+'/':''}${+m[2]}/${+m[3]}（${'日一二三四五六'[new Date(+m[1],m[2]-1,+m[3]).getDay()]}）`:''};
const people=id=>G.filter(s=>s.workshop_id==id&&!s.hidden).sort((a,b)=>a.submitted_at<b.submitted_at?-1:1);
const amt=(s,x)=>s.amount??(s.is_student==null?null:s.is_student?x.fee_student:x.fee),money=n=>Number(n).toLocaleString('en-US');
const link1=u=>/^https:\/\//.test(u||'')?u:'';
let tt;function toast(t,label,fn){const e=$('toast');e.innerHTML='<span></span>';e.firstChild.textContent=t;if(fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{e.hidden=true;fn()};e.append(b)}e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,fn?8000:3500)}
async function copy(t,b){try{await navigator.clipboard.writeText(t);const o=b.textContent;b.textContent='已複製';setTimeout(()=>b.textContent=o,1800)}catch{toast('複製失敗，請長按文字自己選取')}}

/* 儲存：先改畫面，排進佇列再送。沒網路時留在手機，連上後自動補送 */
let Q=store.get('ws-queue')||[],ft,flushing=false;
function patch(t,id,p){const o=(t=='ws_workshops'?W:G).find(x=>x.id==id);if(!o)return;Object.assign(o,p);const e=Q.find(x=>x.t==t&&x.id==id&&!x.busy);e?Object.assign(e.p,p):Q.push({t,id,p:clone(p)});store.set('ws-queue',Q);say('儲存中…');clearTimeout(ft);ft=setTimeout(flush,500)}
async function flush(){if(flushing||!sb)return;flushing=true;let bad=false;
 while(Q.length){const e=Q[0];e.busy=1;let r;try{r=await sb.from(e.t).update(e.p).eq('id',e.id).select('id')}catch(x){r={error:x}}
  if(r.error){delete e.busy;const perm=r.error.code&&/^(22|23|42)/.test(r.error.code);if(perm){Q.shift();store.set('ws-queue',Q);toast('有一筆資料格式不對，沒有存到');load();continue}bad=true;break}
  Q.shift();store.set('ws-queue',Q)}
 flushing=false;if(bad){say('沒有網路，先存在手機，連上後會補送');clearTimeout(ft);ft=setTimeout(flush,15000)}else say('已儲存')}
addEventListener('online',flush);
async function load(){try{const [a,b,c]=await Promise.all([sb.from('ws_workshops').select('*').limit(1000),sb.from('ws_signups').select('*').limit(5000),sb.from('ws_links').select('created_at,last_seen,last_count').maybeSingle()]);
  if(a.error||b.error||c.error)throw a.error||b.error||c.error;W=a.data;G=b.data;link=c.data;for(const e of Q){const o=(e.t=='ws_workshops'?W:G).find(x=>x.id==e.id);if(o)Object.assign(o,e.p)}
  W.sort((x,y)=>(y.date||'9999')<(x.date||'9999')?-1:1);
  if(!w()){const up=W.filter(x=>x.date&&x.date>=today()&&x.status!='cancelled').pop();cur=(up||W[0])?.id||null}
  if(!loaded){loaded=true;say('')}typing()?stale=true:render();if(Q.length)flush()}catch(e){console.warn(e);say(loaded?'目前離線，顯示上次的內容':'讀不到資料，請確認網路後重新打開')}}
let lt;const later=()=>{clearTimeout(lt);lt=setTimeout(()=>typing()?stale=true:render(),300)}; /* 等手指離開再重畫，不然那一下點擊會落空 */
const typing=()=>$('dlg').open||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)&&document.activeElement.type!='checkbox'&&!!document.activeElement.closest('#app');
document.addEventListener('focusout',()=>setTimeout(()=>{if(stale&&!typing())render()},300));

/* 名單 */
function vList(){const x=w();if(!x)return '<h2>還沒有場次</h2><p>到「課綱」開一場新的工作坊。</p>';
 const L=people(cur),A=L.map(s=>amt(s,x)),unk=A.filter(a=>a==null).length,paid=L.filter(s=>s.paid),got=paid.reduce((n,s)=>n+(amt(s,x)||0),0),by={};paid.forEach(s=>by[s.pay_method||'未註明']=(by[s.pay_method||'未註明']||0)+(amt(s,x)||0));
 const lost=G.filter(s=>!s.workshop_id&&!s.hidden);
 return `<div class="big"><div><b>${L.length}${x.cap?`<i>／${E(x.cap)}</i>`:''}</b><small>報名</small></div><div><b>${L.filter(s=>s.attended).length}</b><small>已到</small></div><div><b>${money(got)}<i>／${money(A.reduce((n,a)=>n+(a||0),0))}</i></b><small>已收／應收${unk?`（${unk} 人未確認身分）`:''}</small></div></div>
 ${Object.keys(by).length?`<p class="soft">${Object.entries(by).map(([k,v])=>E(k)+' '+money(v)).join('，')}</p>`:''}
 ${link?.last_seen?'':'<p class="soft">還沒連上報名表單。到右上角「設定」連接，之後有人報名就會自動出現。</p>'}
 ${L.map(s=>person(s,x)).join('')||'<p>這場還沒有報名資料。</p>'}
 <div class="row"><button data-a="addp">手動加人</button><button data-a="reload">重新整理</button></div>
 ${lost.length?`<h2>還沒分到場次的報名（${lost.length}）</h2><p class="soft">報名時還沒有對應的場次。開好新場次後會自動歸進去，也可以自己指定。</p>${lost.map(s=>person(s,x)).join('')}`:''}`}
function person(s,x){const a=amt(s,x),bad=s.health&&!/^(良好|無|沒有)[。！!]?$/.test(s.health.trim()),o=open.has(s.id);
 return `<article class="per" data-s="${E(s.id)}"><div class="r"><button class="nm" data-a="open" aria-expanded="${o}"><b>${E(s.name)}</b><span>${s.is_student==null?'身分未確認':s.is_student?'學生':'社會人士'}${a!=null?' '+money(a):''}${s.first_time?'，第一次':''}</span></button>
 <button class="tg" data-a="att" aria-pressed="${s.attended}">到</button><button class="tg" data-a="pay" aria-pressed="${s.paid}">付</button></div>
 ${bad?`<p class="al">健康：${E(s.health)}</p>`:''}${s.question?`<p class="soft">想問：${E(s.question)}</p>`:''}
 ${s.is_student==null&&s.amount==null?'<div class="seg"><button data-a="stu">學生</button><button data-a="adu">社會人士</button></div>':''}
 ${s.paid?`<div class="seg">${['現金','轉帳','LINE Pay'].map(m=>`<button class="tg" data-a="m" data-v="${m}" aria-pressed="${s.pay_method==m}">${m}</button>`).join('')}</div>`:''}
 ${o?`<div class="more"><label>姓名<input data-g="name" value="${E(s.name)}"></label><label>金額（空白＝照身分）<input data-g="amount" inputmode="numeric" value="${E(s.amount??'')}"></label>
 <label>身分<select data-g="is_student"><option value="">未確認</option><option value="1"${s.is_student===true?' selected':''}>學生</option><option value="0"${s.is_student===false?' selected':''}>社會人士</option></select></label>
 <label>場次<select data-g="workshop_id"><option value="">未分配</option>${W.map(z=>`<option value="${E(z.id)}"${z.id==s.workshop_id?' selected':''}>${E(wname(z))}</option>`).join('')}</select></label><button data-a="rm">請假／移除</button></div>`:''}</article>`}
const wname=x=>`${dstr(x.date,x.date?.slice(0,4)!=today().slice(0,4))||'未定日期'} ${x.topic||'未定主題'}${x.level!='混合'?' '+x.level:''}`;

/* 課綱與公告 */
const place=x=>`地點：${x.place||'（待填）'}${link1(x.map_url)?'\n'+x.map_url:''}`;
function posts(x){const m=+(x.date||today()).slice(5,7),wx=m>=6&&m<=9?'夏天天氣炎熱，請備好充足水分':m>=11||m<=3?'天氣較冷，請帶保暖外套和足夠的水':'請自備水壺，水要帶夠',info=`【報名資訊】\n時間：${dstr(x.date)||'（待填）'}${x.time}\n${place(x)}\n${x.cap?`報名上限：${x.cap}人\n`:''}`,lv=x.level!='混合'?`（${x.level}班）`:'';
 return [['兩週前',`大家好\n【金牌特務 - 跑酷大師工作坊】\n${m}月的跑酷工作坊來啦！\n本期工作坊主題是 — ${x.topic||'（待填）'}${lv}\n\n${x.intro?x.intro+'\n\n':''}${info}費用：$${x.fee}（學生 $${x.fee_student}）\n報名連結：\n${FORM}\n\n如有任何問題都能詢問喔～`],
 ['七天前',`下週就是跑酷工作坊囉～\n本期工作坊主題是 — ${x.topic||'（待填）'}${lv}\n\n有興趣的朋友\n歡迎一起來變強\n\n${info}報名連結：\n${FORM}`],
 ['三天前',`3天後就是工作坊囉\n請有報名的朋友們\n要注意以下事項\n\n1. ${wx}\n2. 課程於整點開始，請儘量不要遲到\n3. 如遇下雨，我會提前公佈是否${x.rain?'轉雨備場或':''}延期\n4. 請穿著運動服裝、運動鞋\n\n🔹時間：${dstr(x.date)||'（待填）'}${x.time}\n🔹${place(x)}${x.rain?'\n🔹雨備場：'+x.rain:''}\n🔹還有名額，報名連結\n${FORM}`]]}
function vPlan(){const x=w(),n='<button class="main" data-a="neww">開新場次</button>';if(!x)return n;const f=(k,t,y='text',c='')=>`<label class="${c}">${t}<input data-w="${k}" type="${y}" value="${E(x[k])}"></label>`,num=(k,t)=>`<label>${t}<input data-w="${k}" inputmode="numeric" value="${E(x[k])}"></label>`,miss=[['topic','主題'],['date','日期'],['place','地點']].filter(([k])=>!x[k]).map(a=>a[1]);
 const old=W.filter(z=>z.id!=cur&&z.outline);
 return `<div class="row" style="margin:0 0 20px">${n}<button data-a="delw">刪除這場</button></div>
 <div class="grid">${f('topic','主題')}<label>班別<select data-w="level">${['混合','初階','進階'].map(l=>`<option${l==x.level?' selected':''}>${l}</option>`).join('')}</select></label>${f('date','日期','date')}${f('time','時間')}${f('place','地點')}${f('map_url','地圖連結','url')}${num('fee','社會人士')}${num('fee_student','學生')}${num('cap','人數上限')}<label>狀態<select data-w="status">${[['planned','準備中'],['done','已結束'],['cancelled','已取消']].map(([v,t])=>`<option value="${v}"${v==x.status?' selected':''}>${t}</option>`).join('')}</select></label>${f('rain','雨備場（沒有就留白）','text','f')}</div>
 <h2>課綱</h2><textarea data-w="outline" rows="8" aria-label="課綱" placeholder="熱身、動作 1、動作 2……">${E(x.outline)}</textarea>
 ${old.length?`<label style="margin-top:10px">加入以前的課綱<select id="oldo"><option value="">選一場，內容會接在下面</option>${old.map(z=>`<option value="${E(z.id)}">${E(wname(z))}</option>`).join('')}</select></label>`:''}
 <h2>公告</h2><label>這期重點（會放進第一則）<textarea data-w="intro" rows="3">${E(x.intro)}</textarea></label>
 <p class="soft">日期、地點、天氣提醒會照上面的資料換。@All 要在 LINE 裡自己選。${miss.length?`<b>還缺：${miss.join('、')}</b>`:''}</p>
 <div id="posts">${postHTML(x)}</div>
 <h2>課後檢討</h2><textarea data-w="review" rows="3" aria-label="課後檢討" placeholder="下次要留的一件事、要改的一件事">${E(x.review)}</textarea>
 <label style="margin-top:10px">備註<textarea data-w="note" rows="2">${E(x.note)}</textarea></label>`}
const postHTML=x=>posts(x).map(([t,c],i)=>`<details class="post"><summary>${t}</summary><pre>${E(c)}</pre><button data-a="cp" data-v="${i}">複製這則</button></details>`).join('');

/* 影片企劃 */
const FR=['遠景（人小、看場地）','全身','半身','特寫（手或腳）'],AN=['平視側面','正面朝鏡頭','低角度往上','跟拍'],SR=['現場拍','用舊素材'];
const T=[['最帥的一招',2,1,2,0,'當期最帥的一招，直接從起跳開始，不要助跑','{主題} 工作坊來了',6,'身體熱了再拍，留到最後'],['常見錯誤',4,1,0,0,'同一招故意做錯：落地不穩、手撐太近','你是不是也卡在這？',5,'錯誤要明顯，但選安全的錯法'],['動作 1',3,1,0,0,'第一個動作，完整做一次','動作名＋一個重點',2,'鏡頭固定，前後各多錄 2 秒'],['動作 2',3,1,0,0,'第二個動作，跟動作 1 換一個方向','動作名＋一個重點',3,'鏡頭固定，前後各多錄 2 秒'],['動作 3',4,3,0,0,'第三個動作，拍手或腳的細節','動作名＋一個重點',4,'靠近拍，看得到接觸點'],['場地',4,0,3,0,'場地全景，你從鏡頭旁走進去','{地點}',1,'一到現場就拍，順便場勘'],['報名資訊',5,0,1,1,'上次的大合照或上課畫面','{日期} {時間}\n限 {人數} 人，報名看群組連結',7,'公開前先確認入鏡的人同意，未成年要家長同意']];
const fresh=()=>({shots:T.map(a=>({id:uid(),role:a[0],sec:a[1],frame:a[2],angle:a[3],src:a[4],what:a[5],cap:a[6],ord:a[7],note:a[8],done:false}))});
const fill=(s,x)=>String(s||'').replace(/{(主題|日期|時間|地點|人數)}/g,(_,k)=>({主題:x.topic,日期:dstr(x.date),時間:x.time,地點:x.place,人數:x.cap})[k]||k);
const shots=()=>w()?.video?.shots||[],byOrd=()=>[...shots()].sort((a,b)=>a.ord-b.ord),saveV=()=>patch('ws_workshops',cur,{video:w().video});
function sketch(s,x){const k=[.42,.95,1.75,3][s.frame]??1,gy=[128,136,190][s.frame]??136,low=s.angle==2,lines=fill(s.cap,x).split('\n').flatMap(l=>l.match(/.{1,9}/gu)||[]).slice(0,3);
 const act=s.angle==1?'<circle cx="0" cy="-62" r="7" fill="#14233d" stroke="none"/><path d="M0-54V-28M0-48-15-34M0-48 15-34M0-28-8 0M0-28 8 0"/>':'<circle cx="10" cy="-60" r="7" fill="#14233d" stroke="none"/><path d="M7-53-3-30M5-48 24-52M4-46-14-56M-3-30 16-22 12-6M-3-30-18-20-30-24"/>';
 const g=s.frame==3?'<path d="M-4 150C20 128 24 108 26 84L52 84C50 108 54 124 84 128V150Z" fill="#14233d"/>':`<g transform="translate(45 ${gy}) scale(${k})" stroke="#14233d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">${act}</g>`;
 return `<svg viewBox="0 0 90 160" role="img" aria-label="${E(FR[s.frame])}，${E(AN[s.angle])}"><rect width="90" height="160" fill="${s.src?'#b9c3d4':'#e7dfca'}"/><path d="${low?'M0 160V70L90 118V160Z':'M0 160V112H90V160Z'}" fill="${s.src?'#94a2ba':'#c9bd9f'}"/><path d="${low?'M58 101V20H90V118Z':'M62 112V74H90V112Z'}" fill="${s.src?'#7e8da8':'#a89c7f'}"/>${g}${s.angle==3?'<path d="M8 150H38M30 144l8 6-8 6" stroke="#c8201f" stroke-width="3" fill="none"/>':''}${lines.map((l,i)=>{const y=20+i*13,z=Math.min(86,[...l].reduce((a,c)=>a+(c.charCodeAt(0)>255?9:5.2),6));return `<rect x="${45-z/2}" y="${y-10}" width="${z}" height="13" fill="#101c30"/><text x="45" y="${y}" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">${E(l)}</text>`}).join('')}</svg>`}
const opt=(a,v)=>a.map((t,i)=>`<option value="${i}"${i==v?' selected':''}>${t}</option>`).join('');
const strip=()=>shots().map((s,i)=>`<button data-a="go" data-v="${E(s.id)}" class="${s.src==1?'old':''}" style="flex:${Math.max(.5,+s.sec||0)} 1 0" aria-label="第 ${i+1} 顆 ${E(s.role)}"><b>${i+1}</b>${E(s.sec)}s</button>`).join('');
const vsum=()=>{const t=shots().reduce((a,s)=>a+(+s.sec||0),0);return `共 ${t} 秒，現場要拍 ${shots().filter(s=>s.src!=1).length} 顆${t>30?'。超過 30 秒，建議刪一段':''}`};
function vVideo(){const x=w();if(!x)return '';if(!x.video)return '<h2>這場還沒有影片企劃</h2><p>先帶入 25 秒公式：最帥一招、常見錯誤、三個動作、場地、報名資訊，再改成這期的內容。</p><button class="main" data-a="newv">帶入公式</button>';
 const head=`<div id="strip">${strip()}</div><p class="soft" id="vsum">${vsum()}</p><div class="seg"><button class="tg" data-a="vw" data-v="0" aria-pressed="${!shoot}">企劃</button><button class="tg" data-a="vw" data-v="1" aria-pressed="${shoot}">拍攝單</button></div>`;
 if(shoot){const L=byOrd().filter(s=>s.src!=1);return head+`<p>已拍 ${L.filter(s=>s.done).length}／${L.length} 顆。每顆最多 3 次，上限 40 分鐘。</p>`+L.map((s,i)=>`<div class="take${s.done?' ok':''}" data-h="${E(s.id)}"><input type="checkbox" data-k="done" aria-label="${E(s.role)} 拍好了"${s.done?' checked':''}>${sketch(s,x)}<div class="t"><b>${E(s.role)}</b><p>${E(s.what)}</p><p class="soft">${E(FR[s.frame])}，${E(AN[s.angle])}，成片用 ${E(s.sec)} 秒</p><p class="soft">${E(s.note)}</p></div><div class="mv"><button data-a="oup" aria-label="提早拍"${i?'':' disabled'}>↑</button><button data-a="odn" aria-label="晚點拍"${i<L.length-1?'':' disabled'}>↓</button></div></div>`).join('')}
 return head+`<p class="soft">字幕裡的 {主題}、{日期}、{時間}、{地點}、{人數} 會自動帶入這場的資料。</p>`+shots().map((s,i,a)=>`<article class="shot" id="h-${E(s.id)}" data-h="${E(s.id)}"><div class="pic">${sketch(s,x)}</div><div class="side"><div class="hd"><span>${i+1}</span><input data-k="role" aria-label="鏡頭名稱" value="${E(s.role)}"></div><div class="sec"><button data-a="less" aria-label="少 1 秒">−</button><input data-k="sec" inputmode="decimal" value="${E(s.sec)}" aria-label="秒數"><button data-a="plus" aria-label="多 1 秒">＋</button></div><select data-k="frame" aria-label="人在畫面多大">${opt(FR,s.frame)}</select><select data-k="angle" aria-label="鏡頭角度">${opt(AN,s.angle)}</select></div>
 <label class="w">畫面拍什麼<textarea data-k="what" rows="2">${E(s.what)}</textarea></label><label class="w">字幕<textarea data-k="cap" rows="2">${E(s.cap)}</textarea></label><label class="w">拍攝提醒<input data-k="note" value="${E(s.note)}"></label><label class="w">素材來源<select data-k="src">${opt(SR,s.src)}</select></label><div class="w seg"><button data-a="up"${i?'':' disabled'}>往前移</button><button data-a="dn"${i<a.length-1?'':' disabled'}>往後移</button><button data-a="rmh">刪除</button></div></article>`).join('')+'<div class="row"><button class="main" data-a="addh">加一顆鏡頭</button><button data-a="delv">清掉這份企劃</button></div>'}

/* 紀錄 */
function vLog(){const seg=`<div class="seg" style="margin:0 0 14px"><button class="tg" data-a="lv" data-v="s" aria-pressed="${logView=='s'}">場次</button><button class="tg" data-a="lv" data-v="p" aria-pressed="${logView=='p'}">學員</button></div>`;
 if(logView=='p')return seg+`<label>找學員<input id="q" value="${E(q)}" autocomplete="off"></label><div id="plist">${students()}</div>`;
 const Y={};W.forEach(x=>(Y[x.date?.slice(0,4)||'未定']??=[]).push(x));
 return seg+Object.keys(Y).sort((a,b)=>a<b?1:-1).map(y=>{const L=Y[y],c=L.filter(x=>x.status=='cancelled').length;return `<h2>${y}，${L.length} 場${c?`（取消 ${c}）`:''}</h2>`+L.map(x=>{const P=people(x.id),g=P.filter(s=>s.paid).reduce((n,s)=>n+(amt(s,x)||0),0);return `<button class="ev${x.status=='cancelled'?' x':''}" data-a="pick" data-v="${E(x.id)}"><i>${x.date?+x.date.slice(5,7)+'/'+ +x.date.slice(8):'—'}</i><span><b>${E(x.topic||'未定主題')}</b>${x.level!='混合'?' '+x.level:''}<small>${E(x.place)}${x.status=='cancelled'?'，已取消':x.status=='planned'?'，準備中':''}</small></span><em>${P.length?P.length+' 人':''}${g?`<small>${money(g)}</small>`:''}</em></button>`}).join('')}).join('')}
function students(){const M={};for(const s of G){if(s.hidden)continue;const x=W.find(z=>z.id==s.workshop_id);if(!x||x.status=='cancelled')continue;const k=s.name.trim().toLowerCase(),o=M[k]??={n:s.name.trim(),d:new Set,l:''};o.d.add(x.id);if((x.date||'')>o.l)o.l=x.date||''}
 const L=Object.values(M).filter(o=>o.n.toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>b.d.size-a.d.size||(a.l<b.l?1:-1));
 return `<p class="soft">${L.length} 人。次數是報名次數；同一人用不同名字報名會分開算。</p>`+(L.map(o=>`<div class="ev"><i>${o.d.size}</i><span><b>${E(o.n)}</b><small>最近一次 ${dstr(o.l,1)}</small></span></div>`).join('')||'<p>沒有符合的學員。</p>')}

const views=[vList,vPlan,vVideo,vLog],secs=()=>[...$('pager').children];
function render(only){stale=false;$('which').innerHTML=W.map(x=>`<option value="${E(x.id)}"${x.id==cur?' selected':''}>${E(wname(x))}</option>`).join('')||'<option>還沒有場次</option>';
 secs().forEach((s,i)=>{if(only!=null&&only!=i)return;const y=s.scrollTop,op=[...s.querySelectorAll('details')].map(d=>d.open);s.firstElementChild.innerHTML=views[i]();s.querySelectorAll('details').forEach((d,n)=>d.open=!!op[n]);s.scrollTop=y});mark()}
const mark=()=>document.querySelectorAll('#tabs button').forEach((b,i)=>i==tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
const goTab=(i,sm=true)=>{tab=i;mark();$('pager').scrollTo({left:i*$('pager').clientWidth,behavior:sm&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})};
$('pager').addEventListener('scroll',()=>{const p=$('pager'),i=Math.round(p.scrollLeft/p.clientWidth);if(i!=tab&&Math.abs(p.scrollLeft-i*p.clientWidth)<p.clientWidth*.2){tab=i;mark()}});
addEventListener('resize',()=>goTab(tab,false));
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b)goTab(+b.dataset.tab)};
$('which').onchange=e=>{cur=e.target.value;e.target.blur();render()};

/* 表單連線 */
const script=t=>`// 跑酷工作坊：把表單報名傳到 App。只傳姓名、學生身分、是否第一次、提問，和最近 60 天的健康狀況。
const API='${SB_URL}/rest/v1/rpc/ws_ingest', KEY='${SB_KEY}', TOKEN='${t}';
function setup() { // 只要執行一次
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sync').forForm(FormApp.getActiveForm()).onFormSubmit().create();
  ScriptApp.newTrigger('sync').timeBased().everyHours(1).create();
  send(0);
}
function sync() { send(Date.now() - 14 * 864e5); }
function send(since) {
  const form = FormApp.getActiveForm();
  const names = form.getItems().filter(i => /姓名/.test(i.getTitle())).map(i => i.getId());
  const list = since ? form.getResponses(new Date(since)) : form.getResponses();
  const rows = list.map(r => {
    const o = { key: r.getId(), at: r.getTimestamp().toISOString(), sec: 0, name: '', student: null, first: null, health: '', question: '' };
    r.getItemResponses().forEach(a => {
      const t = a.getItem().getTitle(), v = String(a.getResponse() || '').trim();
      if (!v) return;
      if (/姓名/.test(t)) { o.name = v; o.sec = names.indexOf(a.getItem().getId()) + 1; }
      else if (/學生身分/.test(t)) o.student = v.charAt(0) === '是';
      else if (/參加過/.test(t)) o.first = v.indexOf('第一次') === 0;
      else if (/健康/.test(t)) { if (Date.now() - r.getTimestamp() < 60 * 864e5) o.health = v; }
      else if (/先詢問/.test(t)) o.question = v;
    });
    return o;
  }).filter(o => o.name);
  for (let i = 0; i < rows.length; i += 200) {
    const res = UrlFetchApp.fetch(API, { method: 'post', contentType: 'application/json', headers: { apikey: KEY }, payload: JSON.stringify({ p_token: TOKEN, p_rows: rows.slice(i, i + 200) }) });
    console.log(res.getContentText());
  }
}`;
function settings(){const d=$('dlg');d.innerHTML=`<h2>報名表單連線</h2><p>${link?.last_seen?`已連線。最近一次同步：${new Date(link.last_seen).toLocaleString('zh-TW',{dateStyle:'short',timeStyle:'short'})}，共 ${E(link.last_count)} 筆。`:link?'金鑰已建立，還沒收到表單的資料。':'還沒連線。這一步要用電腦做。'}</p><button class="main" id="mk">${link?'重新產生程式（舊的會失效）':'產生連線程式'}</button><div id="how"></div><h2>帳號</h2><p class="soft">版本 ${VER}</p><div class="row"><button id="out">登出</button><button id="cls">關閉</button></div>`;
 $('cls').onclick=()=>d.close();$('out').onclick=async()=>{if(Q.length){toast('還有資料沒送出，先連上網路');d.close();return}await sb.auth.signOut();location.reload()};
 $('mk').onclick=async()=>{const t=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join(''),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const r=await sb.from('ws_links').upsert({token_hash:h,created_at:new Date().toISOString(),last_seen:null,last_count:null},{onConflict:'user_id'}).select('created_at,last_seen,last_count').single();if(r.error){toast('建立失敗，請再試一次');return}link=r.data;
  $('how').innerHTML=`<ol><li>按下面的「複製程式」。</li><li>用電腦打開報名表單的編輯頁，右上角 ⋮ →「Apps Script」。</li><li>把裡面原本的字全刪掉，貼上，按儲存。</li><li>上方選「setup」，按「執行」。</li><li>Google 會問授權：選你的帳號。出現「未經驗證」時按「進階」→「前往」，因為這是你自己的程式。</li><li>回來這裡按「重新整理」，就會看到名單。</li></ol><textarea readonly aria-label="連線程式">${E(script(t))}</textarea><p class="soft">這段含有一把金鑰，只能新增報名，不能讀名單。不要傳給別人；外流時按上面的按鈕重新產生。</p><button id="cps">複製程式</button>`;$('cps').onclick=e=>copy(script(t),e.target)};
 d.showModal()}
$('set').onclick=settings;$('dlg').addEventListener('close',()=>load());

/* 操作 */
document.addEventListener('input',e=>{const t=e.target,x=w();if(t.id=='q'){q=t.value;$('plist').innerHTML=students();return}
 if(t.dataset.w&&x){const k=t.dataset.w;let v=t.value;if(['fee','fee_student','cap'].includes(k)){v=v.replace(/\D/g,'').slice(0,6);v=v===''?(k=='cap'?null:0):+v}if(k=='date')v=v||null;patch('ws_workshops',cur,{[k]:v});if($('posts')){const op=[...$('posts').children].map(d=>d.open);$('posts').innerHTML=postHTML(x);[...$('posts').children].forEach((d,i)=>d.open=op[i])}return}
 const h=t.closest('[data-h]'),s=h&&shots().find(z=>z.id==h.dataset.h),k=t.dataset.k;if(!s||!k)return;
 if(k=='done'){s.done=t.checked;saveV();render(2);return}
 s[k]=k=='sec'?Math.min(60,Math.max(0,parseFloat(t.value)||0)):['frame','angle','src'].includes(k)?+t.value:t.value;h.querySelector('.pic').innerHTML=sketch(s,x);$('strip').innerHTML=strip();$('vsum').textContent=vsum();saveV()});
document.addEventListener('change',async e=>{const t=e.target,x=w();
 if(t.id=='oldo'&&t.value){const o=W.find(z=>z.id==t.value);patch('ws_workshops',cur,{outline:(x.outline?x.outline.trimEnd()+'\n\n':'')+o.outline});t.blur();render(1);return}
 if(t.dataset.w){if(t.dataset.w=='date'){W.sort((a,b)=>(b.date||'9999')<(a.date||'9999')?-1:1);clearTimeout(ft);await flush();const r=await sb.rpc('ws_assign');if(r.data)await load()}later();return}
 const g=t.dataset.g,s=G.find(z=>z.id==t.closest('[data-s]')?.dataset.s);if(!g||!s)return;let v=t.value.trim();if(g=='name'&&!v){render(0);return}
 if(g=='amount'){v=v.replace(/\D/g,'').slice(0,6);v=v===''?null:+v}if(g=='is_student')v=v===''?null:v=='1';if(g=='workshop_id')v=v||null;patch('ws_signups',s.id,{[g]:v});later()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,x=w(),s=G.find(z=>z.id==b.closest('[data-s]')?.dataset.s),P=p=>{patch('ws_signups',s.id,p);render()};
 if(a=='open'){open.has(s.id)?open.delete(s.id):open.add(s.id);render(0)}
 if(a=='att')P({attended:!s.attended});
 if(a=='stu'||a=='adu')P({is_student:a=='stu'});if(a=='m')P({pay_method:v});
 if(a=='pay'){if(!s.paid&&amt(s,x)==null){toast('先選學生或社會人士，才知道收多少');return}P(s.paid?{paid:false,pay_method:''}:{paid:true,pay_method:'現金',attended:true})}
 if(a=='rm'){P({hidden:true});toast(`已移除 ${s.name}`,'復原',()=>P({hidden:false}))}
 if(a=='reload'){say('更新中…');await sb.rpc('ws_assign');await load();if(!Q.length)say('已更新')}
 if(a=='addp'){const d=$('dlg');d.innerHTML=`<form method="dialog"><h2>手動加人</h2><label>姓名<input id="an" required autocomplete="off"></label><label style="margin-top:10px">身分<select id="as"><option value="0">社會人士</option><option value="1">學生</option></select></label><div class="row"><button class="main" id="ay">加入</button><button type="button" id="ac">取消</button></div></form>`;$('ac').onclick=()=>d.close();d.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const n=$('an').value.trim();if(!n)return;const r=await sb.from('ws_signups').insert({workshop_id:cur,name:n.slice(0,80),is_student:$('as').value=='1'}).select().single();if(r.error)toast('沒有加成功，請確認網路');d.close()};d.showModal()}
 if(a=='neww'){const l=W.find(z=>z.status!='cancelled')||{},r=await sb.from('ws_workshops').insert({topic:'',time:l.time||'',cap:12,fee:l.fee||700,fee_student:l.fee_student||500}).select().single();if(r.error){toast('沒有建立成功，請確認網路');return}W.unshift(r.data);cur=r.data.id;render();secs()[1].scrollTop=0;secs()[1].querySelector('[data-w=topic]').focus()}
 if(a=='delw'){if(people(cur).length){toast('這場有報名資料，不能刪。可以把狀態改成已取消');return}const o=x;const r=await sb.from('ws_workshops').delete().eq('id',o.id);if(r.error){toast('刪除失敗');return}Q=Q.filter(z=>z.id!=o.id);store.set('ws-queue',Q);W=W.filter(z=>z.id!=o.id);cur=null;await load();toast('已刪除這場','復原',async()=>{await sb.from('ws_workshops').insert(o);cur=o.id;load()})}
 if(a=='cp')copy(posts(x)[+v][1],b);
 if(a=='newv'){x.video=fresh();saveV();render(2)}
 if(a=='delv'){const o=x.video,id=cur;patch('ws_workshops',id,{video:null});render(2);toast('已清掉企劃','復原',()=>{patch('ws_workshops',id,{video:o});render(2)})}
 if(a=='vw'){shoot=v=='1';render(2)}
 if(a=='go'){if(shoot){shoot=false;render(2)}$('h-'+v)?.scrollIntoView({block:'start'})}
 if(a=='addh'){shots().push({id:uid(),role:'新鏡頭',sec:3,frame:1,angle:0,src:0,what:'',cap:'',note:'',done:false,ord:Math.max(0,...shots().map(z=>z.ord))+1});saveV();render(2)}
 const h=shots().find(z=>z.id==b.closest('[data-h]')?.dataset.h),S=shots(),i=S.indexOf(h);
 if(h){if(a=='less'||a=='plus')h.sec=Math.min(60,Math.max(0,(+h.sec||0)+(a=='plus'?1:-1)));if(a=='up'||a=='dn'){const j=i+(a=='up'?-1:1);if(S[j]){S.splice(i,1);S.splice(j,0,h)}}
  if(a=='rmh'){S.splice(i,1);const id=cur;toast('已刪除「'+h.role+'」','復原',()=>{if(cur!=id)return;shots().splice(i,0,h);saveV();render(2)})}
  if(a=='oup'||a=='odn'){byOrd().forEach((z,n)=>z.ord=n+1);const L=byOrd().filter(z=>z.src!=1),o=L[L.indexOf(h)+(a=='oup'?-1:1)];if(o)[h.ord,o.ord]=[o.ord,h.ord]}
  saveV();render(2)}
 if(a=='lv'){logView=v;render(3)}
 if(a=='pick'){cur=v;render();goTab(0)}});

async function start(){$('login').hidden=true;$('app').hidden=false;say('載入中…');await load();goTab(0,false);let rt;const again=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!Q.length)load()},700)};
 chan=sb.channel('ws').on('postgres_changes',{event:'*',schema:'public',table:'ws_signups'},again).on('postgres_changes',{event:'*',schema:'public',table:'ws_workshops'},again).subscribe();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})}
$('login').onsubmit=async e=>{e.preventDefault();document.activeElement?.blur();await new Promise(r=>setTimeout(r,120));$('lmsg').textContent='登入中…';let r;try{r=await sb.auth.signInWithPassword({email:$('lemail').value.trim(),password:$('lpw').value})}catch{r={error:{}}}if(r.error){$('lmsg').textContent=r.error.status==400?'Email 或密碼不對。':'連不上，請確認網路後再試。';return}$('lpw').value='';start()};
(async()=>{if(!window.supabase){$('login').hidden=false;$('lmsg').textContent='連不上網路，請稍後重新打開。';return}sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});const {data}=await sb.auth.getSession();data.session?start():$('login').hidden=false})();
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
