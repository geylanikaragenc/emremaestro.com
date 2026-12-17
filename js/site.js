(() => {
  'use strict';
  const $ = (s, k = document) => k.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') e.textContent = v;
      else if (k === 'style') e.style.cssText = v;
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    kids.forEach(c => c && e.append(c));
    return e;
  };
  const AYLAR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const tarihYaz = s => { const [y, m, d] = s.split('-').map(Number); return `${d} ${AYLAR[m - 1]} ${y}`; };
  const drivePlayer = id => `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;

  let bildirimZaman;
  function bildir(metin) {
    const b = $('#bildirim'); b.textContent = metin; b.classList.add('goster');
    clearTimeout(bildirimZaman); bildirimZaman = setTimeout(() => b.classList.remove('goster'), 2600);
  }
  async function paylas(baslik, yol) {
    const url = new URL(yol, location.origin + location.pathname).href;
    if (navigator.share) { try { await navigator.share({ title: baslik, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); bildir('Bağlantı kopyalandı'); } catch { prompt('Bağlantıyı kopyala:', url); }
  }

  // Menü
  document.addEventListener('keydown', e=>{if(e.key==='Escape'&&menu.classList.contains('acik')){menuAc.click();menuAc.focus()}});
  const menuAc = $('#menu-ac'), menu = $('#menu');
  menuAc.addEventListener('click', () => { const a = menu.classList.toggle('acik'); menuAc.setAttribute('aria-expanded', a); });
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('acik'); menuAc.setAttribute('aria-expanded', 'false'); } });

  // Altın tozu
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const toz = $('#toz');
    for (let i = 0; i < 28; i++) toz.append(el('i', { style: `left:${Math.random() * 100}%;top:${60 + Math.random() * 45}%;animation-duration:${7 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s;transform:scale(${0.5 + Math.random()})` }));
  }

  // Pencereler
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-kapat]')) d.close(); });
    d.addEventListener('close', () => { const f = d.querySelector('iframe'); if (f) f.remove(); if (d.id === 'kar-pencere' && location.hash.startsWith('#karakter/')) history.replaceState(null, '', '#karakterler'); });
  });
  $('#gizlilik-ac').addEventListener('click', () => $('#gizlilik-pencere').showModal());

  Promise.all([fetch('data/site.json?v=2').then(r => r.json()), fetch('data/karakterler.json').then(r => r.json()), fetch('data/paylasimlar.json').then(r => r.json())])
    .then(([site, kar, pay]) => { kur(site, kar, pay); })
    .catch(() => bildir('İçerik yüklenemedi, sayfayı yenile.'));

  function kur(site, karakterler, paylasimlar) {
    // Tanıtım
    $('#tanitim-ac').addEventListener('click', () => {
      const d = $('#tanitim-pencere');
      $('#trailer-link').href=outside(site.tanitim);
      $('#tanitim-yer').replaceChildren(el('iframe', { src: drivePlayer(site.tanitim.drive), title: site.tanitim.baslik, allow: 'autoplay; fullscreen', allowfullscreen: '' }));
      d.showModal();
    });

    // Dizi ve bölümler
    const dizi = site.diziler[0];
    const bolumler = dizi.bolumler;
    const yayinda = bolumler.filter(b => !b.yakinda);
    $('#dizi-durum').textContent = dizi.durum;
    $('#dizi-ozet').textContent = dizi.ozet;
    $('#dizi-kaynak').textContent = dizi.kaynak;
    const liste = $('#bolum-listesi');
    let simdiki = 1;
    const ad = b => `Bölüm ${b.no}${b.ad ? ' · ' + b.ad : ''}`;
    bolumler.forEach(b => {
      const btn = el('button', { type: 'button', 'data-no': b.no, disabled: b.yakinda ? '' : false },
        el('span', { class: 'bno', text: b.no }),
        el('span', { class: 'bmetin' }, el('b', { text: b.yakinda ? `Bölüm ${b.no} · Yakında` : ad(b) }), el('span', { text: b.ozet })));
      if (!b.yakinda) btn.addEventListener('click', () => sec(b.no, true));
      liste.append(el('li', {}, btn));
    });
    const key='ems-anahtar-v1';
    let state={};
    try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
    if(!Array.isArray(state.fav))state.fav=[];
    if(!Array.isArray(state.history))state.history=[];
    const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{bildir('Bu tarayıcıda kayıt yapılamadı.')}};
    const cover=b=>'/img/karakter/'+(b.kapak||'kaan')+'-boy.webp';
    const outside=b=>'https://drive.google.com/file/d/'+encodeURIComponent(b.drive)+'/view';
    const titles=b=>'Bölüm '+b.no+(b.ad?' · '+b.ad:'');
    const details=b=>'/anahtar/'+b.no+'/';
    const link=(b)=>el('a',{class:'btn kucuk',href:details(b),text:titles(b)});
    const find=n=>yayinda.find(b=>b.no===n);
    function library(){
      const star=state.fav.includes(simdiki);
      $('#fav').setAttribute('aria-pressed',String(star));
      $('#fav').textContent=star?'★ Favorilerden çıkar':'☆ Favorilere ekle';
      const last=find(state.history[0]);
      $('#resume').hidden=!last;
      if(last){
        $('#resume').textContent=last.video && state['time'+last.no]>0
          ? 'Devam et · '+titles(last) : 'Son açtığın bölüm · '+titles(last);
        $('#resume').onclick=()=>sec(last.no,true);
      }
      for(const name of ['history','fav']){
        const entries=state[name].map(find).filter(Boolean);
        $('#my-'+name).replaceChildren(...(entries.length?entries.map(link):['Henüz bölüm yok.']));
      }
    }
    $('#fav').onclick=()=>{
      state.fav=state.fav.includes(simdiki)?state.fav.filter(n=>n!==simdiki):[simdiki,...state.fav];save();library();
    };
    $('#forget').onclick=()=>{
      state={fav:[],history:[]};
      try{localStorage.removeItem(key)}catch{}
      $('#auto').checked=false;sec(simdiki,false);bildir('İzleme verilerin bu cihazdan silindi.');
    };
    $('#auto').checked=!!state.auto;
    $('#auto').onchange=e=>{state.auto=e.target.checked;save()};
    function remember(n){
      state.history=[n,...state.history.filter(x=>x!==n)].slice(0,20);save();library();
    }
    function sec(no,oynat){
      const b=find(no)||yayinda[0];
      const index=yayinda.indexOf(b);
      simdiki=b.no;
      const o=$('#oynatici');
      o.querySelectorAll('iframe,video').forEach(media=>{media.remove()});
      liste.querySelectorAll('button').forEach(x=>x.setAttribute('aria-current',String(+x.dataset.no===b.no)));
      $('#simdi-baslik').textContent=ad(b);
      $('#simdi-ozet').textContent=b.ozet;
      $('#kapak-yazi').textContent='BÖLÜM '+b.no;
      $('#kapak img').src=cover(b);
      $('#onceki').disabled=index===0;$('#sonraki').disabled=index===yayinda.length-1;
      $('#outside').href=outside(b);$('#outside').hidden=!b.drive;
      $('#outside').onclick=()=>remember(b.no);
      $('#detail').href=details(b);$('#kapak').hidden=oynat;
      $('#autolabel').hidden=!b.video;
      $('#player-info').textContent=b.video?'':'Oynatıcı açılmazsa bölümü Google Drive’da izleyebilirsin.';
      library();
      if(!oynat)return;
      history.replaceState(null,'','#bolum/'+b.no);
      const rect=o.getBoundingClientRect();
      if(rect.top<64 || rect.bottom>innerHeight){
        o.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
      if(b.video){
        const v=el('video',{controls:'',playsinline:'',preload:'metadata',poster:cover(b),src:b.video});
        for(const [lang,src] of Object.entries(b.altyazi||{})){
          v.append(el('track',{kind:'subtitles',srclang:lang,label:lang==='tr'?'Türkçe':'English',src}));
        }
        o.append(v);
        v.onloadedmetadata=()=>{const old=Number(state['time'+b.no]);if(old>0&&old<v.duration-2)v.currentTime=old};
        v.onplay=()=>remember(b.no);
        v.ontimeupdate=()=>{
          if(v.isConnected && !v.ended && Math.abs(v.currentTime-(state['time'+b.no]||0))>=4){
            state['time'+b.no]=Math.floor(v.currentTime);save();
          }
        };
        v.onended=()=>{delete state['time'+b.no];save();if(state.auto&&yayinda[index+1])sec(yayinda[index+1].no,true)};
        v.onerror=()=>{$('#player-info').textContent='Video yüklenemedi. Alternatif bağlantıyı kullanabilirsin.'};
        v.play().catch(()=>{});
      }else{
        remember(b.no);
        o.append(el('iframe',{src:drivePlayer(b.drive),title:'ANAHTAR '+ad(b),allow:'autoplay; fullscreen',allowfullscreen:'',referrerpolicy:'strict-origin-when-cross-origin'}));
      }
    }
    $('#oynat-dugme').onclick=()=>sec(simdiki,true);
    $('#onceki').onclick=()=>sec(yayinda[yayinda.indexOf(find(simdiki))-1]?.no||simdiki,true);
    $('#sonraki').onclick=()=>sec(yayinda[yayinda.indexOf(find(simdiki))+1]?.no||simdiki,true);
    $('#paylas-bolum').onclick=()=>paylas('ANAHTAR · '+titles(find(simdiki)),details(find(simdiki)));
    function episodeLink(a,no,play){
      a.href='#bolum/'+no;
      a.addEventListener('click',e=>{
        if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0)return;
        e.preventDefault();
        sec(no,play);
        if(!play){
          history.replaceState(null,'',a.hash);
          $('#oynatici').scrollIntoView({block:'start'});
        }
      });
    }
    document.querySelectorAll('[data-bolum]').forEach(a=>episodeLink(a,+a.dataset.bolum,false));
    sec(1,false);
    const future=bolumler.find(b=>b.yakinda);
    if(future?.tarih && Number.isFinite(Date.parse(future.tarih))){
      const tick=()=>{
        const left=Date.parse(future.tarih)-Date.now();
        $('#countdown').textContent=left<=0?'Yeni bölüm için duyuruları takip et.':titles(future)+' · '+Math.floor(left/86400000)+' gün '+Math.floor(left/3600000%24)+' saat '+Math.floor(left/60000%60)+' dakika';
      };
      tick();setInterval(tick,60000);
    }
    if(window.IntersectionObserver)new IntersectionObserver(([e])=>$('#toz').classList.toggle('paused',!e.isIntersecting)).observe($('.sahne'));
    const idea=$('#fikir'), feedback=$('#fikir-durum');
    let addedChoice='';
    idea.addEventListener('input',()=>{
      feedback.textContent='';
      if(!idea.value.startsWith(addedChoice))addedChoice='';
    });
    $('#vote').onclick=()=>{
      const prefix='ANAHTAR için seçimim: '+$('#choice').value+'. ';
      const old=addedChoice && idea.value.startsWith(addedChoice)?addedChoice.length:0;
      const excess=idea.value.length-old+prefix.length-idea.maxLength;
      if(excess>0){
        feedback.textContent='Seçim eklenmedi. '+idea.maxLength+' karakter sınırı için metni '+excess+' karakter kısaltmalısın.';
      }else{
        idea.setRangeText(prefix,0,old,'end');
        addedChoice=prefix;
        feedback.textContent=old?'Seçimin güncellendi.':'Seçimin eklendi.';
      }
      idea.focus();
    };
    $('#scene').onchange=e=>{
      $('#outcome').textContent=e.target.value==='1'?'Kaan kaseti geri sarar. Sessiz sandığı aralıkta bir vapur düdüğü duyulur.':'Defne haritayı ışığa tutar. İki sokağın arasında üçüncü bir yol belirir.';
    };
    $('#scene').dispatchEvent(new Event('change'));
    $('#talk').onclick=async()=>{
      const question=$('#question').value.trim();if(!question)return;
      const who=$('#who').value; const out=$('#line');
      const lines=who==='kaan'?['Kulaklığım sustuğunda mahalleyi ilk kez duydum.','Anahtarı ben buldum ama bu sır ikimizin.','Saati onarabilirim. Keşke zamanı da geri alabilsem.']:['Kaan bir şeyi tamir ederken bambaşka biri oluyor.','Boynumdaki anahtar mı? Önce sen kendininkini anlat.','Saatin yüzüne değil, arkasındaki çarklara bak.'];
      let id=/saat|zaman|time|clock/i.test(question)?2:/anahtar|key/i.test(question)?1:0;
      let session;
      if(window.LanguageModel&&/^[a-zA-Z ?.!]+$/.test(question)){
        try{
          if(await LanguageModel.availability()==='available'){
            session=await LanguageModel.create();
            const pick=await session.prompt('Return only one digit for the topic: 0 friendship or other, 1 key, 2 clock or time. Input: '+question);
            if(/^[012]$/.test(pick.trim()))id=+pick.trim();
          }
        }catch{}finally{session?.destroy()}
      }
      out.textContent=(who==='kaan'?'Kaan':'Defne')+' — '+lines[id];
    };
    // Karakterler
    const izgara = $('#kar-izgara');
    karakterler.forEach((k, i) => {
      const btn = el('button', { type: 'button', class: 'kar-kart', style: `--renk:${k.renk}`, 'aria-label': `${k.ad}, ${k.rol}` },
        el('span', { class: 'seridi', 'aria-hidden': 'true' }),
        el('span', { class: 'kar-gorsel' }, el('img', { src: `img/karakter/${k.id}-boy.webp`, alt: '', loading: 'lazy', width: 210, height: 571 })),
        el('span', { class: 'kar-alt' }, el('b', { text: k.ad }), el('span', { text: `${k.yas} · ${k.rol}` })));
      btn.addEventListener('click', () => karakterAc(i));
      izgara.append(el('li', {}, btn));
    });
    let kIndex = 0;
    function karakterAc(i) {
      kIndex = (i + karakterler.length) % karakterler.length;
      const k = karakterler[kIndex];
      const img = $('#kp-img'); img.src = `img/sayfa/${k.id}.webp`; img.alt = `${k.ad} karakter sayfası: önden, yandan, arkadan ve yüz ifadeleri`;
      $('#kp-ad').textContent = `${k.ad}`;
      $('#kp-rol').textContent = `${k.yas} yaşında · ${k.rol}`;
      $('#kp-kisa').textContent = k.kisa;
      $('#bio').href='/karakter/'+k.id+'/';
      const d = $('#kar-pencere'); if (!d.open) d.showModal();
      history.replaceState(null, '', `#karakter/${k.id}`);
    }
    $('#kp-onceki').addEventListener('click', () => karakterAc(kIndex - 1));
    $('#kp-sonraki').addEventListener('click', () => karakterAc(kIndex + 1));
    $('#kp-paylas').addEventListener('click', () => paylas(`ANAHTAR · ${karakterler[kIndex].ad}`, `#karakter/${karakterler[kIndex].id}`));
    $('#kar-pencere').addEventListener('keydown', e => { if (e.key === 'ArrowRight') karakterAc(kIndex + 1); if (e.key === 'ArrowLeft') karakterAc(kIndex - 1); });

    // Paylaşımlar
    const akis = $('#pay-akis');
    paylasimlar.sort((a, b) => b.tarih.localeCompare(a.tarih)).forEach(p => {
      const eylem = el('div', { class: 'eylem' });
      if (p.bolum) { const a = el('a', { class: 'btn kucuk', text: `▶ Bölüm ${p.bolum}'i izle` }); episodeLink(a,p.bolum,true); eylem.append(a); }
      const pb = el('button', { type: 'button', class: 'btn kucuk', text: 'Paylaş' }); pb.addEventListener('click', () => paylas(p.baslik, '#paylasimlar')); eylem.append(pb);
      akis.append(el('article', { class: 'pay' }, el('time', { datetime: p.tarih, text: tarihYaz(p.tarih) }),
        el('div', {}, el('span', { class: 'etiket-rozet', text: p.etiket }), el('h3', { text: p.baslik }), el('p', { text: p.metin }), eylem)));
    });

    // Sen yaz
    $('#fikir-gonder').addEventListener('click', async () => {
      const t = $('#fikir').value.trim();
      if (!t) { $('#fikir-durum').textContent = 'Önce fikrini yaz.'; $('#fikir').focus(); return; }
      try { await navigator.clipboard.writeText(t); $('#fikir-durum').textContent = 'Kopyalandı. Instagram açılıyor…'; } catch { $('#fikir-durum').textContent = 'Kopyalanamadı; metni elle kopyalayabilirsin.'; }
      window.open(site.instagram, '_blank', 'noopener');
    });

    // Adres çubuğundan doğrudan açılış
    const h = location.hash.slice(1);
    if (h.startsWith('bolum/')) { sec(+h.split('/')[1], false); $('#oynatici').scrollIntoView({block:'start'}); }
    else if (h.startsWith('karakter/')) { const i = karakterler.findIndex(k => k.id === h.split('/')[1]); if (i >= 0) karakterAc(i); }
  }
})();
