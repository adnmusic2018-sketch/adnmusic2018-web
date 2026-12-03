(function () {
  'use strict';
  var portfolio = document.getElementById('portfolio');
  var grid = portfolio && portfolio.querySelector('#pfgrid');
  if (!grid || grid.classList.contains('adn-pf-swipe')) return;
  grid.classList.add('adn-pf-swipe');
  var controls = document.createElement('div');
  controls.className = 'adn-pf-arrows';
  controls.setAttribute('role', 'group');
  controls.hidden = true;
  var prev = document.createElement('button');
  var next = document.createElement('button');
  [prev, next].forEach(function (button, i) {
    button.type = 'button';
    button.setAttribute('aria-controls', 'pfgrid');
    button.dataset.slideDirection = i ? 'next' : 'previous';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + (i ? 'M4 12h15m-6-6 6 6-6 6' : 'M20 12H5m6-6-6 6 6 6') + '"/></svg>';
    controls.appendChild(button);
  });
  grid.before(controls);
  function localize() {
    var lang = window.AS_I18N && window.AS_I18N.lang || document.documentElement.lang;
    var strings = lang === 'en'
      ? ['Portfolio slides','Previous albums','Next albums']
      : lang === 'ja'
        ? ['ポートフォリオのスライド','前のアルバム','次のアルバム']
        : ['포트폴리오 슬라이드','이전 앨범','다음 앨범'];
    controls.setAttribute('aria-label', strings[0]);
    prev.setAttribute('aria-label', strings[1]);
    next.setAttribute('aria-label', strings[2]);
  }
  function sync() {
    var max = Math.max(0, grid.scrollWidth - grid.clientWidth);
    controls.hidden = !grid.classList.contains('is-clamped') || max <= 3;
    prev.disabled = grid.scrollLeft <= 3;
    next.disabled = grid.scrollLeft >= max - 3;
  }
  function step(direction) {
    var shown = grid.querySelectorAll('.pfitem:not(.is-hidden):not(.is-more-hidden)');
    if (shown.length < 3 || controls.hidden) return;
    var distance = Math.abs(shown[0].getBoundingClientRect().left - shown[2].getBoundingClientRect().left);
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    grid.scrollBy({ left: direction * distance, behavior: reduced ? 'instant' : 'smooth' });
  }
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
  grid.addEventListener('scroll', sync, { passive: true });
  grid.addEventListener('keydown', function (event) {
    if (controls.hidden || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    var cards = Array.from(grid.querySelectorAll('.pfitem:not(.is-hidden):not(.is-more-hidden) .pfcard'));
    var i = cards.indexOf(event.target);
    var d = event.key === 'ArrowRight' ? 1 : -1;
    if (i >= 0 && cards[i + 2 * d]) cards[i + 2 * d].focus();
    else step(d);
  });
  function reset() { grid.scrollTo({ left: 0, behavior: 'instant' }); sync(); }
  portfolio.querySelectorAll('.pfbtn, #pfmore').forEach(function (button) {
    button.addEventListener('click', reset);
  });
  new MutationObserver(sync).observe(grid, { attributes:true, attributeFilter:['class'] });
  if (window.ResizeObserver) new ResizeObserver(sync).observe(grid);
  else window.addEventListener('resize', sync);
  if (window.AS_I18N && window.AS_I18N.onChange) window.AS_I18N.onChange(localize);
  localize();
  sync();
})();
