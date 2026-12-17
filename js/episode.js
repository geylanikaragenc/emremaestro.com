(()=>{
 const play=document.getElementById('play');
 const wall=document.getElementById('wall');
 if(wall)wall.onclick=async()=>{
   wall.disabled=true;
   try{
     const character=new Image();
     character.src='/img/karakter/'+wall.dataset.person+'-boy.webp';
     await character.decode();
     const canvas=document.createElement('canvas');
     canvas.width=1080;canvas.height=1920;
     const ctx=canvas.getContext('2d');
     const bg=ctx.createRadialGradient(540,955,85,540,955,970);
     bg.addColorStop(0,'#745023');bg.addColorStop(1,'#0b0806');
     ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
     ctx.strokeStyle='#d3a859';ctx.lineWidth=3;
     ctx.strokeRect(49,49,982,1822);
     ctx.globalAlpha=.38;
     for(let h=0;h<60;h++){
       ctx.save();ctx.translate(540,930);ctx.rotate(h*Math.PI/30);
       ctx.fillStyle='#fadd93';ctx.fillRect(-3,-438,6,h%5===0?62:21);ctx.restore();
     }
     ctx.globalAlpha=1;
     const ratio=Math.min(800/character.width,1110/character.height);
     ctx.drawImage(character,540-character.width*ratio/2,1460-character.height*ratio,character.width*ratio,character.height*ratio);
     ctx.textAlign='center';ctx.fillStyle='#f7d186';ctx.font='bold 80px Georgia';ctx.fillText('A N A H T A R',540,1595);
     ctx.font='48px Georgia';ctx.fillText(document.querySelector('h1').textContent,540,1680);
     ctx.font='28px Georgia';ctx.fillText('EMRE MAESTRO STUDIO',540,1800);
     canvas.toBlob(blob=>{
       if(!blob)return;
       const link=document.createElement('a');link.href=URL.createObjectURL(blob);
       link.download='ANAHTAR-'+wall.dataset.person+'.png';link.click();
       setTimeout(()=>URL.revokeObjectURL(link.href),10000);
     });
   }catch{wall.textContent='Görsel yüklenemedi. Tekrar dene.'}finally{wall.disabled=false}
 };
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
