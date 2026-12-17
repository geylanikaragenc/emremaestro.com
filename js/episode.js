(()=>{
 const play=document.getElementById('play');
 if(!play)return;
 const link=document.getElementById('external');
 function remember(){
   try{
     const key='ems-anahtar-v1',n=Number(play.dataset.no);
     const state=JSON.parse(localStorage.getItem(key)||'{}');
     state.history=[n,...(state.history||[]).filter(x=>x!==n)].slice(0,20);
     localStorage.setItem(key,JSON.stringify(state));
   }catch{}
 }
 link.onclick=remember;
 play.onclick=()=>{
   remember();
   const frame=document.createElement('iframe');
   frame.src=link.href.replace(/\/view$/,'/preview');
   frame.title=document.querySelector('h1').textContent;
   frame.allow='autoplay; fullscreen';frame.allowFullscreen=true;
   document.getElementById('frame').replaceChildren(frame);
 };
})();
