/* ===== Menu mobile ===== */
const sidebar = document.querySelector('#sidebar');
const menuBtn = document.querySelector('#menu-btn');
const overlay = document.querySelector('#overlay');

function setMenu(open) {
    sidebar.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn.addEventListener('click', () => setMenu(!sidebar.classList.contains('open')));
overlay.addEventListener('click', () => setMenu(false));
sidebar.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* ===== Mode sombre ===== */
const toggles = document.querySelectorAll('.theme-toggle');

function setTheme(theme) {
    const dark = theme === 'dark';
    document.body.classList.toggle('dark', dark);
    toggles.forEach(btn => {
        btn.textContent = dark ? '☀️' : '🌙';
        btn.setAttribute('aria-label', dark ? 'Activer le mode clair' : 'Activer le mode sombre');
    });
    try { localStorage.setItem('theme', theme); } catch (e) {}
}
toggles.forEach(btn => btn.addEventListener('click', () => {
    setTheme(document.body.classList.contains('dark') ? 'light' : 'dark');
}));
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
if (saved) setTheme(saved);

/* ===== Photo : initiales si photo.jpg est absente ===== */
document.querySelectorAll('img.avatar').forEach(img => {
    img.addEventListener('error', () => {
        const d = document.createElement('div');
        d.className = img.className;
        d.setAttribute('role', 'img');
        d.setAttribute('aria-label', img.alt);
        d.textContent = 'IB';
        img.replaceWith(d);
    });
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
});

/* ===== Modales ===== */
document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.modal).showModal());
});
document.querySelectorAll('dialog').forEach(dlg => {
    dlg.querySelector('.close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
});

/* ===== Lien actif dans le menu ===== */
const links = [...document.querySelectorAll('.sidebar nav a:not(.sub)')];
const sections = links
    .map(a => document.querySelector(a.getAttribute('href').replace('index.html', '')))
    .filter(Boolean);
if (sections.length > 1 && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) {
                links.forEach(a => a.classList.toggle('active', a.getAttribute('href').endsWith('#' + en.target.id)));
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => obs.observe(s));
}

/* ===== Formulaire de contact ===== */
const form = document.querySelector('#contact-form');
if (form) {
    const status = document.querySelector('#form-status');
    form.addEventListener('submit', async e => {
        e.preventDefault();
        const data = new FormData(form);
        // Tant que l'identifiant Formspree n'est pas renseigné : ouverture du client mail
        if (form.action.includes('VOTRE_ID')) {
            const sujet = encodeURIComponent(data.get('objet'));
            const corps = encodeURIComponent(`${data.get('message')}\n\n${data.get('nom')} – ${data.get('email')}`);
            location.href = `mailto:idris.bozor@gmail.com?subject=${sujet}&body=${corps}`;
            return;
        }
        data.append('_subject', data.get('objet'));
        status.textContent = 'Envoi en cours…';
        try {
            const r = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
            if (r.ok) { form.reset(); status.textContent = 'Message envoyé, merci !'; }
            else status.textContent = 'Échec de l’envoi. Écris-moi directement par e-mail.';
        } catch (err) {
            status.textContent = 'Échec de l’envoi. Écris-moi directement par e-mail.';
        }
    });
}

/* ===== Logo de compétence introuvable : icône de secours ===== */
document.querySelectorAll('.tile img').forEach(img => {
    const fallback = () => {
        const i = document.createElement('i');
        i.className = 'fa-solid fa-cube';
        i.setAttribute('aria-hidden', 'true');
        img.replaceWith(i);
    };
    img.addEventListener('error', fallback);
    if (img.complete && img.naturalWidth === 0) fallback();
});
