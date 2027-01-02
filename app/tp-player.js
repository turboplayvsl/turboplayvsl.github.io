/* TurboPlay Player (SaaS).
   Cole na página:  <div id="tp-VERSAO"></div>
                    <script src="https://turboplayvsl.github.io/app/tp-player.js" data-versao="VERSAO" async></script>
   Elementos com class="tp-oculto" (ex.: botão de compra) aparecem só no segundo escolhido no painel.
   Métricas vão direto para o Supabase (função tp_evento). Plaquinha: só conta play vindo de anúncio. */
(function () {
  var SB = 'https://dbtvbcxuzvfigsxvwoti.supabase.co', CHAVE = 'sb_publishable_V0FjyDWGktx4Sq3JrqVd7w_I8I5QGZV';
  var COLETA = SB + '/rest/v1/rpc/tp_evento';
  function rpc(nome, corpo) { return fetch(SB + '/rest/v1/rpc/' + nome, { method: 'POST', keepalive: true, headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); }
  var HLSJS = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  var css = '.vp{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:14px;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.vp video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}' +
    '.vp-som{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.25)}' +
    '.vp-som div{background:var(--vp-cor,#d6006d);color:#fff;border-radius:14px;padding:10px 14px;text-align:center;font:800 15px/1.2 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);animation:vpPulse 1.6s ease-in-out infinite;max-width:80%}' +
    '.vp-som svg{display:block;margin:0 auto 4px}.vp-som small{display:block;font-weight:600;font-size:13px;margin-top:4px;opacity:.95}' +
    '@keyframes vpPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}' +
    '.vp-pausa{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.35)}.vp-pausa span{width:78px;height:78px;border-radius:50%;background:var(--vp-cor,#d6006d);display:grid;place-items:center}' +
    '.vp-barra{position:absolute;left:0;right:0;bottom:0;height:6px;background:rgba(255,255,255,.25)}.vp-barra i{display:block;height:100%;width:0;background:var(--vp-cor,#d6006d);transition:width .4s linear}' +
    '.vp-volta{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(0,0,0,.72);color:#fff;font:700 17px system-ui,sans-serif;text-align:center;padding:12px}' +
    '.vp-volta button{font:800 16px system-ui,sans-serif;border:0;border-radius:12px;padding:12px 18px;cursor:pointer;min-width:210px}.vp-volta .a{background:var(--vp-cor,#d6006d);color:#fff}.vp-volta .b{background:#fff;color:#4a0566}';
  function estilo() { if (document.getElementById('vp-css')) return; var s = document.createElement('style'); s.id = 'vp-css'; s.textContent = css; document.head.appendChild(s); }
  function carregaHls(cb) { if (window.Hls) return cb(); var s = document.createElement('script'); s.src = HLSJS; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
  function q(k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; }
  function novoId() { var c = 'abcdefghijklmnopqrstuvwxyz0123456789', s = ''; for (var i = 0; i < 16; i++) s += c[Math.floor(Math.random() * c.length)]; return s; }

  window.VSLPlayer = function (caixa, o) {
    estilo();
    var chave = 'vp_' + o.versao, salvo = {};
    try { salvo = JSON.parse(localStorage.getItem(chave) || '{}'); } catch (e) {}
    var disp = '', clid = '', interno = false;
    try {
      disp = localStorage.getItem('tp_disp') || novoId(); localStorage.setItem('tp_disp', disp);
      var c = q('fbclid') || q('gclid') || q('ttclid') || q('wbraid') || q('gbraid');
      if (c) localStorage.setItem('tp_clid', JSON.stringify({ c: c.slice(0, 80), ate: Date.now() + 7 * 864e5 }));
      var cs = JSON.parse(localStorage.getItem('tp_clid') || 'null'); if (cs && cs.ate > Date.now()) clid = cs.c;
      if (q('tpdono') === '1') localStorage.setItem('tp_dono', '1');
      interno = localStorage.getItem('tp_dono') === '1';
    } catch (e) {}
    var st = { sid: novoId(), oferta: o.oferta || '', funil: o.funil, versao: o.versao, dispositivo: disp, clid: clid, interno: interno,
      anuncio: q('utm_content') || q('ad') || '', campanha: q('utm_campaign') || '',
      aparelho: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'celular' : 'computador',
      duracao: o.duracao, max_t: 0, deu_play: false, ligou_som: false, viu_planos: false, clicou: '' };
    var teste = /[?&]teste=1/.test(location.search);
    caixa.innerHTML = '<div class="vp"><video playsinline webkit-playsinline muted autoplay preload="auto" poster="' + o.capa + '"></video>' +
      '<div class="vp-som"><div><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6M17 9l6 6"/></svg>Seu vídeo já começou<small>Toque aqui para ouvir</small></div></div>' +
      '<div class="vp-pausa"><span><svg width="34" height="34" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff"/></svg></span></div>' +
      '<div class="vp-volta"><span>Você já começou a assistir este vídeo</span><button class="a">Continuar de onde parei</button><button class="b">Assistir do começo</button></div>' +
      '<div class="vp-barra"><i></i></div></div>';
    var box = caixa.firstChild, v = box.querySelector('video'), som = box.querySelector('.vp-som'), pausa = box.querySelector('.vp-pausa'),
      volta = box.querySelector('.vp-volta'), barra = box.querySelector('.vp-barra i'), liberado = false, ultimoEnvio = 0;

    function envia(forca) {
      if (teste && !/[?&]mt=1/.test(location.search)) return; /* ?teste=1 não suja as métricas (use &mt=1 para testar a coleta) */
      var agora = Date.now(); if (!forca && agora - ultimoEnvio < 5000) return; ultimoEnvio = agora;
      try { rpc('tp_evento', { e: st }).catch(function () {}); } catch (e) {}
    }
    function libera() {
      if (liberado) return; liberado = true; st.viu_planos = true; envia(true);
      try { salvo.liberou = 1; localStorage.setItem(chave, JSON.stringify(salvo)); } catch (e) {}
      if (o.aoLiberar) o.aoLiberar();
    }
    function tempo() {
      var t = v.currentTime || 0, d = o.duracao || v.duration || 1, p = Math.min(1, t / d);
      barra.style.width = (Math.sqrt(p) * 100).toFixed(1) + '%'; /* anda mais rápido no começo */
      if (!st.ligou_som) return; /* só conta o que foi visto com som */
      if (t > st.max_t) st.max_t = Math.floor(t);
      try { salvo.t = Math.floor(t); localStorage.setItem(chave, JSON.stringify(salvo)); } catch (e) {}
      if (t >= o.botao) libera();
      envia(false);
    }
    v.addEventListener('timeupdate', tempo);
    v.addEventListener('playing', function () { pausa.style.display = 'none'; });
    v.addEventListener('ended', function () { st.max_t = Math.floor(o.duracao); envia(true); libera(); });
    function ouvir(desde) {
      som.style.display = 'none'; volta.style.display = 'none';
      v.muted = false; v.currentTime = desde || 0; st.deu_play = true; st.ligou_som = true;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); envia(true);
    }
    som.addEventListener('click', function (e) {
      e.stopPropagation();
      if (salvo.t > 15 && salvo.t < o.duracao - 10) { som.style.display = 'none'; v.pause(); volta.style.display = 'flex'; return; }
      ouvir(0);
    });
    volta.querySelector('.a').addEventListener('click', function (e) { e.stopPropagation(); ouvir(salvo.t); });
    volta.querySelector('.b').addEventListener('click', function (e) { e.stopPropagation(); ouvir(0); });
    box.addEventListener('click', function () {
      if (som.style.display !== 'none' || volta.style.display === 'flex') return;
      if (v.paused) { v.play(); pausa.style.display = 'none'; } else { v.pause(); pausa.style.display = 'flex'; envia(true); }
    });
    addEventListener('pagehide', function () { envia(true); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') envia(true); });

    function inicia() {
      if (!/\.m3u8(\?|$)/.test(o.src)) v.src = o.src;
      else if (v.canPlayType('application/vnd.apple.mpegurl')) v.src = o.src;
      else if (window.Hls && window.Hls.isSupported()) { var h = new window.Hls({ capLevelToPlayerSize: true, startLevel: -1 }); h.loadSource(o.src); h.attachMedia(v); }
      else v.src = o.mp4 || o.src;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    carregaHls(inicia);
    if (salvo.liberou || (teste && !/[?&]mt=1/.test(location.search))) setTimeout(libera, teste ? 8000 : 0);
    envia(true);
    return { clicou: function (plano) { st.clicou = plano; envia(true); } };
  };

  /* inicia sozinho pelo código colado na página */
  var eu = document.currentScript;
  function auto(tag) {
    var versao = tag.getAttribute('data-versao'); if (!versao) return;
    var caixa = document.getElementById('tp-' + versao); if (!caixa) return;
    var css2 = document.createElement('style'); css2.textContent = '.tp-oculto{display:none!important}.tp-liberado{display:revert!important}'; document.head.appendChild(css2);
    rpc('tp_video_publico', { p_versao: versao }).then(function (r) { return r.json(); }).then(function (cfg) {
      if (!cfg || !cfg.src) { caixa.innerHTML = '<div style="padding:20px;background:#111;color:#aaa;border-radius:12px;font:14px system-ui">Vídeo indisponível. Confira a assinatura no painel TurboPlay.</div>'; return; }
      if (cfg.cor) caixa.style.setProperty('--vp-cor', cfg.cor);
      window.TurboPlay = window.VSLPlayer(caixa, { src: cfg.src, capa: cfg.capa || '', duracao: cfg.duracao || 0, botao: cfg.botao || 0, versao: versao, oferta: cfg.oferta || '',
        funil: new URLSearchParams(location.search).get('funil') || 'direto',
        aoLiberar: function () { document.querySelectorAll('.tp-oculto').forEach(function (el) { el.classList.remove('tp-oculto'); el.classList.add('tp-liberado'); }); } });
    });
  }
  if (eu && eu.getAttribute('data-versao')) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { auto(eu); }); else auto(eu); }
})();
