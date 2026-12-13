/* 파스텔 아일랜드 — 홈 화면 앱(PWA) 등록과 업데이트 알림 */
(function(){
  if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  const banner=document.getElementById('updateBanner');
  let waiting=null,reloading=false;
  function showUpdate(w){waiting=w;if(banner)banner.hidden=false}
  addEventListener('load',async()=>{
    try{
      const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
      if(reg.waiting&&navigator.serviceWorker.controller)showUpdate(reg.waiting);
      reg.addEventListener('updatefound',()=>{
        const nw=reg.installing;if(!nw)return;
        nw.addEventListener('statechange',()=>{
          if(nw.state==='installed'){
            if(navigator.serviceWorker.controller)showUpdate(nw);
            else if(typeof notify==='function')notify('✓ 오프라인에서도 실행할 준비가 끝났어요!');
          }
        });
      });
      // 홈 화면 앱은 오래 켜 두는 경우가 많아, 다시 볼 때마다 새 버전을 확인해요
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})});
    }catch(err){console.warn('[pastel-island] service worker 등록 실패',err)}
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(reloading||!waiting)return;reloading=true;
    try{if(typeof save==='function')save()}catch{}
    location.reload();
  });
  document.getElementById('updateNow')?.addEventListener('click',()=>{
    try{if(typeof save==='function')save()}catch{}
    if(waiting)waiting.postMessage('SKIP_WAITING');
  });
  document.getElementById('updateLater')?.addEventListener('click',()=>{banner.hidden=true});
})();
