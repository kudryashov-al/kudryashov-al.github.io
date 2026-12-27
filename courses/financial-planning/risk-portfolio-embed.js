(function(){
 'use strict';
 const frame=document.getElementById('risk-portfolio-frame');if(!frame)return;
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!=='null')return;
  const data=event.data;
  if(!data||data.type!=='kf08-risk-height'||!Number.isFinite(data.height))return;
  frame.style.height=Math.max(650,Math.min(6000,Math.ceil(data.height)+4))+'px';
 });
})();
