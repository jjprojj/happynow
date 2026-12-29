/* 12/23: 장비 강화 — 왜 좋은지 먼저 보여 주고, 고르면 바로 효과가 보이고, 버튼은 하나만 크게 */
(function(){
 const D3=!!window.W3,shop=$('#shop'),sh=shop.querySelector('.sheet'),KS=['flag','shield','charm','herb','pouch'];
 const I={
  flag:{n:'모래시계',h:'시간이 모자랄 때!',d:'누를 시간이 더 길어져요'},
  shield:{n:'방패',h:'자꾸 질 때!',d:'하트가 하나 더 생겨요'},
  charm:{n:'행운 부적',h:'한 번쯤 틀려도 돼!',d:'틀려도 하트를 지켜 줘요'},
  herb:{n:'응원 약초',h:'잘하면 하트가 돌아와!',d:'연속으로 맞히면 하트 하나를 줘요'},
  pouch:{n:'별 주머니',h:'빨리 강해지고 싶다면!',d:'이길 때마다 별을 더 받아요'}};
 const hearts=(n,p)=>'♥'.repeat(n)+(p?'<i>♥</i>':''),stars=l=>Math.round(60*(1+.1*l));
 /* 지금 → 다음 을 그림으로 */
 const PIC={
  flag:l=>`<span class="tb"><u style="width:${52+l*8}%;--f:${44+l*8}%"></u></span><em>${l?`시간 +${l*6}%`:'보통'}</em>`,
  shield:l=>`<span class="ht">${hearts(3+Math.max(0,l-1),l>0)}</span><em>탑에서는 ${1+l}개</em>`,
  charm:l=>l?`<span class="ic">${'🍀'.repeat(l)}</span><em>${l}번 봐줘요</em>`:'<span class="ic">💔</span><em>바로 깎여요</em>',
  herb:l=>l?`<span class="dt">${'<b></b>'.repeat(herbN(l))}<i>♥</i></span><em>${herbN(l)}번 맞히면</em>`:'<span class="ic">—</span><em>안 돌아와요</em>',
  pouch:l=>`<span class="ic st">★ ${stars(l)}</span><em>한 번 이기면</em>`};
 const best=()=>{const L=G.ls,o=L?(L.t>L.w?['flag','shield','charm']:['shield','charm','flag']):['flag','shield'];return[...o,...KS].find(k=>eq(k)<EQ[k].max)};
 const why=k=>{const L=G.ls;if(L&&k===best()){if(k==='flag'&&L.t)return `${L.t}번 늦었죠? 시간을 늘려요!`;if((k==='shield'||k==='charm')&&L.w)return `실수 ${L.w}번? 이걸로 버텨요!`}return I[k].h};
 const gift=()=>!G.gf&&!Object.values(G.eq||{}).some(v=>v>0);
 let sel='flag',seen={},open0=false;
 sh.innerHTML=`<div class="hq"><h2>장비 강화</h2><button class="xbtn" id="shopClose">닫기</button></div><div class="shst"><span class="shc">★ <b id="shopFp"></b></span><div class="shp" id="shI"></div><div class="shm" id="shopMascot"></div><b class="shu" id="shU" hidden></b></div>
 <div class="shg" id="shopGrid"></div><div class="shd"><p class="shw" id="shW"></p><p class="shn" id="shN"></p><div class="cmp"><div id="shA"></div><span>▶</span><div id="shB" class="nx"></div></div><button class="cta" id="shGo"></button><button class="ghost" id="shAd"></button></div><button class="link" id="shopAd" type="button"></button>`;
 $('#shopClose').onclick=()=>{shop.hidden=true;drawHome();if(D3&&!$('#start').hidden)W3.home()};
 const pick=(k,fx)=>{sel=k;draw();if(fx){if(D3)W3.shopFx(k);const p=$('#shI');p.style.animation='none';void p.offsetWidth;p.style.animation=''}};
 function done(k){
  const lv=eq(k),u=$('#shU');u.textContent=`${I[k].n} ${lv}단계!`;u.hidden=false;u.style.animation='none';void u.offsetWidth;u.style.animation='';clearTimeout(done.t);done.t=setTimeout(()=>{u.hidden=true},1500);
  if(D3)W3.shopFx(k,1);buzz([20,40,30]);trying=k;draw();
 }
 let trying='';
 function buy(k){
  const d=EQ[k],lv=eq(k),c=d.cost[lv];if(lv>=d.max)return;const free=gift();
  if(!free&&G.coin<c)return;if(free)G.gf=1;else G.coin-=c;
  G.eq=Object.assign({},G.eq,{[k]:lv+1});seen[k]=lv+1;saveG();tone(660,.1,'triangle');tone(880,.15,'triangle',.07,.1);done(k);drawHome();
 }
 function play(){const r=!$('#res').hidden&&cur;shop.hidden=true;trying='';if(r)startBattle();else if(G.ch>=8)startTower();else beginStory(G.ch)}
 function draw(){
  const k=sel,d=EQ[k],lv=eq(k),full=lv>=d.max,c=d.cost[lv],free=gift()&&!full,ads=!AdG.down(),b=best(),need=c-G.coin;
  $('#shopFp').textContent=num(G.coin);$('#shopMascot').innerHTML=D3?'':CH[P.char].mascot;$('#shI').innerHTML=EQSVG[k];
  $('#shopGrid').innerHTML=KS.map(x=>{const l=eq(x),f=l>=EQ[x].max,can=!f&&(gift()||G.coin>=EQ[x].cost[l]);return `<button data-k="${x}" class="${x===k?'on':''}${f?' full':''}" aria-label="${I[x].n} ${l}단계">${x===b&&!f?'<em>추천</em>':can?'<em class="up">↑</em>':''}<span>${EQSVG[x]}</span><b>${I[x].n}</b><u>${Array.from({length:EQ[x].max},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</u></button>`}).join('');
  $('#shopGrid').querySelectorAll('button').forEach(e=>e.onclick=()=>{trying='';pick(e.dataset.k,true)});
  $('#shW').textContent=full?'최고 단계예요!':why(k);$('#shN').textContent=I[k].d;
  $('#shA').innerHTML=`<small>지금</small>${PIC[k](lv)}`;$('#shB').innerHTML=full?'<span class="ic">👑</span><em>완성!</em>':`<small>강화하면</small>${PIC[k](lv+1)}`;
  const go=$('#shGo'),ad=$('#shAd');go.className='cta';
  if(trying===k){go.textContent='바로 써 보기!';go.disabled=false;go.onclick=play;go.classList.add('try')}
  else if(full){go.textContent='써 보러 가기';go.disabled=false;go.onclick=play}
  else if(free){go.textContent='🎁 첫 강화 공짜!';go.disabled=false;go.onclick=()=>buy(k);go.classList.add('try')}
  else if(need<=0){go.textContent=`★ ${c} 강화하기`;go.disabled=false;go.onclick=()=>buy(k)}
  else{go.textContent=`별 ${need}개만 더!`;go.disabled=false;go.classList.add('low');go.onclick=()=>toast('대결에서 이기면 별을 받아요')}
  const got=(G.adp&&G.adp[k])||0,nd=full?0:adNeed(c),sa=ads&&!full&&!free&&trying!==k&&adLeft()>0;
  ad.style.display=sa?'':'none';ad.classList.toggle('hot',need>0);ad.innerHTML=sa?(nd-got>1?`📺 광고 ${nd-got}번 보면 공짜 강화`:'📺 광고 보고 공짜 강화'):'';ad.onclick=()=>itemAd(k);
  const s=$('#shopAd');s.style.display=ads&&adLeft()>0?'':'none';s.textContent=`📺 광고 보고 별 ${AD_STARS}개 받기 (오늘 ${adLeft()}번)`;s.disabled=false;
 }
 /* 광고로 강화됐을 때도 같은 축하 연출 */
 drawShop=()=>{const up=!shop.hidden&&KS.find(k=>seen[k]!=null&&eq(k)>seen[k]);KS.forEach(k=>seen[k]=eq(k));if(up){sel=up;done(up)}else draw()};
 function openShop(k){KS.forEach(x=>seen[x]=eq(x));trying='';sel=k||best()||'flag';shop.hidden=false;shop.scrollTop=0;if(D3)W3.shopStage();draw();track('shop',{k:sel})}
 $('#shopBtn').onclick=()=>openShop();window.openShop=openShop;
 /* 졌을 때: 도움이 될 장비를 콕 집어 줌 */
 window.SHOPTIP=M=>{G.ls={t:M.filter(m=>m.w==='time').length,w:M.filter(m=>m.w!=='time').length};saveG();const k=best();return k?`<button class="rtip" onclick="openShop('${k}')"><span>${EQSVG[k]}</span>${I[k].n}로 ${k==='flag'?'시간 늘리기':k==='shield'?'하트 늘리기':'하트 지키기'} ›</button>`:''};
 const _dh=drawHome;drawHome=()=>{_dh();const b=$('#shopBtn'),k=best();b.classList.toggle('new',!!k&&G.ch>0&&(gift()||KS.some(x=>eq(x)<EQ[x].max&&G.coin>=EQ[x].cost[eq(x)])))};drawHome();
})();
