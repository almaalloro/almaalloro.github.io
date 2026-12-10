// Homepage: open a project under its title, scroll its photos sideways.

// Put every photo/video in its own "slide", so on desktop it sits centered
// in the view with a border, one at a time. (index.html stays simple.)
document.querySelectorAll('.strip > .media').forEach(function (m) {
  var slide = document.createElement('div');
  slide.className = 'media slide';
  m.classList.remove('media');
  m.classList.add('art');
  if (m.classList.contains('video')) {
    var ar = (m.style.aspectRatio || '16 / 9').split('/').map(parseFloat);
    m.style.setProperty('--r', ar[0] / (ar[1] || 1));
  }
  m.parentNode.insertBefore(slide, m);
  slide.appendChild(m);
});
document.querySelectorAll('.project').forEach(function (project) {
  var row = project.querySelector('.row');
  var stage = project.querySelector('.stage');
  var strip = project.querySelector('.strip');
  var count = project.querySelector('.count');
  var media = Array.from(strip.querySelectorAll('.media'));

  function update() {
    var x = strip.scrollLeft;
    stage.classList.toggle('at-start', x < 4);
    stage.classList.toggle('at-end', x + strip.clientWidth > strip.scrollWidth - 4);
    var side = parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0;
    // the photo whose left edge is closest to the start of the strip; last one at the end
    var i = 0, best = Infinity;
    media.forEach(function (m, k) {
      var d = Math.abs(m.offsetLeft - (x + side));
      if (d < best) { best = d; i = k; }
    });
    if (stage.classList.contains('at-end')) i = media.length - 1;
    count.textContent = (i + 1) + ' / ' + media.length;
  }

  function step(dir) {
    var side = getComputedStyle(strip).scrollPaddingLeft;
    side = parseFloat(side) || 0;
    var x = strip.scrollLeft + side;
    var target = dir > 0
      ? media.find(function (m) { return m.offsetLeft > x + 4; })
      : media.slice().reverse().find(function (m) { return m.offsetLeft < x - 4; });
    strip.scrollTo({ left: target ? target.offsetLeft - side : (dir > 0 ? strip.scrollWidth : 0), behavior: 'smooth' });
  }

  row.addEventListener('click', function () {
    var opening = !project.classList.contains('open');
    document.querySelectorAll('.project.open').forEach(function (p) {
      p.classList.remove('open');
      p.querySelector('.row').setAttribute('aria-expanded', 'false');
    });
    if (opening) {
      project.classList.add('open');
      row.setAttribute('aria-expanded', 'true');
      strip.scrollLeft = 0;
      history.replaceState(null, '', '#' + project.id);
      // load this project's photos now (they are lazy until opened)
      strip.querySelectorAll('img').forEach(function (im) { im.loading = 'eager'; });
      // once the drawer has slid open, line the title up under the header
      setTimeout(function () {
        row.scrollIntoView({ behavior: 'smooth', block: 'start' });
        update();
      }, 620);
    } else {
      history.replaceState(null, '', location.pathname);
    }
  });

  project.querySelector('.prev').addEventListener('click', function () { step(-1); });
  project.querySelector('.next').addEventListener('click', function () { step(1); });
  strip.addEventListener('scroll', update, { passive: true });
  strip.querySelectorAll('img').forEach(function (im) { im.addEventListener('load', update); });
  window.addEventListener('resize', update);
  project._step = step;
  update();
});

// Left / right arrow keys move through the open project
document.addEventListener('keydown', function (e) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  var open = document.querySelector('.project.open');
  if (!open) return;
  e.preventDefault();
  open._step(e.key === 'ArrowRight' ? 1 : -1);
});

// Opening the page with a link like index.html#bigscreen opens that project;
// links to other projects inside the text open them too
function openFromHash() {
  var id = decodeURIComponent(location.hash.slice(1));
  var p = id && document.getElementById(id);
  if (p && p.classList.contains('project') && !p.classList.contains('open')) p.querySelector('.row').click();
}
document.querySelectorAll('.project-text a[href^="#"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    var p = document.getElementById(a.getAttribute('href').slice(1));
    if (p) p.querySelector('.row').click();
  });
});
openFromHash();
window.addEventListener('hashchange', openFromHash);
