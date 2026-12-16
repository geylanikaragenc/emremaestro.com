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

  Promise.all([fetch('data/site.json').then(r => r.json()), fetch('data/karakterler.json').then(r => r.json()), fetch('data/paylasimlar.json').then(r => r.json())])
    .then(([site, kar, pay]) => { kur(site, kar, pay); })
    .catch(() => bildir('İçerik yüklenemedi, sayfayı yenile.'));

  function kur(site, karakterler, paylasimlar) {
    // Tanıtım
    $('#tanitim-ac').addEventListener('click', () => {
      const d = $('#tanitim-pencere');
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
    function sec(no, oynat) {
      const b = yayinda.find(x => x.no === no) || yayinda[0];
      simdiki = b.no;
      liste.querySelectorAll('button').forEach(x => x.setAttribute('aria-current', String(+x.dataset.no === b.no)));
      $('#simdi-baslik').textContent = ad(b);
      $('#simdi-ozet').textContent = b.ozet;
      $('#kapak-yazi').textContent = `BÖLÜM ${b.no}`;
      $('#onceki').disabled = b.no === yayinda[0].no;
      $('#sonraki').disabled = b.no === yayinda[yayinda.length - 1].no;
      const o = $('#oynatici'); o.querySelector('iframe')?.remove(); $('#kapak').hidden = false;
      if (oynat) {
        $('#kapak').hidden = true;
        o.append(el('iframe', { src: drivePlayer(b.drive), title: `ANAHTAR ${ad(b)}`, allow: 'autoplay; fullscreen', allowfullscreen: '' }));
      }
      if (location.hash !== `#bolum/${b.no}` && oynat) history.replaceState(null, '', `#bolum/${b.no}`);
    }
    $('#oynat-dugme').addEventListener('click', () => sec(simdiki, true));
    $('#onceki').addEventListener('click', () => sec(simdiki - 1, true));
    $('#sonraki').addEventListener('click', () => sec(simdiki + 1, true));
    $('#paylas-bolum').addEventListener('click', () => paylas(`ANAHTAR · Bölüm ${simdiki}`, `#bolum/${simdiki}`));
    document.querySelectorAll('[data-bolum]').forEach(a => a.addEventListener('click', () => sec(+a.dataset.bolum, false)));
    sec(1, false);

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
      $('#kp-ses').textContent = `Ses: ${k.ses}`;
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
      if (p.bolum) { const a = el('a', { class: 'btn kucuk', href: '#izle', text: `▶ Bölüm ${p.bolum}'i izle` }); a.addEventListener('click', () => sec(p.bolum, true)); eylem.append(a); }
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
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('bolum/')) { sec(+h.split('/')[1], false); $('#izle').scrollIntoView(); }
    else if (h.startsWith('karakter/')) { const i = karakterler.findIndex(k => k.id === h.split('/')[1]); if (i >= 0) karakterAc(i); }
  }
})();
