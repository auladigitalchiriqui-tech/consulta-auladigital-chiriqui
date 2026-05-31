// ═══════════════════════════════════════════════════════════════
// Cloudflare Worker COMPLETO — FGLG IA Aplicada a la Educación
// Sirve las páginas HTML + maneja la API de Supabase
//
// Variables de entorno requeridas (Settings → Variables and Secrets):
//   SUPABASE_URL    → https://tflzhvtwomibhdfsxezi.supabase.co   (Text)
//   SUPABASE_KEY    → service_role key de Supabase               (Secret)
//   ADMIN_PASSWORD  → contraseña del panel admin                 (Secret)
// ═══════════════════════════════════════════════════════════════

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key',
  'Content-Type': 'application/json',
};

// ── HTML de las páginas (incrustados directamente) ──────────────
const INDEX_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<meta name="description" content="Consulta tu avance en el curso Inteligencia Artificial Aplicada a la Educación — FGLG"/>
<title>Consulta de Avance — IA Aplicada a la Educación | FGLG</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>
<style>
:root{
  --g1:#1a6b2f;--g2:#2d9144;--g3:#3aad56;
  --g-light:#e8f5ec;--g-mid:#c6e8cc;
  --white:#ffffff;--off:#f7faf8;
  --text:#1a2e1f;--text2:#4a6652;--text3:#8aaa90;
  --border:#d4e8d8;--border2:#eaf3ec;
  --shadow:0 1px 3px rgba(26,107,47,.08),0 4px 16px rgba(26,107,47,.06);
  --radius:14px;--radius-sm:8px;
}
@media(prefers-color-scheme:dark){
  :root{
    --white:#0d1f12;--off:#111e15;
    --text:#e2f0e6;--text2:#8aaa90;--text3:#4a6652;
    --border:#1e3825;--border2:#162a1c;
    --g-light:#0e2015;--g-mid:#1a3020;
    --shadow:0 1px 3px rgba(0,0,0,.3),0 4px 16px rgba(0,0,0,.2);
  }
}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:var(--off);color:var(--text);min-height:100vh}

