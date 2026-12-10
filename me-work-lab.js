/* me-work-lab (Dec 10): five alternative presentations of the four disciplines, for comparison only, with
   ?work=a | b | c | d | e. Without the parameter nothing here runs and the approved stacked cards stay as they are.
   Everything is read from the existing cards (names, descriptors, meta, links, images, colours), so nothing is retyped;
   supporting images are the projects' own assets, and Social & Campaign Design uses the brands and images of social.html.
   A  Interactive editorial index: oversized category type, a clean index, one stable featured frame (mask transitions)
   B  Editorial exhibition gallery: image-led asymmetric spreads with figure captions
   C  Typographic project archive: large titles that open into visual previews
   D  Interactive contact sheet: a curated mosaic with an active-project caption
   E  Continuous editorial chapters: index (UI/UX), exhibition (Industrial Design), gallery (Branding), contact sheet (Social)
   The old cards stay in the page, hidden, as the fallback. No scroll hijacking; plain scrolling between chapters. */
(function () {
  var W = window, D = document, H = D.documentElement, S = W.__meSys;
  var KIND = (location.search.match(/[?&]work=([a-e])\b/) || [])[1];
  if (!KIND) return;
  H.classList.add('me-mw', 'me-mw-' + KIND);
  var css = D.createElement('link'); css.rel = 'stylesheet'; css.href = 'me-work-lab.css'; (D.head || H).appendChild(css);
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH = W.matchMedia && W.matchMedia('(hover: none)').matches;

  // the projects' own supporting images (from their case pages)
  var EXTRA = {
    'genckart.html': ['img/ptt-home.png', 'img/ptt-family-goals.png', 'img/ptt-savings.png', 'img/ptt-dark-home.png'],
    'pody.html': ['img/pody/thumb.jpg', 'img/pody/player.jpg', 'img/pody/home-fig.jpg', 'img/pody/c-generating.jpg'],
    'toyago.html': ['img/toyago-hero.jpg', 'img/toyago-ui.jpg', 'img/toyago-servicemap.jpg', 'img/toyago-buy-1.jpg'],
    'skylore.html': ['img/skylore-explore-apophis.png', 'img/skylore-explore.png', 'img/skylore-moon.png', 'img/skylore-collection.png'],
    'hubgym.html': ['img/hubgym-hero.jpg', 'img/hubgym-ui.jpg', 'img/hubgym-illus-1.jpg', 'img/hubgym-survey.jpg'],
    'mawu.html': ['img/mawu-hero.jpg', 'img/mawu-use-1.jpg', 'img/mawu-exploded-pebble.jpg', 'img/mawu-sketchbook.jpg', 'img/mawu-tech-drawings.jpg', 'img/mawu-use-4.jpg', 'img/mawu-mockup-1.jpg', 'img/mawu-ball-happiness.jpg'],
    'logodesign.html': ['img/logo-arabica-fit-stack.png', 'img/kitchen-fit-storefront.jpg', 'img/logo-arabica-stack.png', 'img/logo-arabica-coffee-house.png'],
    'iste.html': ['img/it-hero.jpg', 'img/it-patterns.jpg', 'img/it-stationery.jpg', 'img/it-busstop.jpg'],
    'hubgenetics.html': ['img/hg-hero.jpg', 'img/hg-kits.jpg', 'img/hg-posters.jpg', 'img/hg-cards.jpg']
  };
  // Social & Campaign Design: the brands as social.html names them, each linking to its own section there
  var BRANDS = [['badem', 'Badem Pınarı', 'natural spring water', 6], ['parklio', 'Parklio', 'smart parking', 5], ['marex', 'Marex', 'seafood', 8], ['marinbase', 'Marinbase', 'yacht management', 6],
    ['poemia', 'Poemia', 'anonymous chat app', 9], ['evereat', 'Evereat', 'freeze-dried fruit', 8], ['hrsync', 'HRSync', 'HR software', 4], ['mia', 'MIA Technology', 'AI & surveillance systems', 7],
    ['pluscom', 'Pluscom', 'customer communication', 4], ['adl', 'ADL', 'software & consulting', 4], ['ces', 'CES', 'defence equipment', 4], ['kitup', 'KitUP', 'personal growth', 8], ['mespa', 'Mespa', 'hospital beds & equipment', 2]];

  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  function read() {
    return [].slice.call(D.querySelectorAll('section.cc > article.cc-card')).filter(function (a) { return !a.closest('x-dc'); }).map(function (art, ci) {
      var inn = art.querySelector('.cc-in'), hd = art.querySelector('.cc-hd'), key = art.id.replace(/^c-/, '');
      var c = { key: key, id: art.id, name: art.querySelector('.cc-h').textContent.trim(), num: (art.querySelector('.cc-n') || {}).textContent || '(' + pad(ci + 1) + ')',
        count: ([].slice.call(hd.children).filter(function (e) { return e.tagName === 'SPAN' && !e.classList.contains('cc-n'); })[0] || {}).textContent || '',
        desc: (art.querySelector('.cc-d') || {}).textContent || '', bg: inn.style.backgroundColor || inn.style.background, fg: inn.style.color, P: [] };
      var tiles = {}; [].forEach.call(art.querySelectorAll('.cc-vis .cc-t'), function (t) { var im = t.querySelector('img'); if (im) (tiles[t.getAttribute('href')] = tiles[t.getAttribute('href')] || []).push(im.getAttribute('src')); });
      if (key === 'social') {
        c.P = BRANDS.map(function (b, i) { var ims = []; for (var k = 1; k <= Math.min(4, b[3]); k++) ims.push('img/sm/' + b[0] + '-' + pad(k) + '.jpg'); return { href: 'social.html#h-' + b[0], num: pad(i + 1), name: b[1], ds: b[2], kw: [], img: ims }; });
        var all = art.querySelector('.cc-ls a'); c.all = all ? { href: all.getAttribute('href'), name: (all.querySelector('b') || all).textContent.trim() } : null;
      } else {
        [].forEach.call(art.querySelectorAll('.cc-ls a'), function (a) {
          var href = a.getAttribute('href'), b = a.querySelector('b'), ds = a.querySelector('.cc-ds'), kw = [].map.call(a.querySelectorAll('.cc-kw > span'), function (s) { return s.textContent.trim(); });
          var first = (tiles[href] || [])[0], ims = (EXTRA[href] || []).slice(); if (first) { ims = ims.filter(function (s) { return s !== first; }); ims.unshift(first); }
          c.P.push({ href: href, num: (a.querySelector('span') || {}).textContent.trim(), name: b ? b.textContent.trim() : '', ds: ds ? ds.textContent.trim() : '', kw: kw, img: ims });
        });
      }
      return c;
    });
  }

  var img = function (src, cls, eager) { return '<img class="' + (cls || '') + '" src="' + esc(src) + '" alt="" ' + (eager ? '' : 'loading="lazy" ') + 'decoding="async">'; };
  var head = function (c, i, kicker) {
    return '<header class="mw-hd"><span class="mw-k mw-x">' + (kicker ? 'Chapter ' + pad(i + 1) : esc(c.num)) + '</span><h2 class="mw-h mw-x" id="mw-h-' + c.key + '">' + esc(c.name) + '</h2>' +
      '<p class="mw-d mw-x"><span class="mw-c">' + esc(c.count) + '</span> ' + esc(c.desc) + '</p></header>';
  };
  var meta = function (p) { return p.kw.length ? '<span class="mw-m">' + p.kw.map(esc).join(' · ') + '</span>' : ''; };

  /* A · index + one stable featured frame */
  function index(c, i, kicker) {
    var rows = c.P.map(function (p, k) {
      return '<li><a class="mw-row mw-x" href="' + esc(p.href) + '" data-k="' + k + '"><span class="mw-n">' + esc(p.num) + '</span><span class="mw-nm"><b>' + esc(p.name) + '</b><small>' + esc(p.ds) + '</small></span>' + meta(p) + '<span class="mw-ar" aria-hidden="true">↗</span></a></li>';
    }).join('') + (c.all ? '<li><a class="mw-row mw-all mw-x" href="' + esc(c.all.href) + '"><span class="mw-n">→</span><span class="mw-nm"><b>' + esc(c.all.name) + '</b></span><span class="mw-ar" aria-hidden="true">↗</span></a></li>' : '');
    var p0 = c.P[0];
    return '<section class="mw-ch mw-ix" id="' + c.id + '" aria-labelledby="mw-h-' + c.key + '" style="--bg:' + c.bg + ';--fg:' + c.fg + '">' + head(c, i, kicker) +
      '<div class="mw-ixb"><ul class="mw-ls">' + rows + '</ul><figure class="mw-ft" aria-hidden="true"><div class="mw-fr">' + img(p0.img[0], 'on', true) + '</div><figcaption class="mw-fc mw-x"><span class="mw-fn">' + esc(p0.num) + '</span> <span class="mw-ft-n">' + esc(p0.name) + '</span></figcaption></figure></div></section>';
  }
  /* B · image-led asymmetric spreads */
  function gallery(c, i, kicker) {
    var fig = 0;
    var spreads = c.P.map(function (p, k) {
      var ims = p.img.slice(0, c.key === 'social' ? 2 : 3), side = k % 2 ? 'r' : 'l';
      var f = ims.map(function (src, j) { fig++; return '<figure class="mw-g' + j + '" data-px="' + (j ? (j === 1 ? 0.05 : -0.04) : 0) + '"><a href="' + esc(p.href) + '" tabindex="-1" aria-hidden="true" class="mw-im">' + img(src) + '</a><figcaption class="mw-x">Fig. ' + pad(fig) + ' — ' + esc(p.name) + '</figcaption></figure>'; }).join('');
      return '<article class="mw-sp mw-' + side + '">' + f + '<div class="mw-st mw-x"><span class="mw-n">' + esc(p.num) + '</span><a href="' + esc(p.href) + '"><b>' + esc(p.name) + '</b> <span class="mw-ar" aria-hidden="true">↗</span></a><small>' + esc(p.ds) + '</small>' + meta(p) + '</div></article>';
    }).join('') + (c.all ? '<p class="mw-allp mw-x"><a href="' + esc(c.all.href) + '">' + esc(c.all.name) + ' ↗</a></p>' : '');
    return '<section class="mw-ch mw-gl" id="' + c.id + '" aria-labelledby="mw-h-' + c.key + '" style="--bg:' + c.bg + ';--fg:' + c.fg + '">' + head(c, i, kicker) + spreads + '</section>';
  }
  /* C · large titles that open into previews */
  function archive(c, i, kicker) {
    var rows = c.P.map(function (p) {
      return '<li class="mw-ar-i"><a class="mw-at mw-x" href="' + esc(p.href) + '"><span class="mw-n">' + esc(p.num) + '</span><span class="mw-tt">' + esc(p.name) + '</span><span class="mw-ar" aria-hidden="true">↗</span></a>' +
        '<div class="mw-ao"><div class="mw-ai"><p class="mw-x"><small>' + esc(p.ds) + '</small>' + meta(p) + '</p><div class="mw-ap">' + p.img.slice(0, 3).map(function (s) { return '<a href="' + esc(p.href) + '" tabindex="-1" aria-hidden="true">' + img(s) + '</a>'; }).join('') + '</div></div></div></li>';
    }).join('') + (c.all ? '<li class="mw-ar-i mw-ar-all"><a class="mw-at mw-x" href="' + esc(c.all.href) + '"><span class="mw-n">→</span><span class="mw-tt">' + esc(c.all.name) + '</span><span class="mw-ar" aria-hidden="true">↗</span></a></li>' : '');
    return '<section class="mw-ch mw-av' + (c.key === 'social' ? ' mw-many' : '') + '" id="' + c.id + '" aria-labelledby="mw-h-' + c.key + '" style="--bg:' + c.bg + ';--fg:' + c.fg + '">' + head(c, i, kicker) + '<ul class="mw-al">' + rows + '</ul></section>';
  }
  /* D · contact sheet */
  function sheet(c, i, kicker) {
    var fr = [], letters = 'ABCDEFGH';
    c.P.forEach(function (p, k) { p.img.slice(0, c.key === 'social' ? 3 : 4).forEach(function (s, j) { fr.push('<a class="mw-cf' + (j === 0 && (k % 3 === 0) ? ' mw-big' : '') + '" href="' + esc(p.href) + '" data-k="' + k + '" aria-label="' + esc(p.name) + (j ? ', image ' + (j + 1) : '') + '">' + img(s) + '<span class="mw-cn mw-x">' + pad(k + 1) + letters[j] + '</span></a>'); }); });
    var p0 = c.P[0];
    return '<section class="mw-ch mw-cs" id="' + c.id + '" aria-labelledby="mw-h-' + c.key + '" style="--bg:' + c.bg + ';--fg:' + c.fg + '">' + head(c, i, kicker) +
      '<div class="mw-grid">' + fr.join('') + '</div><div class="mw-bar mw-x" aria-live="polite"><span class="mw-n">' + esc(p0.num) + '</span><b>' + esc(p0.name) + '</b><small>' + esc(p0.ds) + '</small>' + (c.all ? '<a class="mw-bar-a" href="' + esc(c.all.href) + '">' + esc(c.all.name) + ' ↗</a>' : '<a class="mw-bar-a" href="' + esc(p0.href) + '">Open ↗</a>') + '</div></section>';
  }
  /* E · Industrial Design as an exhibition (one project, shown large) */
  function exhibit(c, i, kicker) {
    var p = c.P[0], im = p.img;
    return '<section class="mw-ch mw-ex" id="' + c.id + '" aria-labelledby="mw-h-' + c.key + '" style="--bg:' + c.bg + ';--fg:' + c.fg + '">' + head(c, i, kicker) +
      '<figure class="mw-ex0"><a href="' + esc(p.href) + '" tabindex="-1" aria-hidden="true" class="mw-im">' + img(im[0]) + '</a></figure>' +
      '<div class="mw-ext mw-x"><span class="mw-n">' + esc(p.num) + '</span><a href="' + esc(p.href) + '" class="mw-exn">' + esc(p.name) + ' <span class="mw-ar" aria-hidden="true">↗</span></a><p><small>' + esc(p.ds) + '</small>' + meta(p) + '</p></div>' +
      '<div class="mw-exr">' + im.slice(1, 4).map(function (s, j) { return '<figure data-px="' + (j === 1 ? 0.05 : 0) + '"><a href="' + esc(p.href) + '" tabindex="-1" aria-hidden="true" class="mw-im">' + img(s) + '</a><figcaption class="mw-x">Fig. ' + pad(j + 2) + ' — ' + esc(p.name) + '</figcaption></figure>'; }).join('') + '</div>' +
      '<div class="mw-exw">' + im.slice(4, 6).map(function (s, j) { return '<figure data-px="' + (j ? -0.04 : 0.03) + '"><a href="' + esc(p.href) + '" tabindex="-1" aria-hidden="true" class="mw-im">' + img(s) + '</a><figcaption class="mw-x">Fig. ' + pad(j + 5) + ' — ' + esc(p.name) + '</figcaption></figure>'; }).join('') + '</div></section>';
  }

  var PLAN = { a: [index, index, index, index], b: [gallery, gallery, gallery, gallery], c: [archive, archive, archive, archive], d: [sheet, sheet, sheet, sheet], e: [index, exhibit, gallery, sheet] }[KIND];

  function build() {
    var sec = D.querySelector('section.cc#work'); if (!sec || sec.closest('x-dc')) return false;
    var cats = read(); if (cats.length < 4) return false;
    // the old cards stay as the fallback, hidden, with their ids moved aside so links like #c-uiux reach the new chapters
    [].forEach.call(sec.querySelectorAll('article.cc-card'), function (a) { a.id = a.id + '-card'; a.setAttribute('aria-hidden', 'true'); });
    var box = D.createElement('div'); box.className = 'mw'; box.innerHTML = cats.map(function (c, i) { return PLAN[i](c, i, KIND === 'e'); }).join('');
    sec.insertBefore(box, sec.firstChild);
    wire(box, cats);
    return true;
  }

  function wire(box, cats) {
    // clean reveals: each image opens once, from the bottom, as it comes into view (no pixelation, no blur)
    var ims = [].slice.call(box.querySelectorAll('.mw-im, .mw-fr, .mw-cf, .mw-ap > a'));
    if (S) S.protect(ims);
    if (!RM && 'IntersectionObserver' in W) {
      // (an element whose own clip-path is closed never counts as visible, so the observer watches its parent)
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { (e.target.__rv || []).forEach(function (x) { x.classList.add('in'); }); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      ims.forEach(function (e, k) { e.classList.add('rv'); e.style.setProperty('--d', ((k % 4) * 0.07).toFixed(2) + 's'); var pr = e.parentElement; (pr.__rv = pr.__rv || []).push(e); io.observe(pr); });
    }
    // restrained parallax on a few figures, eased, only while on screen
    var px = [].slice.call(box.querySelectorAll('[data-px]')).filter(function (e) { return +e.getAttribute('data-px'); });
    if (S && !RM && px.length) {
      var cur = px.map(function () { return 0; });
      S.add(function (t, dt) {
        var vh = W.innerHeight, k0 = 1 - Math.exp(-dt / 220), busy = false;
        for (var i = 0; i < px.length; i++) { var b = px[i].getBoundingClientRect(); if (b.bottom < -100 || b.top > vh + 100) continue; var tg = ((b.top + b.height / 2) / vh - 0.5) * -vh * +px[i].getAttribute('data-px'); cur[i] += (tg - cur[i]) * k0; if (Math.abs(tg - cur[i]) > 0.2) busy = true; px[i].style.transform = 'translate3d(0,' + cur[i].toFixed(1) + 'px,0)'; }
        return busy;
      }, box);
      W.addEventListener('scroll', function () { S.kick(); }, { passive: true });
    }

    // A / E index: the featured frame follows hover, focus, and (on touch) the row at the middle of the screen
    [].forEach.call(box.querySelectorAll('.mw-ix'), function (ch) {
      var c = cats.filter(function (x) { return x.id === ch.id; })[0], fr = ch.querySelector('.mw-fr'), fn = ch.querySelector('.mw-fn'), fnn = ch.querySelector('.mw-ft-n'), rows = [].slice.call(ch.querySelectorAll('.mw-row[data-k]')), cur = 0;
      var set = function (k) {
        if (k === cur || !c.P[k]) return; var dir = k > cur ? 1 : -1; cur = k; var p = c.P[k];
        rows.forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-k') === k); });
        var n = D.createElement('img'); n.src = p.img[0]; n.alt = ''; n.decoding = 'async'; n.className = 'nx ' + (dir > 0 ? 'up' : 'dn');
        fr.appendChild(n);
        var go = function () { requestAnimationFrame(function () { n.classList.add('on'); }); setTimeout(function () { [].slice.call(fr.querySelectorAll('img')).forEach(function (o) { if (o !== n) o.remove(); }); }, RM ? 0 : 900); };
        if (n.complete) go(); else { n.onload = go; n.onerror = go; }
        fn.textContent = p.num; fnn.textContent = p.name;
      };
      rows.forEach(function (r) { var k = +r.getAttribute('data-k'); r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(k); }); r.addEventListener('focus', function () { set(k); }); });
      if (rows[0]) rows[0].classList.add('on');
      if (TOUCH && 'IntersectionObserver' in W) { var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(+e.target.getAttribute('data-k')); }); }, { rootMargin: '-45% 0px -45% 0px' }); rows.forEach(function (r) { io2.observe(r); }); }
      // preload the other featured images so the masks never wait
      c.P.forEach(function (p) { var i0 = new Image(); i0.decoding = 'async'; i0.src = p.img[0]; });
    });

    // D / E contact sheet: the active project's frames are marked and named in the caption bar
    [].forEach.call(box.querySelectorAll('.mw-cs'), function (ch) {
      var c = cats.filter(function (x) { return x.id === ch.id; })[0], fs = [].slice.call(ch.querySelectorAll('.mw-cf')), bar = ch.querySelector('.mw-bar'), cur = -1;
      var set = function (k) {
        if (k === cur) return; cur = k; var p = c.P[k];
        fs.forEach(function (f) { f.classList.toggle('on', +f.getAttribute('data-k') === k); });
        bar.querySelector('.mw-n').textContent = p.num; bar.querySelector('b').textContent = p.name; bar.querySelector('small').textContent = p.ds;
        if (!c.all) bar.querySelector('.mw-bar-a').setAttribute('href', p.href);
        bar.classList.remove('sw'); void bar.offsetWidth; bar.classList.add('sw');
      };
      fs.forEach(function (f) { var k = +f.getAttribute('data-k'); f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(k); }); f.addEventListener('focus', function () { set(k); }); });
      set(0);
    });
  }

  var tries = 0; (function wait() { if (!build() && tries++ < 200) setTimeout(wait, 50); })();
})();
