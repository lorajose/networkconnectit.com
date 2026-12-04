/* The shell and all content work without JavaScript. Motion is optional. */
(() => {
  document.querySelectorAll('.nci-page .service-item,.nci-page .tool-card,.nci-page .article-card,.nci-page .principle,.nci-page .partner-check-item')
    .forEach(card => card.classList.add('nci-spotlight'));
  if (!('IntersectionObserver' in window) || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('nci-in-view');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });
  document.querySelectorAll('.nci-page .hero-header,.nci-page .service-hero,.nci-page .insights-hero,.nci-result').forEach(hero => observer.observe(hero));
})();
