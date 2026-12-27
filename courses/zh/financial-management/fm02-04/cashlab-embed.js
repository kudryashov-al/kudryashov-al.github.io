(function(){
 'use strict';
 const frame=document.getElementById('cashlab-frame');if(!frame)return;
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!=='null')return;
  const data=event.data;
  if(!data||data.type!=='fm03-cashlab-height'||!Number.isFinite(data.height))return;
  const h=Math.max(650,Math.min(5600,Math.ceil(data.height)+4));
  frame.style.height=h+'px';
 });
})();
