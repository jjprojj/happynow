(()=>{window.__host={ads:false,links:true,url:'https://happynow.haruro.com/multong/',foot:"링크를 누르면 바로 할 수 있어",
saveVideo:async(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true;}};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));})();
