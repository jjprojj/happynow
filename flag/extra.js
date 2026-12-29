/* 12/23 추가: 패배 복기 · 새 구호 안내 · 토스 전체 순위 · 결과 카드 · 오늘의 도전
   3D를 못 쓰는 2D 화면에서도 똑같이 동작함 */
(function(){
 const D3=!!window.W3,pic=k=>`<img class="fig" src="img/${k}.webp" alt="">`;
 const add=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
 const josa=k=>k.map(x=>{const a=x.split('-');return FLAG[a[0]]+' '+VERB[a[1]]}).join(', ');

 /* ── 1. 패배 복기 ── */
 let MISS=[],LK=null;
 const kind=q=>q.stop?'stop':q.rev?'rev':q.van?'van':q.swap?'swap':q.parts.some(p=>p.neg)?'neg':q.parts.length>1?'pair':'one';
 const NAME={stop:'"멈춰!"',rev:'"반대로!"',van:'글자가 사라지는',swap:'글자 색이 바뀐',neg:'"하지 말고"',pair:'깃발 두 개',one:'깃발 하나'};
 const TIP={stop:'"멈춰!"는 시간이 다 지날 때까지 가만히 있으면 성공이에요.',rev:'같은 깃발을 반대 방향으로 눌러요. 올려는 내리기, 내려는 올리기!',van:'글자가 사라져도 목소리는 들려요. 듣고 바로 눌러요.',swap:'색은 가짜예요. 글자와 목소리만 믿어요.',neg:'"말고"가 붙은 깃발은 그대로 두고, 나머지 깃발만 움직여요.',pair:'두 버튼을 모두 눌러야 해요. 순서는 상관없어요.',one:'구호가 끝나면 바로 눌러요.'};
 const _pr=press;press=k=>{if(S.state==='play')LK=k;_pr(k)};
 const _fa=fail;fail=w=>{const q=S.q,l=R.lives,k=LK,ok=[...S.pressed].filter(x=>S.req.has(x));_fa(w);if(R.lives<l)MISS.push({q,w,k,ok})};
 const cmdPlain=q=>q.stop?'멈춰!':(q.rev?'💤 반대로! ':'')+q.parts.map((p,i)=>FLAG[p.f]+' '+segWord(p)+(i===0&&q.parts.length>1&&!p.neg?',':'')).join(' ');
 const rMiss=add('<div id="rMiss" hidden></div>');$('#rMsg').after(rMiss);
 function recap(){
  const m=MISS[MISS.length-1];if(!m)return '';
  const t=kind(m.q),n=MISS.filter(x=>kind(x.q)===t).length;
  const did=m.w!=='time'?josa([m.k]):m.ok.length?josa(m.ok)+'만 누름':'못 누름';
  return `<b>이 구호에서 졌어요</b><p class="mq">${cmdPlain(m.q)}</p><dl><dt>나</dt><dd class="x">${did}</dd><dt>정답</dt><dd class="o">${answerText(m.q)}</dd></dl><small>${n>1?`${NAME[t]} 구호에서 ${n}번 틀렸어요. `:''}${TIP[t]}</small>${window.SHOPTIP?SHOPTIP(MISS):''}`;
 }

 /* ── 2. 새 구호 안내: 처음 나올 때 한 번, 시간 멈추고 보여 줌 ── */
 const GD={
  stop:['"멈춰!"가 나오면','아무것도 누르지 말고 기다려요','멈춰!',[]],
  pair:['깃발이 두 개 나오면','두 버튼을 모두 눌러요. 순서는 상관없어요','청기 올려, 백기 내려',['B-up','W-down']],
  neg:['"말고"가 나오면','그 깃발은 두고 나머지만 움직여요','청기 올리지 말고 백기 내려',['W-down']],
  swap:['글자 색이 이상하면','색은 가짜! 글자만 읽어요','<span class="w-W">청기</span> 올려',['B-up']],
  rev:['"반대로!"가 뜨면','같은 깃발을 반대 방향으로 눌러요','💤 청기 올려',['B-down']],
  van:['글자가 사라지면','목소리를 듣고 기억해서 눌러요','<span class="gdv">백기 올려</span>',['W-up']]};
 if(!G.gd)G.gd=Math.max(G.ch,G.mx||0)>=3?{stop:1,pair:1,neg:1,swap:1,rev:1,van:1}:{};
 const gBox=add('<div id="guide" hidden><div class="gd"><em>새 구호!</em><b id="gdT"></b><p class="mq" id="gdQ"></p><div class="gb" id="gdB"></div><p id="gdM"></p><button class="cta" id="gdOk">알겠어요!</button></div></div>');
 document.body.appendChild(gBox);
 function guide(k,done){
  const g=GD[k];G.gd[k]=1;saveG();
  $('#gdT').textContent=g[0];$('#gdM').textContent=g[1];$('#gdQ').innerHTML=g[2];
  $('#gdB').innerHTML=['B-up','W-up','B-down','W-down'].map(x=>`<i class="${x[0]}${g[3].includes(x)?' on':''}">${josa([x])}</i>`).join('');
  $('#gdOk').onclick=()=>{gBox.hidden=true;done()};gBox.hidden=false;
 }
 const _ds=dShow;dShow=()=>{const l=DL.q[DL.i];if(l&&l.t[0]==='【'&&cur&&cur.v){const k={neg:'neg',mirror:'swap',rev:'rev',vanish:'van'}[cur.v.cfg];if(k&&!G.gd[k]){G.gd[k]=1;saveG()}}_ds()};
 const _nq=nextQ;nextQ=async()=>{
  const c=cur,st=S.state,b=D3&&W3.busy;if(b){await b;if(W3.busy===b)W3.busy=null}
  if(cur!==c||S.state!==st||!gBox.hidden)return;
  if(c.mode==='tower'&&S.i+1>=S.qs.length)S.qs.push(towerQ(c.steps+1));
  const q=S.qs[S.i+1],k=q&&kind(q);LK=null;
  if(k&&GD[k]&&!G.gd[k]){guide(k,()=>{if(cur===c&&S.state===st)later(_nq,450)});return}
  _nq();
 };

 /* 광고가 끊기면(2번 연속 실패) 이미 떠 있는 화면의 광고 버튼도 바로 치움. 6시간 뒤 다시 확인 */
 const _ad=Net.rewardedAd;Net.rewardedAd=async function(){const ok=await _ad.apply(Net,arguments);if(!ok&&AdG.down()){
  if(!$('#shop').hidden)drawShop();
  if(!$('#res').hidden&&/광고/.test($('#rA').textContent)){const tw=cur&&cur.mode==='tower';$('#rA').textContent=tw?'처음부터 다시':'처음부터 다시 도전';$('#rA').onclick=()=>tw?startTower():startBattle();$('#rB').hidden=false;$('#rB').textContent=tw?'처음으로':'지도 보기';$('#rB').onclick=()=>tw?goHome():openMap()}
 }return ok};
 /* ── 3. 토스 전체 순위 ── */
 const TR=()=>window.__tossRank;
 async function realRank(){
  const t=TR();if(!t)return;
  if(t.preview){toast('토스 앱에서는 여기서 전체 순위판이 열려요');return}
  try{if(!t.ok()){toast('토스 앱을 업데이트하면 전체 순위를 볼 수 있어요');return}
   if(G.towerSc>0)await t.submit(G.towerSc).catch(()=>{});await t.open()}catch(e){toast('순위판을 열지 못했어요. 잠시 뒤 다시 해 주세요')}
 }
 const _ts=towerSubmit;towerSubmit=(f,s)=>{_ts(f,s);const t=TR();if(t&&!t.preview&&G.towerSc>0)try{if(t.ok())Promise.resolve(t.submit(G.towerSc)).catch(()=>{})}catch(e){}};
 const rb=add('<button class="ghost" id="rankReal">토스 전체 순위 보기</button>');$('#rankHead').after(rb);rb.onclick=realRank;
 const _or=openRank;openRank=()=>{rb.hidden=!TR();return _or()};$('#rankBtn').onclick=()=>openRank();
 const _rm=rankMsg;rankMsg=r=>{const i=r.findIndex(x=>x.me),me=r[i];if(!me.sc||r.length<2)return _rm(r);const ex=r.some(x=>x.ex)?' (예시 라이벌 포함)':'';return i?`지금 ${i+1}위 · 바로 위까지 ${Math.max(1,r[i-1].sc-me.sc)}점${ex}`:`지금 1위예요!${ex}`};

 /* ── 5. 오늘의 도전: 매일 다른 구호 + 다른 조건, 모두 같은 문제 ── */
 const DAYS=[['멈춰의 날',0,'stop','"멈춰!"가 자꾸 끼어들어요'],['말고말고의 날',1,'neg','"하지 말고"가 가득해요'],['번개의 날',2,'fast','구호가 번개처럼 빨라요'],['거울의 날',3,'mirror','글자 색이 거꾸로예요'],['꿈속의 날',4,'rev','꿈속에선 모두 반대로!'],['꿀꺽의 날',5,'vanish','글자가 금방 사라져요'],['대왕의 날',7,'boss','모든 함정이 총출동해요']];
 const CON=[['하트 하나','하트 1개로 버텨요'],['서둘러요','누를 시간이 조금 짧아요'],['맨몸 도전','장비 효과 없이 겨뤄요'],['끝까지','구호가 3개 더 나와요']];
 const dayOff=n=>new Date(kst()-n*864e5).toISOString().slice(0,10);
 function today(){const k=todayK(),d=DAYS[dowK()],c=hashStr('dc'+k)%CON.length;return{k,d,c,con:CON[c],v:Object.assign({},VIL[d[1]],{cfg:d[2]==='stop'?'basic':d[2],s:d[2]==='boss'?6:4,pl:'오늘의 도전',ty:d[0]})}}
 function dayQs(T){
  let q=vilQs(T.v,'D'+T.k);if(T.c===3)q=q.concat(vilQs(T.v,'E'+T.k).slice(-3));
  if(T.d[2]==='stop'){const r=mulberry32(hashStr('S'+T.k));let last=0;q=q.map((x,i)=>{if(i-last>1&&(r()<.55||i-last>3)){last=i;return{parts:[],stop:true,cue:0,margin:1.3,win:1.3,tier:'n'}}return x})}
  if(T.c===1)q.forEach(x=>{if(!x.stop){x.margin=Math.max(.3,x.margin*.78);x.win=x.cue+x.margin}});
  return q;
 }
 const streak=()=>{const y=G.dy||{};return y.k===todayK()||y.k===dayOff(1)?y.n||0:0},done=()=>!!(G.dy&&G.dy.k===todayK());
 const prize=n=>Math.round((40+10*Math.min(n-1,6))*(1+.1*eq('pouch')));
 const DAY_AT=2,dayOpen=()=>Math.max(G.ch,G.mx||0)>=DAY_AT;
 const dBtn=add('<button class="ghost" id="dayBtn">오늘의 도전</button>');$('#mapBtn').before(dBtn);$('#mapBtn').parentNode.classList.add('four');
 const day=add(`<div class="overlay" id="day" hidden><div class="sheet"><div class="hq"><h2>오늘의 도전</h2><button class="xbtn" id="dayClose">닫기</button></div><div class="dst"><p id="daySay" hidden></p><span class="mport" id="dayV"></span></div><div class="dcard"><b id="dayN"></b><p id="dayR"></p><p class="con" id="dayC"></p></div><ol class="wk" id="dayW"></ol><p class="cintro" id="dayS"></p><button class="cta" id="dayGo"></button><p class="rknote">모두가 같은 문제를 풀어요. 밤 12시에 새 도전으로 바뀌어요.</p></div></div>`);
 $('#map').after(day);
 const TA=[['움직이지 말랬지?','하나도 못 참을걸!','멈춰! …봐, 움직였지?'],['내 말이 헷갈리지?','얼음처럼 굳어 버려라!','말고, 말고, 말고!'],['너무 느려!','눈 깜짝하면 끝이야!','날 따라올 수 있어?'],['네 눈을 믿어?','색에 홀딱 속을걸!','거울아, 누가 질까?'],['하암… 졸리지?','올려가 내려라니까…','꿈에서 못 나갈걸…'],['글자는 내가 꿀꺽!','기억이나 할 수 있어?','너도 한입 거리다!'],['감히 나한테 덤벼?','무릎 꿇어라!','한 번도 못 이길걸!']];
 let tt=0;const bub=t=>{const e=$('#daySay');e.hidden=false;e.textContent=t;e.style.animation='none';void e.offsetWidth;e.style.animation=''};
 function taunt(T){clearInterval(tt);$('#daySay').hidden=true;const L=TA[dowK()].concat(streak()>1&&!done()?[`${streak()}일 연속? 오늘 끝내 주지!`]:done()?['한 번 더 붙자! 이번엔 안 져!']:[]);if(D3)W3.dayStage(T.v.th,T.v.k,bub,L);else{let i=0;bub(L[0]);tt=setInterval(()=>bub(L[++i%L.length]),2600)}}
 function openDay(){
  if(!dayOpen()){toast(`${DAY_AT}장까지 깨면 오늘의 도전이 열려요`);return}
  const T=today(),n=streak(),ok=done();
  $('#dayV').innerHTML=D3?'':vilSvg(T.v);$('#dayN').textContent=T.d[0];$('#dayR').textContent=T.d[3];$('#dayC').innerHTML=`<b>${T.con[0]}</b> ${T.con[1]}`;
  const at=ok?(n-1)%7:n%7;
  $('#dayW').innerHTML=Array.from({length:7},(_,i)=>`<li class="${i<at||(ok&&i===at)?'on':i===at?'now':''}">${i+1}일</li>`).join('');
  $('#dayS').textContent=ok?`오늘은 성공! ${n}일 연속이에요. 내일 또 만나요`:n?`${n}일 연속 성공 중! 이기면 별 ${prize(n+1)}개`:`이기면 별 ${prize(1)}개. 매일 이어 가면 더 많이 받아요`;
  $('#dayGo').textContent=ok?'연습으로 한 번 더':'덤벼! 도전하기';day.hidden=false;day.scrollTop=0;taunt(T);
 }
 dBtn.onclick=openDay;$('#dayClose').onclick=()=>{day.hidden=true;clearInterval(tt);if(D3)W3.home()};
 $('#dayGo').onclick=()=>{const T=today();cur={mode:'story',i:99,v:T.v,daily:T};day.hidden=true;startBattle()};
 const _sb=startBattle;startBattle=()=>{
  MISS=[];gBox.hidden=true;day.hidden=true;_sb();const T=cur.daily;if(!T)return;
  S.qs=dayQs(T);$('#qtot').textContent='/'+S.qs.length;$('#stgLbl').textContent='오늘의 도전';
  if(T.c===0){R.max=R.lives=1;R.herb=0}if(T.c===2){R.max=R.lives=3;R.charm=0;R.herb=0;R.tm=1}drawLives();setHint(T.con[1]);
 };
 const _vi=victory;victory=async()=>{
  const c=cur;if(!c.daily)return _vi();
  S.state='fin';$('#pad').classList.add('off');if(D3)await W3.finish();if(S.state!=='fin'||cur!==c)return;
  S.state='done';hush();const k=c.daily.k,first=!(G.dy&&G.dy.k===k);let msg;
  if(first){const y=G.dy||{},pv=new Date(Date.parse(k)-864e5).toISOString().slice(0,10),n=y.k===pv?(y.n||0)+1:1,z=prize(n);G.dy={k,n};G.coin+=z;msg=`별 ${z}개를 받았어요${n>1?`\n${n}일 연속 성공!`:'\n내일도 이기면 더 많이 받아요'}`}
  else msg='오늘 별은 이미 받았어요.\n내일 새 도전이 열려요';
  G.lastPlay=Date.now();saveG();track('daily',{k});
  showRes({v:c.v,won:1,eye:'오늘의 도전 성공',big:`${c.daily.d[0]} 클리어!`,msg,stars:null,share:1,a:['처음으로',goHome],b:['연습으로 한 번 더',startBattle]});
 };
 const _dh=drawHome;drawHome=()=>{_dh();dBtn.classList.toggle('new',dayOpen()&&!done());dBtn.classList.toggle('lk',!dayOpen())};
 const _gh=goHome;goHome=()=>{clearInterval(tt);gBox.hidden=true;day.hidden=true;cardBox.hidden=true;_gh()};
 const _om=openMap;openMap=()=>{gBox.hidden=true;_om()};

 /* ── 4. 결과 카드 ── */
 let RES=null;
 const cardBox=add('<div id="card" hidden><div class="cd"><img id="cdI" alt="내 결과 카드"><button class="cta" id="cdS">친구에게 보내기</button><div class="cr"><button class="ghost" id="cdD">사진으로 저장</button><button class="ghost" id="cdX">닫기</button></div></div></div>');
 document.body.appendChild(cardBox);
 const _sr=showRes;showRes=o=>{RES=o;_sr(o);const h=!o.won?recap():'';rMiss.innerHTML=h;rMiss.hidden=!h;$('#res').classList.toggle('lost',!!h);$('#res').classList.toggle('tw3',!!(cur&&cur.mode==='tower'&&CHAL));$('#rRank').onclick=TR()&&o.rank?realRank:null;$('#rRank').classList.toggle('go',!!(TR()&&o.rank))};
 const big=t=>{const n=t.length;return n>12?74:n>9?90:n>7?108:128};
 function cardInfo(){
  const nm=heroName(P.char),dt=kst(),md=`${dt.getUTCMonth()+1}월 ${dt.getUTCDate()}일`;
  if(cur.daily)return{e:`${md} 오늘의 도전`,b:`${cur.daily.d[0]} 성공!`,l:nm,s:streak()>1?`${streak()}일 연속 성공`:'도전 성공',m:MISS.length?`틀린 구호 ${MISS.length}개`:'한 번도 안 틀림!',q:'같은 문제로 이겨 볼래요?'};
  if(cur.mode==='tower')return{e:'용사의 탑',b:titleOf(LASTRUN.sc),l:nm,s:`${LASTRUN.fl}층 · ${num(LASTRUN.sc)}점`,m:LASTRUN.sc>=G.towerSc?'내 최고 기록!':`내 최고 ${num(G.towerSc)}점`,q:'이 기록 깰 수 있어요?'};
  return{e:RES.eye,b:RES.big,l:nm,s:'♥'.repeat(RES.stars||1)+'♡'.repeat(3-(RES.stars||1)),m:MISS.length?`틀린 구호 ${MISS.length}개`:'한 번도 안 틀림!',q:'나보다 잘할 수 있어요?'};
 }
 async function drawCard(){
  const I=cardInfo(),c=document.createElement('canvas'),x=c.getContext('2d');c.width=1080;c.height=1350;
  try{await Promise.all([document.fonts.load("60px Jua",I.b+I.q+I.s+I.m+I.e+I.l+'깃발용사토스에서검색')])}catch(e){}
  const g=x.createLinearGradient(0,0,0,1350);g.addColorStop(0,'#5b8cff');g.addColorStop(1,'#1d2f7a');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  const sn=D3&&W3.snap(1080,1350,cur.mode==='tower');if(sn)x.drawImage(sn,0,0,1080,1350);
  else{const im=new Image();im.src=`img/h_${P.char}.webp`;try{await im.decode();x.drawImage(im,240,360,600,600)}catch(e){}}
  x.textAlign='center';x.lineJoin='round';
  const T=(t,y,s,f='#fff',o=s*.24,cx=540)=>{x.font=`${s}px Jua, 'Noto Sans KR', sans-serif`;if(o){x.lineWidth=o;x.strokeStyle='#3d1f0c';x.strokeText(t,cx,y)}x.fillStyle=f;x.fillText(t,cx,y)};
  T(I.e,104,60);T(I.b,108+big(I.b)*1.1,big(I.b),'#ffd23f');
  const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
  x.fillStyle='#3d1f0c';rr(44,942,992,340,56);x.fill();x.fillStyle='#fffaf0';rr(54,936,972,332,48);x.fill();
  T(`${I.l} · ${I.m}`,1000,48,'#6b4c36',0);T(I.s,1120,108,/♥/.test(I.s)?'#ff4d5a':'#3d1f0c',0);
  x.fillStyle='#ffc928';rr(54,1160,972,108,[0,0,48,48]);x.fill();T(I.q,1234,62,'#3d1f0c',0);
  T('청기백기: 깃발용사',1330,40,'#fff',9);
  return c.toDataURL('image/jpeg',.9);
 }
 const _share=$('#rShare').onclick;
 $('#rShare').textContent='결과 카드 만들기';
 let URLc='';
 $('#rShare').onclick=async()=>{const b=$('#rShare');b.disabled=true;try{URLc=await drawCard();$('#cdI').src=URLc;cardBox.hidden=false;$('#cdD').textContent=window.__preview?'길게 눌러 저장':'사진으로 저장'}catch(e){_share()}finally{b.disabled=false}};
 $('#cdX').onclick=()=>{cardBox.hidden=true};
 $('#cdS').onclick=async()=>{
  if(!cur.daily)return _share();
  const r=await Net.share(`🚩 오늘의 도전 '${cur.daily.d[0]}' 성공!${streak()>1?` ${streak()}일 연속이야.`:''} 같은 문제로 이겨 볼래?`,{c:P.char});
  if(r==='copy')toast('링크를 복사했어요. 친구에게 붙여넣어 보내세요');else if(!r)toast('공유하지 못했어요');
 };
 $('#cdD').onclick=async()=>{
  const n=`깃발용사_${todayK()}.jpg`;
  if(window.__preview){toast('미리보기에서는 그림을 길게 눌러 저장해 주세요');return}
  try{if(window.__tossSave){if(!window.__tossSave.ok()){toast('토스 앱을 업데이트하면 저장할 수 있어요');return}await window.__tossSave.save({data:URLc.split(',')[1],fileName:n,mimeType:'image/jpeg'})}
   else{const a=document.createElement('a');a.href=URLc;a.download=n;a.click()}toast('결과 카드를 저장했어요')}catch(e){toast('저장하지 못했어요')}
 };
 $('#mapBtn').onclick=()=>openMap();$('#rHome').onclick=()=>goHome();
 drawHome();
})();
