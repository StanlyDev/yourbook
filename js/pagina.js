/* ════════════════════════════════════════
   YourBook · render compartido (index + admin)
   ════════════════════════════════════════ */
(function () {
  'use strict';

  const ANILLOS = 13;                      // aros del espiral / agujeros de la hoja
  const ROT     = [-2.2, 1.6, -1.2, 2.4, -1.8];

  const pad = (n) => String(n).padStart(2, '0');

  /* ── Fechas (siempre en hora local de quien abre la página) ── */
  function hoyISO(d) {
    d = d || new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function parseISO(s) {
    const [y, m, d] = String(s).split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function sumarDias(iso, n) {
    const d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return hoyISO(d);
  }
  function diasEntre(a, b) {
    return Math.round((parseISO(b) - parseISO(a)) / 86400000);
  }
  function formatFecha(iso, largo) {
    if (!iso) return '';
    return parseISO(iso).toLocaleDateString('es', largo
      ? { weekday: 'long', day: 'numeric', month: 'long' }
      : { day: 'numeric', month: 'short' });
  }

  /* ── Texto ── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }
  /* Texto plano con saltos de línea. *así* = cursiva, _así_ = subrayado */
  function formatoTexto(t) {
    return esc(t)
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,;:!?])/g, '$1<u>$2</u>');
  }

  /* ── YouTube / Spotify: acepta cualquier link y lo convierte a embed ── */
  function media(url) {
    url = String(url || '').trim();
    if (!url) return null;
    let m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return { tipo: 'youtube', src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`, nombre: 'YouTube' };
    m = url.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(?:embed\/)?(track|album|playlist|episode|show)\/(\w+)/);
    if (m) return { tipo: m[1] === 'track' || m[1] === 'episode' ? 'spotify' : 'spotify-lista',
                    src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, nombre: 'Spotify' };
    return null;
  }

  function fotosDe(p) {
    return (p.fotos || (p.imagen ? [p.imagen] : [])).filter(Boolean);
  }

  const aros = () => '<span></span>'.repeat(ANILLOS);

  /* ── Página normal ──
     opts.src(path)  -> resuelve rutas (el admin la usa para fotos aún no subidas)
     opts.sticker    -> texto de la etiqueta rosa ("Nuevo", "Hoy"...) */
  function renderPagina(p, num, opts) {
    opts = opts || {};
    const src   = opts.src || ((x) => x);
    const fotos = fotosDe(p);
    const m     = media(p.media || p.video);

    let h = `<div class="pagina-cara"><div class="agujeros" aria-hidden="true">${aros()}</div>`;
    if (opts.sticker) h += `<span class="sticker">${esc(opts.sticker)}</span>`;
    h += '<div class="pagina-contenido">';

    if (p.titulo || p.fecha) {
      h += '<header class="pagina-cabecera">';
      h += `<h3 class="pagina-titulo">${esc(p.titulo || '')}</h3>`;
      if (p.fecha) h += `<time datetime="${esc(p.fecha)}">${esc(formatFecha(p.fecha))}</time>`;
      h += '</header>';
    }

    if (fotos.length) {
      h += `<div class="fotos fotos-${Math.min(fotos.length, 3)}">`;
      fotos.forEach((f, i) => {
        h += `<figure class="polaroid" style="--rot:${ROT[i % ROT.length]}deg">` +
             `<img src="${esc(src(f))}" alt="Foto ${i + 1} del día ${num}" loading="lazy" decoding="async" data-foto="${i}">` +
             '</figure>';
      });
      h += '</div>';
    }

    if (m) {
      h += `<div class="media media-${m.tipo}"><iframe src="${esc(m.src)}" title="${m.nombre}" loading="lazy" ` +
           'allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    }

    if (p.texto) h += `<p class="pagina-texto">${formatoTexto(p.texto)}</p>`;

    h += '</div>';
    h += `<div class="num-pagina">— ${num} —</div></div>`;
    return h;
  }

  /* ── Página "sellada": lo que viene ── */
  function renderTeaser(num, fecha) {
    const hoy = hoyISO();
    let cuando = 'Vuelve mañana ;)';
    if (fecha) {
      const d = diasEntre(hoy, fecha);
      if (d > 1) cuando = `Vuelve el ${formatFecha(fecha, true).replace(/^\w+,?\s*/, '')} ;)`;
    }
    return `<div class="pagina-cara teaser"><div class="agujeros" aria-hidden="true">${aros()}</div>
      <div class="pagina-contenido teaser-contenido">
        <svg class="sobre" viewBox="0 0 120 84" aria-hidden="true">
          <rect x="4" y="6" width="112" height="72" rx="6" fill="#fff" stroke="#2b2118" stroke-width="2.2"/>
          <path d="M6 10 L60 48 L114 10" fill="none" stroke="#2b2118" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M6 76 L46 40 M114 76 L74 40" fill="none" stroke="#2b2118" stroke-width="1.6" opacity=".45"/>
          <circle cx="60" cy="48" r="13" fill="#d7578f"/>
          <path d="M60 54 C52 48 53 41 57.5 41.5 C59 41.7 60 43 60 44 C60 43 61 41.7 62.5 41.5 C67 41 68 48 60 54Z" fill="#fff"/>
        </svg>
        <h3 class="pagina-titulo">Día ${num}</h3>
        <p class="pagina-texto">${esc(cuando)}\nAquí habrá algo nuevo\nesperándote…</p>
        ${fecha ? `<p class="cuenta" data-hasta="${esc(fecha)}"></p>` : ''}
      </div>
      <div class="num-pagina">— ${num} —</div></div>`;
  }

  /* Texto de cuenta regresiva hasta la medianoche de `fecha` */
  function textoCuenta(fecha) {
    const ms = parseISO(fecha) - new Date();
    if (ms <= 0) return 'ya está lista 🌸 recarga la página';
    const min = Math.ceil(ms / 60000);
    const h = Math.floor(min / 60), d = Math.floor(h / 24);
    if (d >= 1) return `se abre en ${d} día${d > 1 ? 's' : ''} y ${h % 24} h`;
    if (h >= 1) return `se abre en ${h} h ${min % 60} min`;
    return `se abre en ${min} min`;
  }

  window.YB = {
    hoyISO, parseISO, sumarDias, diasEntre, formatFecha,
    esc, formatoTexto, media, fotosDe,
    renderPagina, renderTeaser, textoCuenta, ANILLOS
  };
})();
