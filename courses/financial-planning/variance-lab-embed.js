(function(){
 'use strict';
 const frame=document.getElementById('variance-lab-frame');if(!frame)return;
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!=='null')return;
  const data=event.data;
  if(!data||data.type!=='kf05-variance-height'||!Number.isFinite(data.height))return;
  frame.style.height=Math.max(650,Math.min(6000,Math.ceil(data.height)+4))+'px';
 });
})();
