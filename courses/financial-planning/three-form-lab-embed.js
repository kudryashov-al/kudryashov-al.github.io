(function(){
 'use strict';
 const frame=document.getElementById('three-form-lab-frame');if(!frame)return;
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!=='null')return;
  const data=event.data;
  if(!data||data.type!=='kf06-threeform-height'||!Number.isFinite(data.height))return;
  frame.style.height=Math.max(650,Math.min(10000,Math.ceil(data.height)+4))+'px';
 });
})();
