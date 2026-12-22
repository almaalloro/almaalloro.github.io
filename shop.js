/* SHOP page logic. The items themselves are listed in shop.html (SHOP = {...}). */
(function () {
  const S = window.SHOP;
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // A photo is either a file name ("tote-1.jpg") or a wireframe placeholder ("ph:3:2").
  function src(p) {
    if (!p.startsWith('ph:')) return p;
    const [, w, h] = p.split(':').map(Number);
    return 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 1000}" height="${h * 1000}" viewBox="0 0 ${w * 100} ${h * 100}" preserveAspectRatio="none"><rect width="100%" height="100%" fill="#f7f1dc"/><path d="M0 0L${w * 100} ${h * 100}M${w * 100} 0L0 ${h * 100}" stroke="#1b2a78" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`);
  }
  const isSold = it => it.status.toLowerCase() === 'sold';
  const soldCls = it => isSold(it) ? ' sold' : '';

  // shop.html#category-key opens the shop on that category (used by "Purchase a voucher")
  function showCategory(f) {
    filters.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.f === f));
    document.querySelectorAll('.shop .card').forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f));
  }

  // filters (only shown when there is more than one category)
  const cats = S.categories, filters = $('filters');
  if (Object.keys(cats).length > 1) {
    filters.innerHTML = '<button class="on" data-f="all">All</button>' +
      Object.entries(cats).map(([k, v]) => `<button data-f="${k}">${esc(v)}</button>`).join('');
    filters.querySelectorAll('button').forEach(b => b.onclick = () => {
      const f = b.dataset.f;
      history.replaceState('', '', f === 'all' ? location.pathname + location.search : '#' + f);
      showCategory(f);
    });
  } else filters.remove();

  // grid
  const grid = $('grid');
  grid.innerHTML = S.items.map(it => `
    <a class="card" href="#${it.id}" data-cat="${it.category}">
      <div class="img"><img src="${src(it.photos[0])}" alt="${esc(it.title)}" loading="lazy"></div>
      <div class="cap"><b>${esc(it.title)}</b><span class="mono${soldCls(it)}">${esc(it.price)}</span> <span class="mono">· ${esc(it.status)}</span></div>
    </a>`).join('');

  // item view
  const view = $('view'), stage = $('stage'), big = $('big'), thumbs = $('thumbs');
  let cur = null, pic = 0, fromGrid = false;

  function showPic(i) {
    pic = (i + cur.photos.length) % cur.photos.length;
    stage.classList.remove('zoomed');
    big.src = src(cur.photos[pic]);
    big.alt = cur.title;
    thumbs.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === pic));
  }

  // "Inquire for price" items (or no price at all) get an enquiry email instead of a buy email.
  const isInquire = it => !it.price || /inquire/i.test(it.price);

  function mailto(it) {
    const subject = isInquire(it) ? `Inquiry: ${it.title}` : `Shop enquiry: ${it.title}`;
    const body = isInquire(it)
      ? `Hi Alma,\n\nI'm interested in "${it.title}". Could you tell me the price?\n\nName:\nCity / country:\n\nThank you!`
      : `Hi Alma,\n\nI'd like to buy "${it.title}" (${it.price}).\n\nName:\nShipping address:\n\nThank you!`;
    return `mailto:${S.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function openItem(id) {
    const idx = S.items.findIndex(x => x.id === id);
    if (idx < 0) { closeView(); return; }
    cur = S.items[idx];
    $('vcat').textContent = cats[cur.category] || '';
    $('vtitle').textContent = cur.title;
    // only the details that are filled in are shown
    $('vdl').innerHTML = [['Year', cur.year], ['Material', cur.material], ['Size', cur.size], ['Price', cur.price], ['Status', cur.status]]
      .filter(([, v]) => v)
      .map(([k, v]) => `<dt>${k}</dt><dd${k === 'Price' ? ` class="${soldCls(cur)}"` : ''}>${esc(v)}</dd>`).join('');
    $('vdesc').textContent = cur.text || '';
    // Buy: goes to the item's Stripe payment link if it has one, otherwise opens an email.
    $('vbuy').innerHTML = isSold(cur)
      ? '<span class="mono">Sold</span>'
      : cur.buy
        ? `<a class="pill" href="${esc(cur.buy)}">Buy &rarr;</a>
           <p class="alt" style="margin-top:10px">Questions? <a href="${mailto(cur)}" style="border-bottom:1px solid">Write to me</a></p>`
        : `<a class="pill" href="${mailto(cur)}">${isInquire(cur) ? 'Inquire by email' : 'Buy by email'} &rarr;</a>
           <p class="alt" style="margin-top:10px">or write to ${S.email}<button type="button" id="copy">Copy</button></p>`;
    const copy = $('copy');
    if (copy) copy.onclick = () => navigator.clipboard.writeText(S.email).then(() => { copy.textContent = 'Copied'; });
    thumbs.innerHTML = cur.photos.map((p, j) => `<button aria-label="Photo ${j + 1}"><img src="${src(p)}" alt=""></button>`).join('');
    thumbs.querySelectorAll('button').forEach((b, j) => b.onclick = () => showPic(j));
    const many = cur.photos.length > 1;
    thumbs.style.display = many ? '' : 'none';
    stage.querySelectorAll('.parrow').forEach(a => a.style.display = many ? '' : 'none');
    $('iprev').href = '#' + S.items[(idx - 1 + S.items.length) % S.items.length].id;
    $('inext').href = '#' + S.items[(idx + 1) % S.items.length].id;
    showPic(0);
    view.classList.add('open');
    document.body.classList.add('lock');
    document.title = cur.title + ' · Shop · Alma Alloro';
  }

  function closeView() {
    view.classList.remove('open');
    document.body.classList.remove('lock');
    document.title = 'Shop · Alma Alloro';
    cur = null;
  }

  function route() { const h = decodeURIComponent(location.hash.slice(1)); if (Object.hasOwn(cats, h)) { closeView(); showCategory(h); } else h ? openItem(h) : closeView(); }

  grid.addEventListener('click', e => { if (e.target.closest('.card')) fromGrid = true; });
  $('close').onclick = () => {
    if (fromGrid) { fromGrid = false; history.back(); }
    else { history.pushState('', '', location.pathname + location.search); closeView(); }
  };
  addEventListener('hashchange', route);
  addEventListener('keydown', e => {
    if (!cur) return;
    if (e.key === 'Escape') $('close').click();
    if (e.key === 'ArrowRight') showPic(pic + 1);
    if (e.key === 'ArrowLeft') showPic(pic - 1);
  });
  $('pprev').onclick = e => { e.stopPropagation(); showPic(pic - 1); };
  $('pnext').onclick = e => { e.stopPropagation(); showPic(pic + 1); };

  // zoom: click to zoom in where you clicked, move to look around, click again to zoom out
  function origin(e) {
    const r = big.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
    const y = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
    big.style.transformOrigin = `${x}% ${y}%`;
  }
  stage.addEventListener('click', e => {
    if (e.target.closest('.parrow')) return;
    if (!stage.classList.contains('zoomed')) origin(e);
    stage.classList.toggle('zoomed');
  });
  stage.addEventListener('mousemove', e => { if (stage.classList.contains('zoomed')) origin(e); });

  route();
})();
