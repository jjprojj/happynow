/* 12/23: 그림 지도(3D로 미리 그린 한 장) + 쉬운 게임 방법. 2D 화면에서도 동작 */
(function(){
 const PATH=[[30, 91.45], [33.77, 90.64], [37.97, 89.84], [42.46, 89.04], [47.09, 88.23], [51.73, 87.43], [56.22, 86.63], [60.42, 85.82], [64.19, 85.02], [67.38, 84.21], [69.84, 83.41], [71.43, 82.6], [72, 81.8], [71.21, 80.99], [68.99, 80.19], [65.63, 79.39], [61.42, 78.59], [56.63, 77.78], [51.56, 76.98], [46.48, 76.18], [41.68, 75.37], [37.45, 74.57], [34.07, 73.76], [31.82, 72.95], [31, 72.15], [31.77, 71.34], [33.95, 70.54], [37.24, 69.74], [41.37, 68.93], [46.06, 68.12], [51.03, 67.32], [55.99, 66.51], [60.68, 65.71], [64.8, 64.9], [68.08, 64.1], [70.24, 63.3], [71, 62.5], [70.14, 61.69], [67.84, 60.88], [64.38, 60.08], [60.05, 59.27], [55.14, 58.47], [49.94, 57.66], [44.75, 56.86], [39.86, 56.06], [35.54, 55.26], [32.1, 54.45], [29.82, 53.65], [29, 52.85], [29.82, 52.04], [32.1, 51.24], [35.53, 50.44], [39.84, 49.64], [44.73, 48.84], [49.92, 48.04], [55.11, 47.23], [60.01, 46.43], [64.34, 45.63], [67.81, 44.82], [70.13, 44.01], [71, 43.2], [70.29, 42.4], [68.21, 41.6], [65.05, 40.81], [61.06, 40.01], [56.53, 39.21], [51.71, 38.4], [46.88, 37.6], [42.31, 36.79], [38.27, 35.99], [35.02, 35.18], [32.84, 34.36], [32, 33.55], [32.59, 32.76], [34.37, 31.97], [37.11, 31.18], [40.59, 30.39], [44.56, 29.6], [48.8, 28.8], [53.08, 28], [57.16, 27.2], [60.83, 26.39], [63.85, 25.57], [65.98, 24.74], [67, 23.9], [67.02, 23.12], [66.42, 22.34], [65.3, 21.54], [63.74, 20.74], [61.83, 19.94], [59.66, 19.13], [57.31, 18.31], [54.87, 17.5], [52.43, 16.68], [50.08, 15.87], [47.91, 15.06], [46, 14.25]],at=i=>PATH[Math.round(i*12)];
 const add=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
 const EASY=['구호대로 버튼을 눌러요','"말고"가 붙은 깃발은 그대로!','구호가 번개처럼 빨라요','글자 색에 속지 마세요','올려와 내려가 거꾸로예요','글자가 금방 사라져요','함정이 섞여 나와요','함정이 모두 나와요'];
 /* ── 지도 ── */
 const mp=$('#map'),sh=mp.querySelector('.sheet');mp.classList.add('wmap');$('#mapList').hidden=true;
 mp.querySelector('h2').textContent='깃발나라 지도';
 const sc=add('<div class="mpsc" id="mpsc"><div class="mpw" id="mpw"><img class="mpi" src="img/map.webp" alt="숲에서 용사의 탑까지 이어진 깃발나라 지도"><svg class="mpl" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline id="mpDone" vector-effect="non-scaling-stroke"/></svg><div id="mpN"></div><div class="mph" id="mpH"></div></div></div>');
 const card=add('<div class="mpc" id="mpC"><div><small id="mpA"></small><b id="mpB"></b><span id="mpT"></span></div><button class="cta" id="mpGo"></button></div>');
 sh.append(sc,card);
 let sel=0,pos=0,raf=0;
 const top=()=>Math.max(G.ch,G.mx||0)>=TOWER_AT,last=()=>G.ch>=8?8:G.ch,open=i=>i===8?top():i<=G.ch;
 const place=p=>{const a=PATH[Math.floor(p)],b=PATH[Math.min(PATH.length-1,Math.floor(p)+1)],f=p%1,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,h=$('#mpH');h.style.left=x+'%';h.style.top=y+'%';h.classList.toggle('l',b[0]<a[0]);return y};
 const see=(y,k)=>{const H=$('#mpw').offsetHeight,t=H*y/100-sc.clientHeight*.56;sc.scrollTop=k?sc.scrollTop+(t-sc.scrollTop)*k:t};
 function info(){
  const i=sel,v=VIL[i],T=i===8;
  $('#mpA').textContent=T?'용사의 탑':`${i+1}장 · ${v.pl}`;$('#mpB').textContent=T?'한 층씩 올라가요':v.n;
  $('#mpT').textContent=T?(G.towerSc?`최고 ${G.tower}층 · ${num(G.towerSc)}점`:'몇 층까지 갈 수 있을까요?'):EASY[i];
  $('#mpGo').textContent=!T&&i<G.ch?'다시 하기':'도전!';
  document.querySelectorAll('#mpN .nd').forEach(b=>b.classList.toggle('sel',+b.dataset.i===i));
 }
 function walk(to){
  cancelAnimationFrame(raf);sel=to;info();const a=pos,b=to*12,d=Math.min(1500,Math.max(350,Math.abs(b-a)*75)),t0=performance.now(),h=$('#mpH');
  if(a===b){see(place(b));return}
  h.classList.add('go');const f=t=>{const u=Math.min(1,(t-t0)/d),e=u<.5?2*u*u:1-2*(1-u)*(1-u);pos=a+(b-a)*e;see(place(Math.max(0,Math.min(PATH.length-1.001,pos))),.2);if(u<1)raf=requestAnimationFrame(f);else{pos=b;h.classList.remove('go');G.mp=to;saveG();tone(660,.09,'triangle')}};raf=requestAnimationFrame(f);
 }
 const start=()=>{cancelAnimationFrame(raf);sel===8?startTower():beginStory(sel)};
 $('#mpGo').onclick=start;
 drawMap=()=>{
  $('#mapHead').innerHTML=`<span>구호 조각 ${G.ch}/8</span><span>★ ${num(G.coin)}</span>`;
  $('#mpH').innerHTML=`<i>${CH[P.char].mascot}</i>`;
  $('#mpDone').setAttribute('points',PATH.slice(0,last()*12+1).map(p=>p.join()).join(' '));
  $('#mpN').innerHTML=[...VIL,null].map((v,i)=>{
   const [x,y]=at(i),ok=open(i),now=i===last()&&ok,T=!v,s=G.stars[i]||0;
   const fog=ok?'':[[-13,-1.4,34],[12,-.4,36],[-2,1.6,40]].map((f,k)=>`<img class="fog f${k}" src="img/fog.webp" alt="" style="left:${x+f[0]}%;top:${y+f[1]}%;width:${f[2]}%">`).join('');
   const face=T?'<span class="tw">🏆</span>':ok?`<span class="vf">${vilSvg(v)}</span>`:'';
   return fog+`<button class="nd ${!ok?'lock':now?'now':'done'}${T?' t':''}" data-i="${i}" style="left:${x}%;top:${y}%" aria-label="${T?'용사의 탑':(i+1)+'장 '+(ok?v.n:'잠김')}">${ok?face:'<span class="qq">?</span>'}${now?'<em>여기!</em>':''}${ok&&!now&&!T?`<span class="hs">${[1,2,3].map(k=>`<i class="${k<=s?'on':''}">♥</i>`).join('')}</span>`:''}<b>${T?'용사의 탑':ok?v.pl:`${i+1}장`}</b></button>`}).join('');
  $('#mpN').querySelectorAll('.nd').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!open(i)){toast(i===8?`${TOWER_AT}장까지 이기면 탑이 열려요`:`${G.ch+1}장을 먼저 이겨요`);return}i===sel&&pos===i*12?start():walk(i)});
 };
 const _om=openMap;openMap=()=>{_om();const to=last();let fr=G.mp==null?to:Math.min(G.mp,8);if(!open(fr))fr=to;pos=fr*12;sel=to;info();const go=()=>{see(place(Math.min(pos,PATH.length-1.001)));if(fr!==to)setTimeout(()=>{if(!mp.hidden)walk(to)},350)};go();const im=mp.querySelector('.mpi');if(!im.complete)im.onload=go};
 $('#mapBtn').onclick=()=>openMap();
 addEventListener('resize',()=>{if(!mp.hidden)see(place(Math.min(pos,PATH.length-1.001)))});

 /* ── 게임 방법: 그림 + 한 문장 ── */
 const bt=(t,c)=>`<i class="hb ${c||''}">${t}</i>`,H=[
  [`<q><u>청기</u> 올려!</q>${bt('↑ 청기','B')}`,'들리는 대로 눌러요'],
  ['<q class="r">멈춰!</q><span>✋</span>','누르지 말고 기다려요'],
  [`<q>올리지 <s>말고</s></q><span>🙅</span>`,'그 깃발은 건드리지 않아요'],
  [`<q>💤 반대로!</q>${bt('올려 → 내려')}`,'이 말이 뜨면 거꾸로 눌러요'],
  ['<span class="ht">♥♥<s>♥</s></span>','틀리면 하트가 줄어요'],
  ['<span class="st">★ → 💪</span>','이기면 별! 별로 강해져요']];
 $('#help .hlp').innerHTML=H.map(h=>`<li><div class="hp3">${h[0]}</div><p>${h[1]}</p></li>`).join('');
 $('#helpClose2').textContent='알겠어요!';
 $('#rank .rknote').innerHTML='탑에서 얻은 점수로 겨뤄요. \'예시\'는 연습 상대예요.<br>용사 300 · 베테랑 1,000 · 영웅 2,500 · 전설 5,000점';
})();
