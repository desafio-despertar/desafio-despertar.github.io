(() => {
  'use strict';

  // Ano no rodapé
  document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Contagem para a abertura VIP (02/01/2027, horário de Brasília)
  const contagem = document.querySelector('.contagem');
  if (contagem) {
    const alvo = new Date(contagem.dataset.alvo).getTime();
    const campos = {};
    contagem.querySelectorAll('[data-u]').forEach((el) => { campos[el.dataset.u] = el; });
    const rotulo = contagem.querySelector('.contagem-rotulo');
    const dois = (n) => String(n).padStart(2, '0');
    const tick = () => {
      let falta = Math.max(0, alvo - Date.now());
      if (falta === 0) {
        rotulo.textContent = 'Inscrições abertas para o grupo VIP';
        contagem.querySelector('.contagem-num').hidden = true;
        return false;
      }
      const d = Math.floor(falta / 864e5); falta -= d * 864e5;
      const h = Math.floor(falta / 36e5); falta -= h * 36e5;
      const m = Math.floor(falta / 6e4); falta -= m * 6e4;
      const s = Math.floor(falta / 1e3);
      campos.d.textContent = d;
      campos.h.textContent = dois(h);
      campos.m.textContent = dois(m);
      campos.s.textContent = dois(s);
      return true;
    };
    if (tick()) {
      const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000);
    }
  }

  // Borda do topo ao rolar
  const topo = document.getElementById('topo');
  // Barra fixa no celular: aparece depois da primeira dobra e some na chamada final
  const barra = document.getElementById('barra-cta');
  const hero = document.querySelector('.hero');
  const final = document.getElementById('final');
  let heroVisivel = true;
  let finalVisivel = false;
  const atualizarBarra = () => { barra.classList.toggle('visivel', !heroVisivel && !finalVisivel); };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      heroVisivel = e.isIntersecting;
      topo.classList.toggle('rolou', !e.isIntersecting || window.scrollY > 8);
      atualizarBarra();
    }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);

    new IntersectionObserver(([e]) => { finalVisivel = e.isIntersecting; atualizarBarra(); }).observe(final);

    // Revelar ao rolar
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.revelar').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.revelar').forEach((el) => el.classList.add('visto'));
    barra.classList.add('visivel');
  }

  window.addEventListener('scroll', () => { topo.classList.toggle('rolou', window.scrollY > 8); }, { passive: true });

  // FAQ: abre uma pergunta por vez
  const itens = document.querySelectorAll('.faq details');
  itens.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) itens.forEach((o) => { if (o !== d) o.open = false; });
  }));

  // Cliques nos CTAs (pronto para Meta Pixel / GA, se forem instalados)
  document.querySelectorAll('[data-cta]').forEach((a) => a.addEventListener('click', () => {
    const local = a.dataset.cta;
    if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: local });
    if (typeof window.gtag === 'function') window.gtag('event', 'entrar_grupo_vip', { local });
  }));
})();
