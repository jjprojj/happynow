/* 웹에서 쓰는 기능: 공유, 그림 내려받기, 복사, 진동, 나가기(해피나우 첫 화면으로) */
(()=>{const file=(n,m,b)=>new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],n,{type:m});
const HAP={put:8,egg:8,flip:14,take:12,cab:8,sauce:8,close:12,wrap:16,scr:14,bad:[40,40,40],fever:[20,30,20],clear:[20,30,40]};let hT=0;
window.Native={
 shareFile:async(n,m,b,t)=>{const f=file(n,m,b),d={files:[f],text:t};try{if(navigator.canShare&&navigator.canShare(d)){await navigator.share(d);return 1}if(navigator.share){await navigator.share({text:t});return 1}}catch(e){return e&&e.name==='AbortError'?1:0}return 0},
 saveImage:async(n,m,b)=>{const a=document.createElement('a');a.href=URL.createObjectURL(file(n,m,b));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return 1},
 copy:async t=>{try{await navigator.clipboard.writeText(t);return 1}catch(e){return 0}},
 hap:k=>{const n=Date.now();if(!HAP[k]||n-hT<90||!navigator.vibrate)return;hT=n;navigator.vibrate(HAP[k])},
 bar:c=>{const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c},
 exit:()=>{location.href='../games/toast/'}}})();
