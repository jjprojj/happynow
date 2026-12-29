/* 원본 함수에 3D 화면을 끼움. 3D를 못 쓰는 기기에서는 원래 2D 그대로 실행됨 */
if(window.__tossShare||/[?&]toss=1/.test(location.search))document.body.classList.add('toss');
(function(){
 if(!window.W3){document.body.classList.remove('w3wait');return}
 document.body.classList.add('d3');
 const fig=(k,c)=>`<img class="fig ${c||''}" src="img/${k}.webp" alt="">`;
 vilSvg=v=>fig('v_'+(v===TOWERV?'gate':v.k));
 Object.keys(CH).forEach(id=>{CH[id].mascot=fig('h_'+id);CH[id].thumb=fig('h_'+id);CH[id].stage=''});
 document.querySelectorAll('#cpick button').forEach(b=>{b.innerHTML=CH[b.dataset.id].thumb});
 if(!P.v3d){P.v3d=1;P.sound=true;saveP()}
 applyAcc=()=>{};applyTheme=()=>{};stageFx=()=>{};face=()=>{};vilHit=()=>{};confetti=()=>{};
 pose=(f,v)=>{if(S.state==='play')W3.press(f,v)};
 floatText=t=>W3.float(t);
 const _tone=tone;tone=(...a)=>{if(S.state==='play'||S.state==='fb'||S.state==='ready')return;_tone(...a)};
  const _sh=setHint;setHint=(t,c)=>_sh(c==='ans'&&!/^(정답|실수)/.test(t||'')?'':t,c);
 buildBar=(v,label,ty)=>{$('#pips').innerHTML=`<div class="vb"><b class="out3">${label}</b><small>${ty||''}</small></div><div class="hp"><i id="pfill2"></i><i id="pfill"></i></div>`};
 const _setBar=setBar;setBar=n=>{_setBar(n);const a=$('#pfill'),b=$('#pfill2');if(a&&b)b.style.width=a.style.width};
 const _tb=towerBar;towerBar=()=>{_tb();const b=$('#pips .vinfo b');if(b)b.className='out3'};
 startMusic=()=>W3.track();stopMusic=q=>q===true?W3.stopHard():W3.stopTrack();
 const _ad=Net.rewardedAd;Net.rewardedAd=async function(){const t=!!window.__tossAd;if(t)W3.ad(true);try{return await _ad.apply(Net,arguments)}finally{if(t)W3.ad(false)}};
 const _pd=playDlg;playDlg=(l,th,d,v)=>{W3.dlg(l,th,v||(cur&&cur.v)||null);_pd(l,th,d,v)};
 const _ds=dShow;dShow=()=>{const l=DL.q[DL.i],i=DL.i;if(l)W3.line(l,i);_ds();if(l)W3.track()};
 const _sc=setChar;setChar=(id,s)=>{const o=W3.hero&&W3.hero.id;_sc(id,s);if(!$('#start').hidden&&P.char!==o)W3.home(true)};
 const _gh=goHome;goHome=()=>{_gh();W3.home()};
 const _ra=refreshAll;refreshAll=()=>{_ra();if(!$('#start').hidden)W3.home()};
 const _rs=$('#restartBtn').onclick;$('#restartBtn').onclick=e=>{const c=G.ch;_rs(e);if(G.ch!==c)W3.home()};
 const _om=openMap;openMap=()=>{const r=!$('#res').hidden;_om();if(!r)W3.kill()};
 const _mc=$('#mapClose').onclick;$('#mapBtn').onclick=()=>openMap();
 $('#rHome').onclick=()=>goHome();$('#mapClose').onclick=()=>{if(RETRES){RETRES=false;$('#map').hidden=true;$('#res').hidden=false}else goHome()};
 const _sb=startBattle;startBattle=()=>{_sb();if(cur.mode==='tower'){cur.th='night';towerLabels();$('#qtot').textContent='층';towerBar()}W3.battle(cur.mode==='tower');W3.track()};
 const _rb=resumeBattle;resumeBattle=()=>{_rb();const r=W3.raged;W3.battle(cur.mode==='tower');$('#vs').hidden=true;W3.track()};
 const _nq=nextQ;nextQ=()=>{const st=S.state,go=()=>{if(S.state!==st)return;$('#vs').hidden=true;_nq()};if(W3.busy){const b=W3.busy;b.then(()=>{if(W3.busy===b)W3.busy=null;go()})}else go()};
 const _su=success;success=()=>{const q=S.q;_su();W3.hit(q)};
 const _fa=fail;fail=w=>{const l=R.lives;_fa(w);if(R.lives<l)W3.miss(w,R.lives<=0);else W3.charm()};
 const _vi=victory;victory=async()=>{S.state='fin';$('#pad').classList.add('off');await W3.finish();if(S.state==='fin')_vi()};
 const after=f=>async()=>{const c=cur;S.state='lost';if(W3.busy)await W3.busy;await W3.lose();if(cur===c&&S.state==='lost')f()};
 defeat=after(defeat);towerLose=after(towerLose);
 const _sr=showRes;showRes=o=>{_sr(o);W3.result(o)};
 $('#go').onclick=()=>{G.ch>=8?startTower():beginStory(G.ch)};
 W3.boot();setChar(P.char,false);drawToggles();drawHome();W3.home();
 requestAnimationFrame(()=>document.body.classList.remove('w3wait'));
})();
