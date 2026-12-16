(() => {
  'use strict';

  // Ano no rodapé
  document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Contagens para a abertura VIP (02/01/2027, horário de Brasília)
  const ALVO = new Date('2027-01-02T00:00:00-03:00').getTime();
  const dois = (n) => String(n).padStart(2, '0');
  const contagens = [...document.querySelectorAll('.contagem')].map((el) => {
    const campos = {};
    el.querySelectorAll('[data-u]').forEach((c) => { campos[c.dataset.u] = c; });
    return { el, campos };
  });
  const falta = document.querySelector('[data-falta]');
  const tick = () => {
    let r = Math.max(0, ALVO - Date.now());
    if (r === 0) {
      contagens.forEach(({ el }) => {
        const rot = el.querySelector('.contagem-rotulo');
        if (rot) rot.textContent = 'Inscrições abertas para o grupo VIP';
        el.querySelector('.contagem-num').hidden = true;
      });
      if (falta) falta.parentElement.textContent = 'Inscrições abertas para o grupo VIP · vagas limitadas';
      return false;
    }
    const d = Math.floor(r / 864e5); r -= d * 864e5;
    const h = Math.floor(r / 36e5); r -= h * 36e5;
    const m = Math.floor(r / 6e4); r -= m * 6e4;
    const s = Math.floor(r / 1e3);
    contagens.forEach(({ campos }) => {
      campos.d.textContent = d; campos.h.textContent = dois(h); campos.m.textContent = dois(m); campos.s.textContent = dois(s);
    });
    if (falta) falta.textContent = d > 1 ? `${d} dias` : d === 1 ? '1 dia' : `${dois(h)}h${dois(m)}`;
    return true;
  };
  if (tick()) { const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000); }

  // Borda do topo ao rolar
  const topo = document.getElementById('topo');
  const hero = document.querySelector('.hero');

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      topo.classList.toggle('rolou', !e.isIntersecting || window.scrollY > 8);
    }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);

    // Revelar ao rolar
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.revelar').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.revelar').forEach((el) => el.classList.add('visto'));
  }

  window.addEventListener('scroll', () => { topo.classList.toggle('rolou', window.scrollY > 8); }, { passive: true });

  // FAQ: abre uma pergunta por vez
  const itens = document.querySelectorAll('.faq details');
  itens.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) itens.forEach((o) => { if (o !== d) o.open = false; });
  }));

  // Origem da visita (?origem=direct ou ?origem=bio). O Meta descarta a URL depois do
  // domínio neste pixel (configuração básica), então cada origem vira um evento padrão à parte:
  // Contact = veio do Direct; Schedule = veio do link da bio.
  const eventoPorOrigem = { direct: 'Contact', bio: 'Schedule' };
  let origem = null;
  try {
    const daUrl = new URLSearchParams(location.search).get('origem');
    if (eventoPorOrigem[daUrl]) sessionStorage.setItem('origem', daUrl);
    origem = sessionStorage.getItem('origem');
  } catch (e) {
    const m = location.search.match(/[?&]origem=(direct|bio)\b/);
    origem = m && m[1];
  }

  // Cliques nos CTAs: Lead = todos os cliques; mais o evento da origem, se houver
  document.querySelectorAll('[data-cta]').forEach((a) => a.addEventListener('click', () => {
    const local = a.dataset.cta;
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: local });
      if (eventoPorOrigem[origem]) window.fbq('track', eventoPorOrigem[origem], { content_name: local });
    }
    if (typeof window.gtag === 'function') window.gtag('event', 'entrar_grupo_vip', { local });
  }));
})();
