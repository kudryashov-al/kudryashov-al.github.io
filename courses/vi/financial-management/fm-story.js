(() => {
 'use strict';
 function init(root){
  if(root.dataset.storyReady) return;
  const stages=[...root.querySelectorAll('.fm-story-step')];
  const nav=root.querySelector('.fm-story-nav'), prev=nav.querySelector('[data-prev]'),next=nav.querySelector('[data-next]'),all=nav.querySelector('[data-all]'),position=nav.querySelector('output');
  const form=root.querySelector('.fm-story-form'), result=form.querySelector('.fm-story-result'), explanation=form.querySelector('.fm-story-explanation');
  let index=0,showAll=false;
  function render(){
   root.classList.toggle('show-all',showAll);
   stages.forEach((stage,i)=>{stage.hidden=!showAll&&i!==index;stage.classList.toggle('story-active',!showAll&&i===index);});
   position.textContent=showAll?'Tất cả '+stages.length+' bước':(index+1)+' trên '+stages.length;
   prev.disabled=showAll||index===0; next.disabled=showAll||index===stages.length-1;
   all.setAttribute('aria-pressed',String(showAll));all.textContent=showAll?'Từng bước':'Tất cả các bước';
  }
  prev.addEventListener('click',()=>{if(index>0){index--;render();}});
  next.addEventListener('click',()=>{if(index<stages.length-1){index++;render();}});
  all.addEventListener('click',()=>{showAll=!showAll;render();});
  form.addEventListener('submit',(event)=>{
   event.preventDefault();
   const selected=form.querySelector('input[type=radio]:checked');
   if(!selected){result.textContent='Trước hết hãy chọn một phương án.';result.dataset.state='empty';explanation.hidden=true;return;}
   const correct=selected.value===form.dataset.correct;
   result.dataset.state=correct?'correct':'incorrect';
   result.textContent=correct?'Chính xác.':'Chưa hoàn toàn đúng. Đối chiếu phép tính của bạn với phần giải thích.';
   explanation.hidden=false;
  });
  form.addEventListener('change',()=>{result.textContent='';delete result.dataset.state;explanation.hidden=true;});
  root.dataset.storyReady='1';root.classList.add('is-enhanced');nav.hidden=false;form.hidden=false;render();
 }
 function start(){document.querySelectorAll('.fm-story').forEach(init);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
