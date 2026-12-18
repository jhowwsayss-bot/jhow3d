(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- storage seguro ---------- */
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- barra de rolagem ---------- */
  var bar = $('#scroll-progress');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- revelar ao rolar ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- abas de vídeo ---------- */
  var vIa = $('#v-ia'), vBl = $('#v-bl');
  var wantPlay = true;
  function safePlay(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  var syncBtn = $('#sync-toggle');
  function setBtn() {
    syncBtn.textContent = wantPlay ? 'Pausar ⏸' : 'Tocar ▶';
    syncBtn.setAttribute('aria-pressed', wantPlay ? 'true' : 'false');
  }
  syncBtn.addEventListener('click', function () {
    wantPlay = !wantPlay;
    if (wantPlay) { vIa.currentTime = vBl.currentTime; safePlay(vBl); safePlay(vIa); }
    else { vBl.pause(); vIa.pause(); }
    setBtn();
  });
  /* Mantém os dois no mesmo tempo (o do Blender é o mestre) */
  setInterval(function () {
    if (!wantPlay || vBl.paused) return;
    if (vIa.paused) safePlay(vIa);
    var d = vIa.currentTime - vBl.currentTime;
    if (Math.abs(d) > 0.15) vIa.currentTime = vBl.currentTime;
  }, 400);
  /* Quando o do Blender recomeça o loop, o da IA recomeça junto */
  var lastT = 0;
  vBl.addEventListener('timeupdate', function () {
    if (vBl.currentTime < lastT - 1) { vIa.currentTime = 0; }
    lastT = vBl.currentTime;
  });
  /* Só roda quando a área está visível na tela */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!wantPlay) return;
        if (e.isIntersecting) { safePlay(vBl); safePlay(vIa); } else { vBl.pause(); vIa.pause(); }
      });
    }, { threshold: 0.25 }).observe($('#resultado'));
  }
  safePlay(vBl); safePlay(vIa);

  /* ---------- linha do tempo das expressões ---------- */
  var marks = [
    ['Neutro', 0], ['Boca de lado', 2.5], ['Sorriso de canto', 4.9], ['Sorrisão', 7.8],
    ['Nojo', 10.9], ['“Eca”', 13.9], ['Grito', 16.9], ['Grito com língua', 19.9],
    ['Grito virando', 22.9], ['Grito final', 25.9], ['Língua sobe e desce', 28.3], ['Relaxa', 32.1]
  ];
  var tl = $('#timeline');
  marks.forEach(function (m, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<small>' + String(Math.floor(m[1] / 60)).padStart(2, '0') + ':' + String(Math.round(m[1] % 60)).padStart(2, '0') + '</small>' + m[0];
    b.addEventListener('click', function () {
      vBl.currentTime = m[1]; vIa.currentTime = m[1];
      wantPlay = true; setBtn();
      safePlay(vBl); safePlay(vIa);
    });
    tl.appendChild(b);
  });
  vBl.addEventListener('timeupdate', function () {
    var idx = 0;
    marks.forEach(function (m, i) { if (vBl.currentTime >= m[1]) idx = i; });
    $$('button', tl).forEach(function (b, i) { b.classList.toggle('on', i === idx); });
  });

  /* ---------- progresso por passos ---------- */
  var steps = $$('.step');
  var KEY = 'bl-passo-progresso-v1';
  var done = store.get(KEY) || {};
  var rail = $('#rail-list');
  steps.forEach(function (s, i) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + s.id;
    a.innerHTML = '<span class="mono">' + String(i + 1).padStart(2, '0') + '</span>' + s.getAttribute('data-title');
    li.appendChild(a); rail.appendChild(li);
    s._link = a;
    var btn = $('.done-btn', s);
    btn.addEventListener('click', function () {
      done[s.id] = !done[s.id];
      store.set(KEY, done);
      paint();
    });
  });
  function paint() {
    var n = 0;
    steps.forEach(function (s) {
      var d = !!done[s.id];
      if (d) n++;
      $('.done-btn', s).setAttribute('aria-pressed', d ? 'true' : 'false');
      $('.done-btn', s).textContent = d ? 'Concluído ✓' : 'Marcar como concluído';
      s._link.classList.toggle('done', d);
    });
    $('#ring-n').textContent = n + '/' + steps.length;
    $('#ring-fg').style.strokeDashoffset = 157 - 157 * (n / steps.length);
  }
  paint();

  /* marca o passo ativo conforme rola */
  if ('IntersectionObserver' in window) {
    var act = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          steps.forEach(function (s) { s._link.classList.toggle('active', s === e.target); });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    steps.forEach(function (s) { act.observe(s); });
  }

  /* ---------- copiar prompts ---------- */
  function copyText(text, btn, label) {
    function ok() {
      var old = label || btn.textContent;
      btn.textContent = 'Copiado ✓'; btn.classList.add('ok');
      setTimeout(function () { btn.textContent = old; btn.classList.remove('ok'); }, 1600);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = 'Selecione e copie'; }
      document.body.removeChild(ta);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, fallback);
      } else { fallback(); }
    } catch (e) { fallback(); }
  }
  $$('.prompt').forEach(function (p) {
    var b = $('.copy', p);
    if (!b) return;
    b.addEventListener('click', function () { copyText($('pre', p).innerText, b, 'Copiar'); });
  });
  $('#copy-all').addEventListener('click', function () {
    var parts = $$('.prompt').map(function (p) {
      var t = $('.prompt-top span', p).textContent.replace('SUGESTÃO', '').trim();
      return '## ' + t + '\n' + $('pre', p).innerText;
    });
    copyText(parts.join('\n\n'), $('#copy-all'), 'Copiar todos os prompts');
  });

  /* ---------- demonstração de arrastar ---------- */
  var chip = $('#chip'), win = $('#bwin'), dlg = $('#dlg'), txt = $('#bw-text'), okb = $('#ok-badge');
  var ghost = null, dragging = false, moved = false, sx = 0, sy = 0;
  function overWin(x, y) {
    var r = win.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  chip.addEventListener('dragstart', function (e) { e.preventDefault(); });
  chip.addEventListener('pointerdown', function (e) {
    dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
    try { chip.setPointerCapture(e.pointerId); } catch (x) {}
  });
  chip.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 6) {
      moved = true;
      ghost = document.createElement('div');
      ghost.className = 'drag-ghost'; ghost.textContent = 'da_rig-1.4.0.zip';
      document.body.appendChild(ghost);
    }
    if (ghost) {
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      win.classList.toggle('over', overWin(e.clientX, e.clientY));
    }
  });
  function end(e) {
    if (!dragging) return;
    dragging = false;
    if (ghost) {
      var hit = overWin(e.clientX, e.clientY);
      document.body.removeChild(ghost); ghost = null; win.classList.remove('over');
      if (hit) {
        txt.textContent = 'Arquivo recebido…';
        dlg.classList.add('show');
        setTimeout(function () { dlg.classList.remove('show'); txt.textContent = 'DA Rig instalado ✓'; okb.classList.add('show'); }, 1800);
      }
    }
  }
  chip.addEventListener('pointerup', end);
  chip.addEventListener('pointercancel', end);
  chip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } });

  /* ---------- zoom nas imagens ---------- */
  var zoom = $('#zoom'), zimg = $('#zoom-img');
  $$('#gallery figure').forEach(function (f) {
    f.addEventListener('click', function () {
      var im = $('img', f); zimg.src = im.src; zimg.alt = im.alt;
      if (zoom.showModal) zoom.showModal();
    });
  });
  zoom.addEventListener('click', function () { zoom.close(); });
})();