/* HEADER */
.header{background:linear-gradient(135deg,var(--g1),#0f4d22);padding:0;position:relative;overflow:hidden}
.header-inner{max-width:720px;margin:0 auto;padding:2rem 1.5rem 1.5rem;position:relative;z-index:1}
.header-top{display:flex;align-items:center;gap:14px;margin-bottom:1rem}
.logo-box{width:48px;height:48px;background:rgba(255,255,255,.15);border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid rgba(255,255,255,.2)}
.logo-box svg{width:26px;height:26px;fill:#fff}
.logo-text{color:#fff;min-width:0}
.logo-text h1{font-family:'DM Serif Display',serif;font-size:15px;line-height:1.3;letter-spacing:.01em}
.logo-text p{font-size:11px;opacity:.7;margin-top:2px}
.header-partners{display:flex;align-items:center;justify-content:center;gap:1.25rem;flex-wrap:wrap;margin-bottom:.9rem;padding:.5rem 0}
.header-partners img{height:26px;width:auto;opacity:.9;transition:opacity .2s;filter:brightness(0) invert(1);object-fit:contain;max-width:120px}
.header-partners img:hover{opacity:1}
.header-tagline{font-size:22px;font-family:'DM Serif Display',serif;color:#fff;line-height:1.3;margin-bottom:.4rem}
.header-tagline em{font-style:italic;opacity:.8}
.header-sub{font-size:13px;color:rgba(255,255,255,.7);line-height:1.5}
.header-deco{position:absolute;right:-40px;top:-40px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.04);pointer-events:none}
.header-deco2{position:absolute;right:30px;bottom:-60px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.03);pointer-events:none}

/* MAIN */
.main{max-width:720px;margin:0 auto;padding:1.5rem 1.25rem 3rem}

/* SEARCH CARD */
.search-card{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);box-shadow:var(--shadow);padding:1.5rem;margin-bottom:1.25rem}
.search-label{font-size:12px;font-weight:600;color:var(--text2);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.75rem}
.search-row{display:flex;gap:8px}
.search-input{flex:1;min-width:0;padding:11px 16px;border:1.5px solid var(--border);border-radius:var(--radius-sm);font-size:14px;font-family:'DM Sans',sans-serif;background:var(--off);color:var(--text);outline:none;transition:border .25s,box-shadow .25s}
.search-input:focus{border-color:var(--g2);background:var(--white);box-shadow:0 0 0 3px rgba(45,145,68,.1)}
.search-input::placeholder{color:var(--text3)}
.btn-buscar{padding:11px 18px;background:var(--g1);color:#fff;border:none;border-radius:var(--radius-sm);font-size:13px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;transition:background .2s;white-space:nowrap;display:flex;align-items:center;gap:6px;flex-shrink:0}
.btn-buscar:hover{background:var(--g2)}
.btn-buscar svg{width:15px;height:15px;fill:#fff;flex-shrink:0}
.search-hint{font-size:11px;color:var(--text3);margin-top:.6rem;display:flex;align-items:center;gap:5px;line-height:1.4}
.search-hint svg{width:13px;height:13px;fill:var(--text3);flex-shrink:0}

/* RESULT */
.result{display:none;animation:fadeUp .3s ease}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.result.visible{display:block}

.profile-card{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);box-shadow:var(--shadow);overflow:hidden;margin-bottom:1rem}
.profile-header{background:linear-gradient(135deg,var(--g1),#0f4d22);padding:1.25rem 1.5rem;display:flex;align-items:flex-start;gap:14px}
.avatar{width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-family:'DM Serif Display',serif;font-size:20px;color:#fff;flex-shrink:0}
.profile-name{color:#fff;min-width:0;flex:1}
.profile-name h2{font-family:'DM Serif Display',serif;font-size:18px;line-height:1.2;word-break:break-word}
.profile-name p{font-size:12px;opacity:.75;margin-top:3px;word-break:break-all}
.badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.badge{padding:3px 10px;border-radius:20px;font-size:11px;font-weight:500;background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.2)}
.badge.activo{background:rgba(255,255,255,.25)}

.profile-body{padding:1.25rem 1.5rem}
.section-title{font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.75rem;display:flex;align-items:center;gap:6px}
.section-title svg{width:14px;height:14px;fill:var(--text3);flex-shrink:0}
.info-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:1.25rem}
.info-item{background:var(--off);border-radius:var(--radius-sm);padding:10px 12px;border:1px solid var(--border2)}
.info-item .lbl{font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.05em;margin-bottom:3px}
.info-item .val{font-size:13px;color:var(--text);font-weight:500;word-break:break-word}

/* PROGRESS */
.prog-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:1.25rem}
.prog-stat{background:var(--g-light);border-radius:var(--radius-sm);padding:12px 8px;text-align:center;border:1px solid var(--g-mid)}
.prog-stat .pn{font-family:'DM Serif Display',serif;font-size:22px;color:var(--g1);line-height:1}
.prog-stat .pl{font-size:11px;color:var(--text2);margin-top:4px;line-height:1.3}
.prog-bar-wrap{margin-bottom:1.25rem}
.prog-bar-label{display:flex;justify-content:space-between;font-size:12px;color:var(--text2);margin-bottom:6px}
.prog-bar-bg{height:10px;background:var(--border2);border-radius:5px;overflow:hidden;border:1px solid var(--border)}
.prog-bar-fill{height:100%;background:linear-gradient(90deg,var(--g1),var(--g3));border-radius:5px;transition:width .8s cubic-bezier(.4,0,.2,1)}

/* MÓDULOS TABLE */
.mod-table{width:100%;border-collapse:collapse;font-size:12.5px}
.mod-table th{text-align:left;padding:8px 10px;color:var(--text3);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:.06em;border-bottom:1px solid var(--border)}
.mod-table td{padding:9px 10px;border-bottom:1px solid var(--border2);color:var(--text);vertical-align:middle}
.mod-table tr:last-child td{border-bottom:none}
.mod-table tr:hover td{background:var(--off)}
.pill-done{background:var(--g-light);color:var(--g1);padding:3px 9px;border-radius:12px;font-size:11px;font-weight:500;border:1px solid var(--g-mid);white-space:nowrap;display:inline-block}
.pill-pend{background:var(--border2);color:var(--text3);padding:3px 9px;border-radius:12px;font-size:11px;display:inline-block}

/* DIVIDER */
.divider{height:1px;background:var(--border);margin:1.25rem 0}

/* ERROR / EMPTY */
.msg-card{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);padding:2.5rem 1.5rem;text-align:center;box-shadow:var(--shadow)}
.msg-card svg{width:40px;height:40px;fill:var(--text3);margin-bottom:1rem;opacity:.5}
.msg-card h3{font-family:'DM Serif Display',serif;font-size:17px;color:var(--text);margin-bottom:.4rem}
.msg-card p{font-size:13px;color:var(--text2);line-height:1.5}

/* LOADING */
.loading{display:none;text-align:center;padding:2rem}
.loading.visible{display:block}
.spinner{width:32px;height:32px;border:3px solid var(--border);border-top-color:var(--g1);border-radius:50%;animation:spin .7s linear infinite;margin:0 auto 12px}
@keyframes spin{to{transform:rotate(360deg)}}
.loading p{font-size:13px;color:var(--text2)}

/* FOOTER */
.footer{text-align:center;padding:2rem 1.5rem 1.5rem;font-size:11px;color:var(--text3);border-top:1px solid var(--border);margin-top:2rem}
.footer a{color:var(--g2);text-decoration:none}
.footer a:hover{text-decoration:underline}
.footer-logos{display:flex;align-items:center;justify-content:center;gap:1.5rem;flex-wrap:wrap;margin-bottom:1.25rem}
.footer-logos img{height:28px;width:auto;opacity:.55;transition:opacity .2s;object-fit:contain;max-width:100px}
.footer-logos img:hover{opacity:.85}
.footer-text{font-size:11px;color:var(--text3);line-height:1.8}
.footer-creator{margin-top:1rem;padding-top:.75rem;border-top:1px solid var(--border2);font-size:10px;color:var(--text3)}
.footer-creator a{color:var(--g2)}

/* ── RESPONSIVE ─────────────────────────────── */
@media(max-width:640px){
  .header-inner{padding:1.5rem 1.25rem 1.25rem}
  .header-partners img{height:22px}
  .header-partners{gap:1rem}
  .header-tagline{font-size:19px}
  .main{padding:1.25rem 1rem 2.5rem}
  .profile-header{padding:1rem 1.25rem}
  .profile-body{padding:1rem 1.25rem}
  .info-grid{grid-template-columns:repeat(2,1fr)}
  .footer-logos img{height:22px}
  .footer-logos{gap:1rem}
}

@media(max-width:480px){
  .header-inner{padding:1.25rem 1rem 1rem}
  .header-top{gap:10px}
  .logo-box{width:42px;height:42px}
  .logo-box svg{width:22px;height:22px}
  .logo-text h1{font-size:13px}
  .logo-text p{font-size:10px}
  .header-partners img{height:19px;max-width:90px}
  .header-partners{gap:.85rem;margin-bottom:.6rem}
  .header-tagline{font-size:17px}
  .header-sub{font-size:12px}
  .main{padding:1rem .75rem 2rem}
  .search-card{padding:1.15rem}
  .search-input{font-size:13px;padding:10px 12px}
  .btn-buscar{font-size:12px;padding:10px 14px}
  .search-row{flex-direction:column}
  .btn-buscar{justify-content:center;width:100%}
  .search-hint{font-size:10px}
  .msg-card{padding:2rem 1rem}
  .msg-card h3{font-size:15px}
  .msg-card p{font-size:12px}
  .profile-header{flex-direction:column;align-items:center;text-align:center;padding:.9rem 1rem;gap:10px}
  .profile-name h2{font-size:16px}
  .badges{justify-content:center}
  .profile-body{padding:.9rem 1rem}
  .info-grid{grid-template-columns:1fr 1fr;gap:6px}
  .info-item{padding:8px 10px}
  .info-item .lbl{font-size:9px}
  .info-item .val{font-size:12px}
  .prog-summary{grid-template-columns:repeat(3,1fr);gap:6px}
  .prog-stat{padding:10px 4px}
  .prog-stat .pn{font-size:17px}
  .prog-stat .pl{font-size:10px}
  .prog-bar-label{font-size:11px}
  .section-title{font-size:10px}
  .mod-table{font-size:11.5px}
  .mod-table th{padding:6px 8px;font-size:9px}
  .mod-table td{padding:7px 8px}
  .mod-table th:nth-child(3),.mod-table td:nth-child(3){display:none}
  .pill-done,.pill-pend{font-size:10px;padding:2px 7px}
  .avatar{width:44px;height:44px;font-size:17px}
  .footer{padding:1.5rem 1rem 1.25rem}
  .footer-logos img{height:18px}
  .footer-logos{gap:.75rem}
  .footer-text{font-size:10px}
  .footer-creator{font-size:9px}
}

@media(max-width:360px){
  .info-grid{grid-template-columns:1fr}
  .prog-summary{grid-template-columns:1fr 1fr;gap:5px}
  .header-partners img{height:16px;max-width:75px}
  .header-partners{gap:.6rem}
  .footer-logos img{height:16px;max-width:70px}
  .footer-logos{gap:.5rem}
  .header-tagline{font-size:15px}
}
</style>
</head>
<body>

<div class="header">
  <div class="header-deco" aria-hidden="true"></div>
  <div class="header-deco2" aria-hidden="true"></div>
  <div class="header-inner">
    <div class="header-top">
      <div class="logo-box" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2zm-1 13l-3-3 1.41-1.41L11 12.17l4.59-4.58L17 9l-6 6z"/></svg>
      </div>
      <div class="logo-text">
        <h1>Fundación Desarrollando &amp; FGLG</h1>
        <p>Programa de formación docente</p>
      </div>
    </div>
    <div class="header-partners" role="list" aria-label="Organizaciones aliadas">
      <img src="https://www.fundaciontelefonica.com/wp-content/uploads/2024/11/navbar-logo.svg"
           alt="Fundación Telefónica" role="listitem"
           loading="lazy" onerror="this.style.display='none'"/>
      <img src="https://fglg.org.pa/wp-content/uploads/2020/03/logo-fundacion-gabriel-lewis-galindo.png"
           alt="Fundación Gabriel Lewis Galindo" role="listitem"
           loading="lazy" onerror="this.style.display='none'"/>
    </div>
    <div class="header-tagline">Inteligencia artificial<br/><em>aplicada a la educación</em></div>
    <div class="header-sub">Consulta tu avance en el curso. Ingresa tu correo electrónico o número de cédula.</div>
  </div>
</div>

<main class="main">
  <div class="search-card">
    <div class="search-label">Buscar docente</div>
    <div class="search-row">
      <input class="search-input" id="searchInput" type="text"
        placeholder="Correo o cédula (ej: 8-123-456)"
        autocomplete="off" autocorrect="off" spellcheck="false"
        aria-label="Correo electrónico o número de cédula"/>
      <button class="btn-buscar" onclick="buscar()" aria-label="Consultar avance">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        Consultar
      </button>
    </div>
    <div class="search-hint">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
      Solo puedes ver tus propios datos. Cédula y datos de contacto están protegidos.
    </div>
  </div>

  <div class="loading" id="loading" aria-live="polite">
    <div class="spinner" aria-hidden="true"></div>
    <p>Consultando tu avance…</p>
  </div>

  <div class="result" id="result" aria-live="polite"></div>
</main>

<footer class="footer">
  <div class="footer-logos" role="list" aria-label="Organizaciones">
    <img src="https://profuturo.education/wp-content/uploads/2022/09/profuturo-logo.png"
         alt="ProFuturo" role="listitem" loading="lazy" onerror="this.style.display='none'"/>
    <img src="https://www.fundaciontelefonica.com/wp-content/uploads/2024/11/navbar-logo.svg"
         alt="Fundación Telefónica" role="listitem" loading="lazy" onerror="this.style.display='none'"/>
    <img src="https://profuturo.education/wp-content/uploads/2022/09/logo-caixa.png"
         alt="Caixa" role="listitem" loading="lazy" onerror="this.style.display='none'"/>
    <img src="https://fglg.org.pa/wp-content/uploads/2020/03/logo-fundacion-gabriel-lewis-galindo.png"
         alt="FGLG" role="listitem" loading="lazy" onerror="this.style.display='none'"/>
  </div>
  <div class="footer-text">
    Fundación Desarrollando &amp; Fundación Gabriel Lewis Galindo &nbsp;·&nbsp; Programa IA Aplicada a la Educación<br/>
    <a href="admin.html">Acceso administrador</a>
  </div>
  <div class="footer-creator">
    Creado por: <a href="https://info.jorgepolanco.workers.dev" target="_blank" rel="noopener noreferrer">Jorge Polanco</a>
  </div>
</footer>

<script>
const WORKER_URL = '';

async function buscar(){
  const q = document.getElementById('searchInput').value.trim();
  if(!q){ alert('Por favor ingresa tu correo o cédula.'); return; }

  document.getElementById('loading').classList.add('visible');
  document.getElementById('result').classList.remove('visible');
  document.getElementById('result').innerHTML = '';

  let data = null;
  try {
    const res = await fetch(\`\${WORKER_URL}/buscar?q=\${encodeURIComponent(q)}\`);
    const json = await res.json();
    if(!json.error && json.docente){
      data = json.docente;
      data.progreso = (json.progreso || []).map(p => ({
        nombre: p.nombre || '',
        tipo: p.tipo || 'modulo',
        puntaje: p.puntaje || 0,
        fecha: p.fecha || null,
        completado: p.completado || false,
      }));
    }
  } catch(e){ data = null; }

  document.getElementById('loading').classList.remove('visible');

  if(!data){
    document.getElementById('result').innerHTML = \`
      <div class="msg-card">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
        <h3>No encontrado</h3>
        <p>No hay un docente registrado con ese correo o cédula.<br/>Verifica que los datos estén escritos correctamente.</p>
      </div>\`;
    document.getElementById('result').classList.add('visible');
    return;
  }
  renderDocente(data);
}

function renderDocente(d){
  const prog = d.progreso || [];
  const mods = prog.filter(p=>p.tipo==='modulo');
  const cuests = prog.filter(p=>p.tipo==='cuestionario');
  const enc = prog.filter(p=>p.tipo==='encuesta');
  // FIX: evitar división por cero
  const modDone = mods.filter(p=>p.completado).length;
  const pct = mods.length > 0 ? Math.round((modDone/mods.length)*100) : 0;
  const initials = ((d.nombre||'')[0]||'') + ((d.apellido||'')[0]||'');
  const promedio = (() => {
    const vals = prog.filter(p=>p.completado && p.puntaje>0).map(p=>p.puntaje);
    return vals.length ? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) : 0;
  })();

  function fila(item){
    const pill = item.completado
      ? \`<span class="pill-done">\${item.tipo==='encuesta'?'Completada':item.puntaje+'/100'}</span>\`
      : \`<span class="pill-pend">Pendiente</span>\`;
    return \`<tr>
      <td>\${item.nombre}</td>
      <td>\${pill}</td>
      <td style="color:var(--text3)">\${item.fecha||'—'}</td>
    </tr>\`;
  }

  function seccion(titulo, iconPath, items){
    if(!items.length) return '';
    return \`
      <div class="section-title">
        <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:var(--text3)" aria-hidden="true"><path d="\${iconPath}"/></svg>
        \${titulo}
      </div>
      <div style="overflow-x:auto;margin-bottom:1.25rem">
      <table class="mod-table">
        <tr><th>Nombre</th><th>Resultado</th><th>Fecha finalización</th></tr>
        \${items.map(fila).join('')}
      </table></div>\`;
  }

  document.getElementById('result').innerHTML = \`
    <div class="profile-card">
      <div class="profile-header">
        <div class="avatar" aria-hidden="true">\${initials}</div>
        <div class="profile-name">
          <h2>\${d.nombre||''} \${d.apellido||''}</h2>
          <p>\${d.correo_electronico||''}</p>
          <div class="badges">
            <span class="badge activo">\${d.estado||'—'}</span>
            \${d.tipo_usuario ? \`<span class="badge">\${d.tipo_usuario}</span>\` : ''}
            \${d.perfil_nivel ? \`<span class="badge">\${d.perfil_nivel}</span>\` : ''}
          </div>
        </div>
      </div>
      <div class="profile-body">
        <div class="section-title">
          <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:var(--text3)" aria-hidden="true"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          Información personal
        </div>
        <div class="info-grid">
          \${d.provincia?\`<div class="info-item"><div class="lbl">Provincia</div><div class="val">\${d.provincia}</div></div>\`:''}
          \${d.distrito?\`<div class="info-item"><div class="lbl">Distrito</div><div class="val">\${d.distrito}</div></div>\`:''}
          \${d.corregimiento?\`<div class="info-item"><div class="lbl">Corregimiento</div><div class="val">\${d.corregimiento}</div></div>\`:''}
          \${d.ambito?\`<div class="info-item"><div class="lbl">Ámbito</div><div class="val">\${d.ambito}</div></div>\`:''}
          \${d.genero?\`<div class="info-item"><div class="lbl">Género</div><div class="val">\${d.genero}</div></div>\`:''}
          \${d.institucion?\`<div class="info-item"><div class="lbl">Institución</div><div class="val">\${d.institucion}</div></div>\`:''}
          \${d.tipo_institucion?\`<div class="info-item"><div class="lbl">Tipo institución</div><div class="val">\${d.tipo_institucion}</div></div>\`:''}
          \${d.perfil_pf?\`<div class="info-item"><div class="lbl">Perfil PF</div><div class="val">\${d.perfil_pf}</div></div>\`:''}
          \${d.had?\`<div class="info-item"><div class="lbl">HAD</div><div class="val">\${d.had}</div></div>\`:''}
        </div>
        <div class="divider"></div>
        <div class="section-title">
          <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:var(--text3)" aria-hidden="true"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/></svg>
          Progreso en el curso
        </div>
        <div class="prog-summary">
          <div class="prog-stat"><div class="pn">\${modDone}/\${mods.length}</div><div class="pl">Módulos</div></div>
          <div class="prog-stat"><div class="pn">\${pct}%</div><div class="pl">Avance</div></div>
          <div class="prog-stat"><div class="pn">\${promedio>0?promedio:'—'}</div><div class="pl">Promedio</div></div>
        </div>
        <div class="prog-bar-wrap">
          <div class="prog-bar-label"><span>Progreso general</span><span style="font-weight:600;color:var(--g1)">\${pct}%</span></div>
          <div class="prog-bar-bg"><div class="prog-bar-fill" style="width:0%" id="progFill"></div></div>
        </div>
        \${seccion('Módulos del curso','M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 14H8v-2h8v2zm0-4H8v-2h8v2zm-2-4H8V6h6v2z',mods)}
        \${seccion('Cuestionarios','M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z',cuests)}
        \${seccion('Encuesta de satisfacción','M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm4.24 16L12 15.45 7.77 18l1.12-4.81-3.73-3.23 4.92-.42L12 5l1.92 4.53 4.92.42-3.73 3.23L16.23 18z',enc)}
      </div>
    </div>\`;

  document.getElementById('result').classList.add('visible');
  setTimeout(()=>{
    const el = document.getElementById('progFill');
    if(el) el.style.width = pct+'%';
  }, 100);
}

document.getElementById('searchInput').addEventListener('keydown', e => {
  if(e.key==='Enter') buscar();
});
</script>
</body>
</html>
`;

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<meta name="description" content="Panel Administrador — IA Aplicada a la Educación FGLG"/>
<title>Panel Administrador — IA Aplicada a la Educación | FGLG</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<style>
:root{
  --g1:#1a6b2f;--g2:#2d9144;--g3:#3aad56;
  --g-light:#e8f5ec;--g-mid:#c6e8cc;
  --white:#ffffff;--off:#f7faf8;
  --text:#1a2e1f;--text2:#4a6652;--text3:#8aaa90;
  --border:#d4e8d8;--border2:#eaf3ec;
  --shadow:0 1px 3px rgba(26,107,47,.08),0 4px 16px rgba(26,107,47,.06);
  --red:#dc2626;--red-light:#fee2e2;
  --radius:14px;--radius-sm:8px;
}
@media(prefers-color-scheme:dark){
  :root{
    --white:#0d1f12;--off:#0a1a0e;
    --text:#e2f0e6;--text2:#8aaa90;--text3:#4a6652;
    --border:#1e3825;--border2:#162a1c;
    --g-light:#0e2015;--g-mid:#1a3020;
    --shadow:0 1px 3px rgba(0,0,0,.3),0 4px 16px rgba(0,0,0,.25);
    --red-light:#2a0a0a;
  }
}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:var(--off);color:var(--text);min-height:100vh}

/* ── LOGIN ── */
#loginScreen{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:1.5rem}
.login-box{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);box-shadow:var(--shadow);padding:2rem;max-width:360px;width:100%}
.login-logo{width:52px;height:52px;background:var(--g1);border-radius:12px;display:flex;align-items:center;justify-content:center;margin:0 auto 1.25rem}
.login-logo svg{width:28px;height:28px;fill:#fff}
.login-title{font-family:'DM Serif Display',serif;font-size:20px;text-align:center;margin-bottom:.3rem}
.login-sub{font-size:12px;color:var(--text2);text-align:center;margin-bottom:1.5rem;line-height:1.4}
.field-label{font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:.4rem}
.field-input{width:100%;padding:10px 14px;border:1.5px solid var(--border);border-radius:var(--radius-sm);font-size:14px;font-family:'DM Sans',sans-serif;background:var(--off);color:var(--text);outline:none;transition:border .2s;margin-bottom:1rem}
.field-input:focus{border-color:var(--g2);box-shadow:0 0 0 3px rgba(45,145,68,.1)}
.btn-primary{width:100%;padding:11px;background:var(--g1);color:#fff;border:none;border-radius:var(--radius-sm);font-size:14px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;transition:background .2s}
.btn-primary:hover{background:var(--g2)}
.btn-primary:disabled{opacity:.5;cursor:not-allowed}
.login-error{background:var(--red-light);color:var(--red);border-radius:var(--radius-sm);padding:8px 12px;font-size:12px;margin-bottom:1rem;display:none;border:1px solid rgba(220,38,38,.2)}
.back-link{display:block;text-align:center;margin-top:1rem;font-size:12px;color:var(--text3)}
.back-link a{color:var(--g2);text-decoration:none}
.back-link a:hover{text-decoration:underline}

/* ── ADMIN APP ── */
#adminApp{display:none}

/* ── TOPBAR ── */
.topbar{background:linear-gradient(135deg,var(--g1),#0f4d22);padding:.75rem 1.25rem;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;position:sticky;top:0;z-index:100}
.topbar-left{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.topbar-logo{width:34px;height:34px;background:rgba(255,255,255,.15);border-radius:8px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.2);flex-shrink:0}
.topbar-logo svg{width:18px;height:18px;fill:#fff}
.topbar-text{min-width:0}
.topbar-title{font-size:13px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.topbar-sub{font-size:11px;color:rgba(255,255,255,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.btn-logout{padding:6px 12px;background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:6px;font-size:12px;font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif;white-space:nowrap;flex-shrink:0;transition:background .2s}
.btn-logout:hover{background:rgba(255,255,255,.25)}

/* ── TABS ── */
.tab-bar{background:var(--white);border-bottom:1px solid var(--border);padding:0 1rem;display:flex;gap:0;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.tab-bar::-webkit-scrollbar{display:none}
.tab-btn{padding:.8rem 1rem;font-size:13px;font-weight:500;color:var(--text2);border:none;background:transparent;cursor:pointer;border-bottom:2.5px solid transparent;font-family:'DM Sans',sans-serif;white-space:nowrap;transition:color .2s;flex-shrink:0}
.tab-btn.on{color:var(--g1);border-bottom-color:var(--g1)}
.tab-btn:hover:not(.on){color:var(--g1)}

/* ── CONTENT ── */
.content{max-width:900px;margin:0 auto;padding:1.5rem 1.25rem 3rem}
.tab-panel{display:none}.tab-panel.on{display:block}

/* ── CARDS ── */
.card{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);box-shadow:var(--shadow);padding:1.25rem;margin-bottom:1.25rem}
.card-title{font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.9rem;display:flex;align-items:center;gap:6px}
.card-title svg{width:14px;height:14px;fill:var(--text3);flex-shrink:0}

/* ── SEARCH ── */
.search-row{display:flex;gap:8px}
.search-input{flex:1;min-width:0;padding:10px 14px;border:1.5px solid var(--border);border-radius:var(--radius-sm);font-size:13px;font-family:'DM Sans',sans-serif;background:var(--off);color:var(--text);outline:none;transition:border .2s}
.search-input:focus{border-color:var(--g2);box-shadow:0 0 0 3px rgba(45,145,68,.1)}
.search-input::placeholder{color:var(--text3)}
.btn-search{padding:10px 18px;background:var(--g1);color:#fff;border:none;border-radius:var(--radius-sm);font-size:13px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;white-space:nowrap;flex-shrink:0;transition:background .2s}
.btn-search:hover{background:var(--g2)}

/* ── DOCENTE CARD ── */
.docente-card{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);overflow:hidden;box-shadow:var(--shadow)}
.doc-header{background:linear-gradient(135deg,var(--g1),#0f4d22);padding:1.1rem 1.25rem;display:flex;align-items:flex-start;gap:12px}
.doc-av{width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-family:'DM Serif Display',serif;font-size:18px;color:#fff;flex-shrink:0}
.doc-name{min-width:0;flex:1}
.doc-name h2{font-family:'DM Serif Display',serif;font-size:17px;color:#fff;word-break:break-word}
.doc-name p{font-size:12px;color:rgba(255,255,255,.7);margin-top:2px;word-break:break-all}
.doc-badges{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}
.doc-badge{padding:2px 9px;border-radius:12px;font-size:10px;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.2)}
.doc-body{padding:1.1rem 1.25rem}

/* ── INFO GRID ── */
.info-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:7px;margin-bottom:1rem}
.info-item{background:var(--off);border-radius:var(--radius-sm);padding:9px 11px;border:1px solid var(--border2)}
.info-item .lbl{font-size:10px;color:var(--text3);text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}
.info-item .val{font-size:12.5px;color:var(--text);font-weight:500;word-break:break-word}
.info-item.sensible .val{color:var(--g1)}

/* ── SECTION LABEL ── */
.sec-label{font-size:10px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin:1rem 0 .6rem;display:flex;align-items:center;gap:5px}

/* ── TABLE ── */
.mod-table{width:100%;border-collapse:collapse;font-size:12px}
.mod-table th{text-align:left;padding:7px 9px;color:var(--text3);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:.06em;border-bottom:1px solid var(--border)}
.mod-table td{padding:8px 9px;border-bottom:1px solid var(--border2);color:var(--text);vertical-align:middle}
.mod-table tr:last-child td{border-bottom:none}
.mod-table tr:hover td{background:var(--off)}
.pill-done{background:var(--g-light);color:var(--g1);padding:2px 8px;border-radius:10px;font-size:11px;font-weight:500;border:1px solid var(--g-mid);white-space:nowrap;display:inline-block}
.pill-pend{background:var(--border2);color:var(--text3);padding:2px 8px;border-radius:10px;font-size:11px;display:inline-block}

/* ── PROGRESS BAR ── */
.prog-bar-bg{height:8px;background:var(--border2);border-radius:4px;overflow:hidden;border:1px solid var(--border);margin-bottom:1rem}
.prog-bar-fill{height:100%;background:linear-gradient(90deg,var(--g1),var(--g3));border-radius:4px;transition:width .8s cubic-bezier(.4,0,.2,1)}

/* ── DROP ZONE ── */
.drop-zone{border:2px dashed var(--border);border-radius:var(--radius);padding:2.5rem 1.5rem;text-align:center;cursor:pointer;transition:all .2s;margin-bottom:1rem;background:var(--off)}
.drop-zone:hover,.drop-zone.over{border-color:var(--g2);background:var(--g-light)}
.drop-zone svg{width:40px;height:40px;fill:var(--text3);margin-bottom:.75rem;opacity:.6}
.drop-zone h3{font-size:14px;font-weight:600;color:var(--text);margin-bottom:.25rem}
.drop-zone p{font-size:12px;color:var(--text2);line-height:1.5}
.drop-zone .ext{font-size:11px;color:var(--text3);margin-top:.4rem}
#fileInput{display:none}

/* ── FILE SELECTED ── */
.file-selected{background:var(--g-light);border:1px solid var(--g-mid);border-radius:var(--radius-sm);padding:10px 14px;margin-bottom:1rem;display:none;align-items:center;gap:10px}
.file-selected svg{width:20px;height:20px;fill:var(--g1);flex-shrink:0}
.fn{font-size:13px;font-weight:500;color:var(--g1);word-break:break-all}
.fs{font-size:11px;color:var(--text2);margin-top:2px}
.btn-clear{margin-left:auto;background:none;border:none;color:var(--text3);cursor:pointer;font-size:18px;line-height:1;padding:0 4px;flex-shrink:0}

/* ── IMPORT PROGRESS ── */
.import-progress{display:none;margin-bottom:1rem}
.ip-label{display:flex;justify-content:space-between;font-size:12px;color:var(--text2);margin-bottom:6px}
.ip-bar-bg{height:10px;background:var(--border2);border-radius:5px;overflow:hidden;border:1px solid var(--border)}
.ip-bar-fill{height:100%;background:linear-gradient(90deg,var(--g1),var(--g3));border-radius:5px;width:0%;transition:width .3s}

/* ── LOG ── */
.log-box{background:var(--off);border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px 12px;font-size:11px;font-family:monospace;color:var(--text2);max-height:200px;overflow-y:auto;line-height:1.7;display:none}
.log-ok{color:var(--g1)}.log-warn{color:#d97706}.log-err{color:var(--red)}

/* ── ALERTS ── */
.alert{border-radius:var(--radius-sm);padding:10px 14px;font-size:12px;margin-bottom:1rem;display:flex;align-items:flex-start;gap:8px;line-height:1.5}
.alert svg{width:16px;height:16px;flex-shrink:0;margin-top:1px}
.alert-ok{background:var(--g-light);color:var(--g1);border:1px solid var(--g-mid)}
.alert-ok svg{fill:var(--g1)}
.alert-err{background:var(--red-light);color:var(--red);border:1px solid rgba(220,38,38,.25)}
.alert-err svg{fill:var(--red)}

/* ── STATS ── */
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:1.25rem}
.stat-card{background:var(--white);border:1px solid var(--border);border-radius:var(--radius);padding:1.1rem;box-shadow:var(--shadow);text-align:center}
.stat-n{font-family:'DM Serif Display',serif;font-size:28px;color:var(--g1);line-height:1}
.stat-l{font-size:11px;color:var(--text2);margin-top:5px;line-height:1.3}

/* ── MSG CARD ── */
.msg-card{background:var(--white);border-radius:var(--radius);border:1px solid var(--border);padding:2.5rem 1.5rem;text-align:center;box-shadow:var(--shadow)}
.msg-card svg{width:36px;height:36px;fill:var(--text3);margin-bottom:.75rem;opacity:.5}
.msg-card p{font-size:13px;color:var(--text2);line-height:1.5}

/* ── LOADING ── */
.loading-sm{text-align:center;padding:2rem;color:var(--text2);font-size:13px}
.spinner{width:28px;height:28px;border:2.5px solid var(--border);border-top-color:var(--g1);border-radius:50%;animation:spin .7s linear infinite;margin:0 auto 10px}
@keyframes spin{to{transform:rotate(360deg)}}

/* ── FORMATO CSV ── */
.csv-cols{background:var(--off);border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px 12px;margin-top:8px;font-family:monospace;font-size:10.5px;color:var(--text2);line-height:1.9;overflow-x:auto;white-space:nowrap}

/* ══════════════════════════════════
   RESPONSIVE
══════════════════════════════════ */
@media(max-width:640px){
  .content{padding:1.25rem 1rem 2.5rem}
  .topbar-sub{display:none}
  .stats-grid{grid-template-columns:repeat(2,1fr)}
  .stat-n{font-size:24px}
}

@media(max-width:480px){
  .content{padding:1rem .75rem 2.5rem}
  .card{padding:1rem}
  /* Búsqueda: stack vertical en móvil */
  .search-row{flex-direction:column}
  .btn-search{width:100%;justify-content:center;text-align:center}
  /* doc-header stack en móvil */
  .doc-header{flex-direction:column;align-items:center;text-align:center;gap:10px}
  .doc-name h2{font-size:15px}
  .doc-badges{justify-content:center}
  /* tablas: ocultar columna fecha */
  .mod-table th:nth-child(3),.mod-table td:nth-child(3){display:none}
  .mod-table{font-size:11.5px}
  .mod-table th{padding:6px 7px;font-size:9px}
  .mod-table td{padding:7px 7px}
  .pill-done,.pill-pend{font-size:10px;padding:2px 6px}
  /* info grid */
  .info-grid{grid-template-columns:1fr 1fr;gap:6px}
  .info-item{padding:8px 9px}
  .info-item .lbl{font-size:9px}
  .info-item .val{font-size:12px}
  /* stats */
  .stats-grid{grid-template-columns:repeat(2,1fr);gap:8px}
  .stat-n{font-size:22px}
  .stat-l{font-size:10px}
  /* login */
  .login-box{padding:1.5rem 1.25rem}
  .login-title{font-size:18px}
  /* drop zone */
  .drop-zone{padding:1.75rem 1rem}
  .drop-zone h3{font-size:13px}
  .drop-zone p{font-size:11px}
  /* topbar */
  .topbar{padding:.65rem 1rem}
  .topbar-title{font-size:12px}
  .btn-logout{padding:5px 10px;font-size:11px}
  /* tabs */
  .tab-btn{padding:.75rem .75rem;font-size:12px}
}

@media(max-width:360px){
  .info-grid{grid-template-columns:1fr}
  .stats-grid{grid-template-columns:1fr 1fr}
  .drop-zone{padding:1.25rem .75rem}
  .content{padding:.75rem .6rem 2rem}
  .topbar-logo{width:28px;height:28px}
  .topbar-logo svg{width:15px;height:15px}
}
</style>
</head>
<body>

<!-- ══════════ LOGIN ══════════ -->
<div id="loginScreen">
  <div class="login-box">
    <div class="login-logo" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 4l5 2.18V11c0 3.5-2.33 6.79-5 7.93C9.33 17.79 7 14.5 7 11V7.18L12 5z"/></svg>
    </div>
    <div class="login-title">Panel Administrador</div>
    <div class="login-sub">Inteligencia artificial aplicada a la educación — FGLG</div>
    <div class="login-error" id="loginError" role="alert">Contraseña incorrecta. Intenta nuevamente.</div>
    <div class="field-label">Contraseña</div>
    <input class="field-input" id="passInput" type="password" placeholder="••••••••••" autocomplete="current-password"/>
    <button class="btn-primary" id="btnLogin" onclick="login()">Ingresar al panel</button>
    <div class="back-link"><a href="index.html">← Volver a la página pública</a></div>
  </div>
</div>

<!-- ══════════ ADMIN APP ══════════ -->
<div id="adminApp">
  <div class="topbar" role="banner">
    <div class="topbar-left">
      <div class="topbar-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
      </div>
      <div class="topbar-text">
        <div class="topbar-title">Panel Administrador — FGLG</div>
        <div class="topbar-sub">IA Aplicada a la Educación</div>
      </div>
    </div>
    <button class="btn-logout" onclick="logout()">Cerrar sesión</button>
  </div>

  <nav class="tab-bar" role="tablist" aria-label="Secciones del panel">
    <button class="tab-btn on" role="tab" aria-selected="true"  onclick="switchTab(this,'tabBuscar')">🔍 Buscar docente</button>
    <button class="tab-btn"    role="tab" aria-selected="false" onclick="switchTab(this,'tabCSV')">📤 Subir archivo</button>
    <button class="tab-btn"    role="tab" aria-selected="false" onclick="switchTab(this,'tabStats')">📊 Resumen</button>
  </nav>

  <main class="content">

    <!-- TAB BUSCAR -->
    <div id="tabBuscar" class="tab-panel on" role="tabpanel">
      <div class="card">
        <div class="card-title">
          <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
          Buscar por correo o cédula — todos los datos
        </div>
        <div class="search-row">
          <input class="search-input" id="adminSearch" type="text"
            placeholder="Correo electrónico o cédula (ej: 8-123-456)"
            autocomplete="off" aria-label="Buscar docente"/>
          <button class="btn-search" onclick="adminBuscar()">Buscar</button>
        </div>
      </div>
      <div id="adminResult" aria-live="polite"></div>
    </div>

    <!-- TAB CSV -->
    <div id="tabCSV" class="tab-panel" role="tabpanel">
      <div class="card">
        <div class="card-title">
          <svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>
          Importar / actualizar docentes desde archivo
        </div>
        <div class="drop-zone" id="dropZone" onclick="document.getElementById('fileInput').click()" role="button" tabindex="0" aria-label="Seleccionar archivo para importar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
          <h3>Arrastra el archivo aquí</h3>
          <p>o haz clic para seleccionarlo desde tu computadora</p>
          <div class="ext">Formatos: .csv · .xlsx · .xls · .tsv</div>
        </div>
        <input type="file" id="fileInput" accept=".csv,.xlsx,.xls,.tsv" onchange="archivoSeleccionado(this)" aria-label="Seleccionar archivo"/>

        <div class="file-selected" id="fileSelected">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
          <div style="min-width:0;flex:1">
            <div class="fn" id="fileName">archivo.csv</div>
            <div class="fs" id="fileSize"></div>
          </div>
          <button class="btn-clear" onclick="limpiarArchivo()" aria-label="Quitar archivo">✕</button>
        </div>

        <div id="alertImport" aria-live="polite"></div>

        <div class="import-progress" id="importProgress" aria-live="polite">
          <div class="ip-label">
            <span id="progLabel">Importando…</span>
            <span id="progPct">0%</span>
          </div>
          <div class="ip-bar-bg"><div class="ip-bar-fill" id="progBar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div></div>
        </div>

        <div class="log-box" id="logBox" aria-label="Log de importación"></div>

        <button class="btn-primary" id="btnImport" onclick="importarCSV()" disabled style="margin-top:.5rem">
          Importar docentes al sistema
        </button>
      </div>

      <div class="card">
        <div class="card-title">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          Formato esperado del archivo
        </div>
        <p style="font-size:12px;color:var(--text2);line-height:1.7">
          Se aceptan archivos <strong>.csv</strong>, <strong>.xlsx</strong> y <strong>.xls</strong>. La primera fila debe contener los encabezados (el orden no importa):
        </p>
        <div class="csv-cols">
          Correo Electrónico · Nombre · Apellido · Cédula de identidad personal · Celular · Celular 2 (Opcional)<br/>
          Fecha de nacimiento · Género · Provincia · Distrito · Corregimiento · Ámbito<br/>
          Perfil o Nivel · Tipo de Institución · Institución a la que representa<br/>
          TIPO DE USUARIO · PERFIL PF · ESTADO · HAD · COMENTARIO<br/>
          Introducción a la IA · Introducción a la IA - Fecha de finalización · (y así cada módulo…)
        </div>
      </div>
    </div>

    <!-- TAB STATS -->
    <div id="tabStats" class="tab-panel" role="tabpanel">
      <div id="statsContent">
        <div class="loading-sm"><div class="spinner" aria-hidden="true"></div>Calculando estadísticas…</div>
      </div>
    </div>

  </main>
</div>

<script>
// ─── CONFIG ──────────────────────────────────────────────────────
const WORKER_URL = '';
let ADMIN_KEY = '';

// ─── LOGIN ───────────────────────────────────────────────────────
async function login() {
  const pass = document.getElementById('passInput').value.trim();
  if (!pass) return;
  const btn = document.getElementById('btnLogin');
  btn.disabled = true; btn.textContent = 'Verificando…';
  document.getElementById('loginError').style.display = 'none';

  try {
    const res = await fetch(\`\${WORKER_URL}/stats\`, {
      headers: { 'X-Admin-Key': pass }
    });
    if (res.status === 401) throw new Error('no autorizado');
    if (!res.ok) throw new Error('error servidor');

    ADMIN_KEY = pass;
    sessionStorage.setItem('fglg_admin_key', pass);
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminApp').style.display = 'block';
    cargarStats();
  } catch(e) {
    document.getElementById('loginError').style.display = 'block';
    document.getElementById('passInput').value = '';
    document.getElementById('passInput').focus();
  }
  btn.disabled = false; btn.textContent = 'Ingresar al panel';
}

function logout() {
  sessionStorage.removeItem('fglg_admin_key');
  ADMIN_KEY = '';
  location.reload();
}

document.getElementById('passInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') login();
});

// Restaurar sesión
const savedKey = sessionStorage.getItem('fglg_admin_key');
if (savedKey) {
  ADMIN_KEY = savedKey;
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminApp').style.display = 'block';
  cargarStats();
}

// ─── TABS ────────────────────────────────────────────────────────
function switchTab(el, id) {
  document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-selected','false'); });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('on'));
  el.classList.add('on'); el.setAttribute('aria-selected','true');
  document.getElementById(id).classList.add('on');
  if (id === 'tabStats') cargarStats();
}

// ─── BÚSQUEDA ADMIN ──────────────────────────────────────────────
async function adminBuscar() {
  const q = document.getElementById('adminSearch').value.trim();
  if (!q) { document.getElementById('adminResult').innerHTML = ''; return; }

  document.getElementById('adminResult').innerHTML =
    '<div class="msg-card"><div class="spinner" style="margin:0 auto" aria-label="Buscando…"></div></div>';

  try {
    const res = await fetch(\`\${WORKER_URL}/admin/buscar?q=\${encodeURIComponent(q.toLowerCase())}\`, {
      headers: { 'X-Admin-Key': ADMIN_KEY }
    });
    const json = await res.json();

    if (res.status === 401) {
      document.getElementById('adminResult').innerHTML =
        '<div class="msg-card"><p>⛔ Sesión expirada. Recarga la página para volver a ingresar.</p></div>';
      return;
    }
    if (json.error || !json.docente) {
      document.getElementById('adminResult').innerHTML = \`
        <div class="msg-card">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          <p>No se encontró ningún docente con ese correo o cédula.</p>
        </div>\`; return;
    }

    const d = json.docente;
    // FIX: proteger contra progreso vacío
    d.progreso = (json.progreso || []).map(p => ({
      nombre: p.nombre || '', tipo: p.tipo || 'modulo',
      puntaje: p.puntaje || 0, fecha: p.fecha || null, completado: p.completado || false,
    }));
    renderAdminDocente(d);
  } catch(e) {
    document.getElementById('adminResult').innerHTML =
      \`<div class="msg-card"><p>Error de conexión: \${e.message}</p></div>\`;
  }
}

document.getElementById('adminSearch').addEventListener('keydown', e => {
  if (e.key === 'Enter') adminBuscar();
});

function renderAdminDocente(d) {
  const mods  = d.progreso.filter(p => p.tipo === 'modulo');
  const cuests = d.progreso.filter(p => p.tipo === 'cuestionario');
  const enc   = d.progreso.filter(p => p.tipo === 'encuesta');
  const modDone = mods.filter(p => p.completado).length;
  // FIX: evitar NaN si mods está vacío
  const pct = mods.length > 0 ? Math.round((modDone / mods.length) * 100) : 0;
  const initials = ((d.nombre||'')[0]||'') + ((d.apellido||'')[0]||'');
  const promedio = (() => {
    const vals = d.progreso.filter(p => p.completado && p.puntaje > 0).map(p => p.puntaje);
    return vals.length ? Math.round(vals.reduce((a,b) => a+b, 0) / vals.length) : 0;
  })();

  function fila(item) {
    const pill = item.completado
      ? \`<span class="pill-done">\${item.tipo === 'encuesta' ? 'Completada' : item.puntaje + '/100'}</span>\`
      : \`<span class="pill-pend">Pendiente</span>\`;
    return \`<tr><td>\${item.nombre}</td><td>\${pill}</td><td style="color:var(--text3)">\${item.fecha || '—'}</td></tr>\`;
  }

  function tbl(titulo, items) {
    if (!items.length) return '';
    return \`<div class="sec-label">\${titulo}</div>
    <div style="overflow-x:auto;margin-bottom:1rem">
    <table class="mod-table">
      <thead><tr><th>Nombre</th><th>Resultado</th><th>Fecha</th></tr></thead>
      <tbody>\${items.map(fila).join('')}</tbody>
    </table></div>\`;
  }

  // FIX: verificar campos null/undefined antes de renderizar
  const safe = (v, fallback='—') => (v !== undefined && v !== null && v !== '') ? v : fallback;

  document.getElementById('adminResult').innerHTML = \`
    <div class="docente-card">
      <div class="doc-header">
        <div class="doc-av" aria-hidden="true">\${initials}</div>
        <div class="doc-name">
          <h2>\${safe(d.nombre,'')} \${safe(d.apellido,'')}</h2>
          <p>\${safe(d.correo_electronico)}</p>
          <div class="doc-badges">
            \${d.estado?\`<span class="doc-badge">\${d.estado}</span>\`:''}
            \${d.tipo_usuario?\`<span class="doc-badge">\${d.tipo_usuario}</span>\`:''}
            \${d.perfil_nivel?\`<span class="doc-badge">\${d.perfil_nivel}</span>\`:''}
          </div>
        </div>
      </div>
      <div class="doc-body">
        <div class="sec-label">📋 Datos personales completos</div>
        <div class="info-grid">
          <div class="info-item sensible"><div class="lbl">Cédula</div><div class="val">\${safe(d.cedula)}</div></div>
          <div class="info-item sensible"><div class="lbl">Celular</div><div class="val">\${safe(d.celular)}</div></div>
          <div class="info-item sensible"><div class="lbl">Celular 2</div><div class="val">\${safe(d.celular2)}</div></div>
          <div class="info-item sensible"><div class="lbl">Fecha nac.</div><div class="val">\${safe(d.fecha_nacimiento)}</div></div>
          <div class="info-item"><div class="lbl">Género</div><div class="val">\${safe(d.genero)}</div></div>
          <div class="info-item"><div class="lbl">Provincia</div><div class="val">\${safe(d.provincia)}</div></div>
          <div class="info-item"><div class="lbl">Distrito</div><div class="val">\${safe(d.distrito)}</div></div>
          <div class="info-item"><div class="lbl">Corregimiento</div><div class="val">\${safe(d.corregimiento)}</div></div>
          <div class="info-item"><div class="lbl">Ámbito</div><div class="val">\${safe(d.ambito)}</div></div>
          <div class="info-item"><div class="lbl">Tipo institución</div><div class="val">\${safe(d.tipo_institucion)}</div></div>
          <div class="info-item"><div class="lbl">Institución</div><div class="val">\${safe(d.institucion)}</div></div>
          <div class="info-item"><div class="lbl">Perfil PF</div><div class="val">\${safe(d.perfil_pf)}</div></div>
          <div class="info-item"><div class="lbl">HAD</div><div class="val">\${safe(d.had)}</div></div>
          <div class="info-item"><div class="lbl">Correo alt.</div><div class="val">\${safe(d.correo_alternativo)}</div></div>
          \${d.comentario?\`<div class="info-item" style="grid-column:1/-1"><div class="lbl">Comentario</div><div class="val">\${d.comentario}</div></div>\`:''}
        </div>

        <div class="sec-label">📊 Progreso — \${modDone}/\${mods.length} módulos · \${pct}% · Promedio: \${promedio||'—'}</div>
        <div class="prog-bar-bg"><div class="prog-bar-fill" id="adminProgFill" style="width:0%"></div></div>

        \${tbl('📚 Módulos del curso', mods)}
        \${tbl('✅ Cuestionarios', cuests)}
        \${enc.length ? tbl('⭐ Encuesta de satisfacción', enc) : ''}
      </div>
    </div>\`;

  setTimeout(() => {
    const el = document.getElementById('adminProgFill');
    if (el) el.style.width = pct + '%';
  }, 100);
}

// ─── CSV / XLSX ───────────────────────────────────────────────────
let csvFile = null;

const dropZone = document.getElementById('dropZone');
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('over'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('over'));
dropZone.addEventListener('drop', e => {
  e.preventDefault(); dropZone.classList.remove('over');
  const f = e.dataTransfer.files[0];
  const ext = f?.name.split('.').pop().toLowerCase();
  if (f && ['csv','xlsx','xls','tsv'].includes(ext)) setFile(f);
  else setAlert('err', 'Solo se aceptan archivos .csv, .xlsx, .xls o .tsv');
});
// Accesibilidad: teclado en drop zone
dropZone.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('fileInput').click(); }
});

function archivoSeleccionado(inp) { if (inp.files[0]) setFile(inp.files[0]); }

function setFile(f) {
  csvFile = f;
  document.getElementById('fileName').textContent = f.name;
  document.getElementById('fileSize').textContent = (f.size / 1024).toFixed(1) + ' KB';
  document.getElementById('fileSelected').style.display = 'flex';
  document.getElementById('btnImport').disabled = false;
  document.getElementById('alertImport').innerHTML = '';
  document.getElementById('logBox').style.display = 'none';
  document.getElementById('logBox').innerHTML = '';
  document.getElementById('importProgress').style.display = 'none';
}

function limpiarArchivo() {
  csvFile = null;
  document.getElementById('fileSelected').style.display = 'none';
  document.getElementById('fileInput').value = '';
  document.getElementById('btnImport').disabled = true;
  document.getElementById('importProgress').style.display = 'none';
  document.getElementById('alertImport').innerHTML = '';
}

function setAlert(tipo, msg) {
  const icon = tipo === 'ok'
    ? '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>';
  document.getElementById('alertImport').innerHTML =
    \`<div class="alert alert-\${tipo}" role="alert">\${icon}<span>\${msg}</span></div>\`;
}

// ─── PARSER UNIVERSAL (CSV/TSV/XLSX/XLS) ─────────────────────────
async function parsearArchivo(file) {
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'xlsx' || ext === 'xls') {
    const buf = await file.arrayBuffer();
    const wb  = XLSX.read(buf, { type: 'array', cellDates: true });
    const ws  = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, {
      header: 1, defval: '', blankrows: false,
      raw: false, dateNF: 'yyyy-mm-dd'
    });
    if (rows.length < 2) return [];
    const headers = rows[0].map(h => String(h).trim());
    return rows.slice(1)
      .map(row => {
        const obj = {};
        headers.forEach((h, i) => { obj[h] = String(row[i] ?? '').trim(); });
        return obj;
      })
      .filter(r => r['Correo Electrónico'] || r['Correo electronico'] || r['Correo Electr\\u00f3nico']);
  }

  // CSV / TSV
  const text = await file.text();
  const lines = text.split(/\\r?\\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  const firstLine = lines[0];
  const tabCount   = (firstLine.match(/\\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g)  || []).length;
  const sep = tabCount > commaCount ? '\\t' : ',';

  function splitLine(line, sep) {
    const result = []; let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i+1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === sep && !inQ) {
        result.push(cur); cur = '';
      } else { cur += ch; }
    }
    result.push(cur);
    return result;
  }

  const headers = splitLine(firstLine, sep).map(h => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1)
    .map(line => {
      const vals = splitLine(line, sep);
      const obj = {};
      headers.forEach((h, i) => { obj[h] = (vals[i] || '').trim().replace(/^"|"$/g, ''); });
      return obj;
    })
    .filter(r => r['Correo Electrónico'] || r['Correo electronico'] || r['Correo Electr\\u00f3nico']);
}

function mapFila(row) {
  const get = (...keys) => { for (const k of keys) { if (row[k] && row[k].trim()) return row[k].trim(); } return ''; };
  return {
    correo_electronico: get('Correo Electrónico','Correo electronico','Correo Electrónico').toLowerCase(),
    nombre:            get('Nombre ','Nombre'),
    apellido:          get('Apellido'),
    cedula:            get('Cédula de identidad personal','Cedula de identidad personal'),
    celular:           get('Celular'),
    celular2:          get('Celular 2 (Opcional)','Celular 2'),
    fecha_nacimiento:  get('Fecha de nacimiento'),
    genero:            get('Género','Genero'),
    provincia:         get('Provincia'),
    distrito:          get('Distrito'),
    corregimiento:     get('Corregimiento'),
    ambito:            get('Ámbito','Ambito'),
    perfil_nivel:      get('Perfil o Nivel'),
    tipo_institucion:  get('Tipo de Institución','Tipo de Institucion'),
    institucion:       get('Institución a la que representa ','Institución a la que representa','Institucion a la que representa'),
    tipo_usuario:      get('TIPO DE USUARIO'),
    perfil_pf:         get('PERFIL PF'),
    estado:            get('ESTADO') || 'ACTIVO',
    had:               get('HAD'),
    comentario:        get('COMENTARIO'),
    correo_alternativo:get('Dirección de correo','Direccion de correo'),
  };
}

async function importarCSV() {
  if (!csvFile) { setAlert('err', 'Selecciona un archivo primero.'); return; }
  const btn = document.getElementById('btnImport');
  btn.disabled = true; btn.textContent = 'Leyendo archivo…';
  document.getElementById('importProgress').style.display = 'block';
  document.getElementById('alertImport').innerHTML = '';
  const log = document.getElementById('logBox');
  log.style.display = 'block'; log.innerHTML = '';

  const ext = csvFile.name.split('.').pop().toLowerCase();
  const tipoLabel = ['xlsx','xls'].includes(ext) ? 'Excel' : ext.toUpperCase();
  addLog(\`📂 Leyendo \${tipoLabel}: \${csvFile.name}\`, 'ok');

  let filas;
  try {
    filas = await parsearArchivo(csvFile);
  } catch(e) {
    setAlert('err', \`Error leyendo el archivo: \${e.message}\`);
    btn.disabled = false; btn.textContent = 'Importar al sistema'; return;
  }

  if (!filas.length) {
    setAlert('err', 'El archivo no tiene filas válidas o no se encontró la columna "Correo Electrónico".');
    btn.disabled = false; btn.textContent = 'Importar al sistema'; return;
  }

  addLog(\`📋 \${filas.length} docentes encontrados\`, 'ok');
  btn.textContent = 'Importando…';

  let ok = 0, errores = [];

  for (let i = 0; i < filas.length; i++) {
    const rowRaw = filas[i];
    const fila = mapFila(rowRaw);
    if (!fila.correo_electronico) {
      addLog(\`Fila \${i+2}: sin correo, omitida\`, 'warn');
      errores.push(\`fila-\${i+2}\`); continue;
    }

    try {
      const res = await fetch(\`\${WORKER_URL}/importar\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': ADMIN_KEY },
        body: JSON.stringify({ fila, progreso_csv: rowRaw }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      ok++;
    } catch(e) {
      errores.push(fila.correo_electronico);
      addLog(\`✗ \${fila.correo_electronico}: \${e.message}\`, 'err');
    }

    const pct = Math.round(((i+1)/filas.length)*100);
    document.getElementById('progBar').style.width = pct + '%';
    document.getElementById('progBar').setAttribute('aria-valuenow', pct);
    document.getElementById('progPct').textContent = pct + '%';
    document.getElementById('progLabel').textContent = \`Importando \${i+1} de \${filas.length}…\`;
    if (i % 10 === 0 || i === filas.length - 1)
      addLog(\`✓ \${i+1}/\${filas.length} — \${fila.correo_electronico}\`, 'ok');
  }

  addLog(\`\\n✅ Importación completada: \${ok} actualizados, \${errores.length} errores.\`, 'ok');
  setAlert('ok', \`Importación exitosa: \${ok} docentes actualizados.\${errores.length ? \` \${errores.length} con errores (ver log).\`:''}\`);
  btn.textContent = 'Importar al sistema';
  btn.disabled = false;
  limpiarArchivo();
}

function addLog(msg, tipo) {
  const log = document.getElementById('logBox');
  const div = document.createElement('div');
  div.className = 'log-' + tipo;
  div.textContent = msg;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

// ─── STATS ───────────────────────────────────────────────────────
async function cargarStats() {
  document.getElementById('statsContent').innerHTML =
    '<div class="loading-sm"><div class="spinner" aria-hidden="true"></div>Calculando estadísticas…</div>';
  try {
    const res = await fetch(\`\${WORKER_URL}/stats\`, { headers: { 'X-Admin-Key': ADMIN_KEY } });
    const s = await res.json();
    if (s.error) throw new Error(s.error);

    const { total=0, activos=0, avgPct=0, completaron=0, encuestas=0, docentes=[] } = s;

    document.getElementById('statsContent').innerHTML = \`
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-n">\${total}</div><div class="stat-l">Docentes registrados</div></div>
        <div class="stat-card"><div class="stat-n">\${activos}</div><div class="stat-l">Activos en el curso</div></div>
        <div class="stat-card"><div class="stat-n">\${avgPct}%</div><div class="stat-l">Avance promedio</div></div>
        <div class="stat-card"><div class="stat-n">\${completaron}</div><div class="stat-l">Completaron todos los módulos</div></div>
        <div class="stat-card"><div class="stat-n">\${encuestas}</div><div class="stat-l">Completaron la encuesta</div></div>
      </div>
      <div class="card">
        <div class="card-title">Todos los docentes registrados</div>
        <div style="overflow-x:auto">
        <table class="mod-table">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Institución</th><th>Estado</th></tr></thead>
          <tbody>
          \${docentes.map(d => \`<tr>
            <td>\${d.nombre||''} \${d.apellido||''}</td>
            <td style="font-size:11px;color:var(--text2)">\${d.correo_electronico||'—'}</td>
            <td style="font-size:11px;color:var(--text2)">\${d.institucion||'—'}</td>
            <td><span class="pill-done">\${d.estado||'—'}</span></td>
          </tr>\`).join('')}
          </tbody>
        </table></div>
      </div>\`;
  } catch(e) {
    document.getElementById('statsContent').innerHTML =
      \`<div class="msg-card"><p>Error cargando estadísticas: \${e.message}</p></div>\`;
  }
}
</script>
</body>
</html>
`;

// ── Mapa columnas CSV → módulos en BD ───────────────────────────
const MODULOS_CSV = [
  { nombre: 'Introducción a la IA',                                                col_puntaje: 'Introducción a la IA ',                                                col_fecha: 'Introducción a la IA  - Fecha de finalización' },
  { nombre: 'Seguridad, ética y privacidad en el uso de la IA',                    col_puntaje: 'Seguridad, ética y privacidad en el uso de la IA  ',                    col_fecha: 'Seguridad, ética y privacidad en el uso de la IA   - Fecha de finalización' },
  { nombre: 'La IA en la educación',                                               col_puntaje: 'La IA en la educación ',                                                col_fecha: 'La IA en la educación  - Fecha de finalización' },
  { nombre: 'IA para la innovación educativa',                                     col_puntaje: 'IA para la innovación educativa ',                                      col_fecha: 'IA para la innovación educativa  - Fecha de finalización' },
  { nombre: 'Herramientas de IA en la educación',                                 col_puntaje: 'Herramientas de IA en la educación ',                                   col_fecha: 'Herramientas de IA en la educación  - Fecha de finalización' },
  { nombre: 'Empodera tu centro con IA',                                          col_puntaje: 'Empodera tu centro con IA ',                                            col_fecha: 'Empodera tu centro con IA  - Fecha de finalización' },
  { nombre: 'Aprovechamiento docente',                                             col_puntaje: 'Aprovechamiento docente ',                                              col_fecha: 'Aprovechamiento docente  - Fecha de finalización' },
  { nombre: 'Cuestionario. Introducción a la IA',                                  col_puntaje: 'Cuestionario. Introducción a la IA ',                                   col_fecha: 'Cuestionario. Introducción a la IA  - Fecha de finalización' },
  { nombre: 'Cuestionario. La IA en la educación',                                 col_puntaje: 'Cuestionario. La IA en la educación ',                                  col_fecha: 'Cuestionario. La IA en la educación  - Fecha de finalización' },
  { nombre: 'Cuestionario. Herramientas IA en la educación',                      col_puntaje: 'Cuestionario. Herramientas IA en la educación ',                        col_fecha: 'Cuestionario. Herramientas IA en la educación  - Fecha de finalización' },
  { nombre: 'Cuestionario. Empodera tu centro con IA',                            col_puntaje: 'Cuestionario. Empodera tu centro con IA ',                              col_fecha: 'Cuestionario. Empodera tu centro con IA  - Fecha de finalización' },
  { nombre: 'Cuestionario. Aprovechamiento docente',                               col_puntaje: 'Cuestionario. Aprovechamiento docente ',                                col_fecha: 'Cuestionario. Aprovechamiento docente  - Fecha de finalización' },
  { nombre: 'Cuestionario final. Inteligencia artificial aplicada a la educación', col_puntaje: 'Cuestionario final. Inteligencia artificial aplicada a la educación ', col_fecha: 'Cuestionario final. Inteligencia artificial aplicada a la educación  - Fecha de finalización' },
  { nombre: 'Encuesta de satisfacción',                                            col_puntaje: 'Encuesta de satisfacción ',                                             col_fecha: 'Encuesta de satisfacción  - Fecha de finalización' },
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // ── CORS preflight ──────────────────────────────────────────
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    // ── SERVIR PÁGINAS HTML ─────────────────────────────────────
    if (request.method === 'GET') {
      if (path === '/' || path === '/index.html' || path === '') {
        return html(INDEX_HTML);
      }
      if (path === '/admin' || path === '/admin.html' || path === '/admin/') {
        return html(ADMIN_HTML);
      }
    }

    // ── API: GET /buscar?q= ── Página pública (sin datos sensibles)
    if (path === '/buscar' && request.method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      if (!q) return json({ error: 'Falta parámetro q' }, 400);

      const docente = await buscarDocente(env, q, false);
      if (!docente) return json({ error: 'No encontrado' }, 404);

      const progreso = await traerProgreso(env, docente.id);
      delete docente.id;
      return json({ docente, progreso });
    }

    // ── API: GET /admin/buscar?q= ── Panel admin (todos los datos)
    if (path === '/admin/buscar' && request.method === 'GET') {
      if (!validarAdmin(request, env)) return json({ error: 'No autorizado' }, 401);
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      if (!q) return json({ error: 'Falta parámetro q' }, 400);

      const docente = await buscarDocente(env, q, true);
      if (!docente) return json({ error: 'No encontrado' }, 404);

      const progreso = await traerProgreso(env, docente.id);
      return json({ docente, progreso });
    }

    // ── API: POST /importar ── Importar fila del CSV
    if (path === '/importar' && request.method === 'POST') {
      if (!validarAdmin(request, env)) return json({ error: 'No autorizado' }, 401);

      let body;
      try { body = await request.json(); }
      catch(e) { return json({ error: 'JSON inválido' }, 400); }

      const { fila, progreso_csv } = body;
      if (!fila?.correo_electronico) return json({ error: 'Falta correo_electronico' }, 400);

      // Upsert docente
      const docRes = await fetch(`${env.SUPABASE_URL}/rest/v1/docentes`, {
        method: 'POST',
        headers: sbHeaders(env, 'resolution=merge-duplicates,return=representation'),
        body: JSON.stringify(fila),
      });
      if (!docRes.ok) {
        const err = await docRes.text();
        return json({ error: `Supabase: ${err}` }, 500);
      }
      const docs = await docRes.json();
      const docente = Array.isArray(docs) ? docs[0] : docs;
      if (!docente?.id) return json({ error: 'No se pudo obtener ID del docente' }, 500);

      // Upsert progreso por módulo
      if (progreso_csv) {
        const modRes = await sb(env, 'modulos?select=id,nombre&order=orden.asc');
        const modulos = await modRes.json();

        for (const m of MODULOS_CSV) {
          const modDB = modulos.find(x => x.nombre === m.nombre);
          if (!modDB) continue;

          const valorRaw = buscarColumna(progreso_csv, m.col_puntaje);
          const fechaRaw = buscarColumna(progreso_csv, m.col_fecha);
          if (!valorRaw && !fechaRaw) continue;

          const puntaje = parsePuntaje(valorRaw);
          const completado = puntaje > 0
            || valorRaw.toLowerCase() === 'completado'
            || valorRaw === '1';

          await fetch(`${env.SUPABASE_URL}/rest/v1/progreso_docente`, {
            method: 'POST',
            headers: sbHeaders(env, 'resolution=merge-duplicates'),
            body: JSON.stringify({
              docente_id: docente.id,
              modulo_id: modDB.id,
              puntaje,
              completado,
              fecha_finalizacion: parseFecha(fechaRaw) || null,
            }),
          });
        }
      }
      return json({ ok: true, id: docente.id });
    }

    // ── API: GET /stats ── Estadísticas (admin)
    if (path === '/stats' && request.method === 'GET') {
      if (!validarAdmin(request, env)) return json({ error: 'No autorizado' }, 401);

      const docRes = await sb(env, 'docentes?select=id,nombre,apellido,correo_electronico,institucion,estado');
      const docentes = await docRes.json();
      if (!Array.isArray(docentes)) return json({ error: 'Error leyendo docentes' }, 500);

      // 2 queries totales en lugar de N+1
      const progRes = await sb(env, 'progreso_docente?select=docente_id,completado,modulos(tipo)');
      const todoProgreso = await progRes.json();

      const TOTAL_MODULOS = 7;
      let completaron = 0, sumaAvance = 0, encuestas = 0;

      for (const d of docentes) {
        const prog = todoProgreso.filter(p => p.docente_id === d.id);
        const modsDone = prog.filter(p => p.modulos?.tipo === 'modulo' && p.completado).length;
        const pct = Math.round((modsDone / TOTAL_MODULOS) * 100);
        sumaAvance += pct;
        if (modsDone >= TOTAL_MODULOS) completaron++;
        if (prog.some(p => p.modulos?.tipo === 'encuesta' && p.completado)) encuestas++;
      }

      const activos = docentes.filter(d => (d.estado||'').toUpperCase() === 'ACTIVO').length;
      const avgPct = docentes.length ? Math.round(sumaAvance / docentes.length) : 0;

      return json({
        total: docentes.length, activos, avgPct, completaron, encuestas,
        docentes: docentes.map(d => ({
          nombre: d.nombre, apellido: d.apellido,
          correo_electronico: d.correo_electronico,
          institucion: d.institucion, estado: d.estado,
        })),
      });
    }

    // ── Ruta no encontrada ──────────────────────────────────────
    return json({ error: 'Ruta no encontrada', path }, 404);
  },
};

// ─── Helpers búsqueda ──────────────────────────────────────────
async function buscarDocente(env, q, todosCampos) {
  const campos = todosCampos ? '*'
    : 'id,nombre,apellido,correo_electronico,genero,provincia,distrito,corregimiento,ambito,perfil_nivel,tipo_institucion,institucion,tipo_usuario,perfil_pf,estado,had';

  let r = await sb(env, `docentes?correo_electronico=eq.${encodeURIComponent(q)}&select=${campos}&limit=1`);
  let lista = await r.json();
  if (Array.isArray(lista) && lista.length) return lista[0];

  const cedNorm = q.replace(/[\s\-]/g, '');
  if (!cedNorm) return null;
  r = await sb(env, `docentes?select=${campos}`);
  lista = await r.json();
  if (!Array.isArray(lista)) return null;
  return lista.find(d => (d.cedula || '').replace(/[\s\-]/g, '') === cedNorm) || null;
}

async function traerProgreso(env, docenteId) {
  const r = await sb(env,
    `progreso_docente?docente_id=eq.${docenteId}&select=puntaje,fecha_finalizacion,completado,modulos(nombre,tipo,orden)&order=modulos(orden).asc`
  );
  const raw = await r.json();
  if (!Array.isArray(raw)) return [];
  return raw.map(p => ({
    nombre: p.modulos?.nombre || '', tipo: p.modulos?.tipo || '',
    puntaje: p.puntaje || 0, fecha: p.fecha_finalizacion || null,
    completado: p.completado || false,
  }));
}

function buscarColumna(obj, clave) {
  if (!obj) return '';
  if (obj[clave] !== undefined) return (obj[clave] || '').toString().trim();
  const claveT = clave.trim();
  for (const k of Object.keys(obj)) {
    if (k.trim() === claveT) return (obj[k] || '').toString().trim();
  }
  return '';
}

function parsePuntaje(val) {
  if (!val) return 0;
  const n = parseFloat(val.toString().replace(',', '.'));
  return isNaN(n) ? 0 : Math.min(100, Math.max(0, n));
}

function parseFecha(val) {
  if (!val || val.trim() === '') return null;
  const s = val.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  return null;
}

// ─── Helpers Supabase ──────────────────────────────────────────
function sb(env, path) {
  return fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { headers: sbHeaders(env) });
}

function sbHeaders(env, prefer = '') {
  const h = {
    apikey: env.SUPABASE_KEY,
    Authorization: `Bearer ${env.SUPABASE_KEY}`,
    'Content-Type': 'application/json',
  };
  if (prefer) h['Prefer'] = prefer;
  return h;
}

function validarAdmin(request, env) {
  return request.headers.get('X-Admin-Key') === env.ADMIN_PASSWORD;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS });
}

function html(content) {
  return new Response(content, {
    status: 200,
    headers: { 'Content-Type': 'text/html;charset=UTF-8' },
  });
}
