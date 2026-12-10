// Homepage: open a project under its title, scroll its photos sideways.
document.querySelectorAll('.project').forEach(function (project) {
  var row = project.querySelector('.row');
  var stage = project.querySelector('.stage');
  var strip = project.querySelector('.strip');
  var count = project.querySelector('.count');
  var media = Array.from(strip.querySelectorAll('.media'));

  // position of a photo inside the strip
  function pos(m) { return m.offsetLeft - strip.offsetLeft; }

  function update() {
    var x = strip.scrollLeft;
    stage.classList.toggle('at-start', x < 4);
    stage.classList.toggle('at-end', x + strip.clientWidth > strip.scrollWidth - 4);
    // the photo whose left edge is closest to the start of the strip; last one at the end
    var i = 0, best = Infinity;
    media.forEach(function (m, k) {
      var d = Math.abs(pos(m) - x);
      if (d < best) { best = d; i = k; }
    });
    if (stage.classList.contains('at-end')) i = media.length - 1;
    count.textContent = (i + 1) + ' / ' + media.length;
    // phones: the strip is as tall as the photo you're looking at
    var phone = getComputedStyle(stage).display === 'block';
    strip.style.height = phone && media[i].offsetHeight ? media[i].offsetHeight + 'px' : '';
  }

  function step(dir) {
    var x = strip.scrollLeft;
    var target = dir > 0
      ? media.find(function (m) { return pos(m) > x + 4; })
      : media.slice().reverse().find(function (m) { return pos(m) < x - 4; });
    strip.scrollTo({ left: target ? pos(target) : (dir > 0 ? strip.scrollWidth : 0), behavior: 'smooth' });
  }

  function close(p) {
    p.classList.remove('open', 'info');
    p.querySelector('.row').setAttribute('aria-expanded', 'false');
  }

  row.addEventListener('click', function (e) {
    // (i) button on phones: show / hide the text
    if (e.target.closest('.info-btn')) {
      project.classList.toggle('info');
      return;
    }
    var opening = !project.classList.contains('open');
    document.querySelectorAll('.project.open').forEach(close);
    if (opening) {
      project.classList.add('open');
      row.setAttribute('aria-expanded', 'true');
      strip.scrollLeft = 0;
      history.replaceState(null, '', '#' + project.id);
      // load this project's photos now (they are lazy until opened)
      media.forEach(function (m) { if (m.tagName === 'IMG') m.loading = 'eager'; });
      // once the drawer has slid open, line the title up under the header
      setTimeout(function () {
        row.scrollIntoView({ behavior: 'smooth', block: 'start' });
        update();
      }, 620);
    } else {
      history.replaceState(null, '', location.pathname);
    }
  });

  project.querySelector('.info-btn').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); project.classList.toggle('info'); }
  });
  project.querySelector('.prev').addEventListener('click', function () { step(-1); });
  project.querySelector('.next').addEventListener('click', function () { step(1); });
  strip.addEventListener('scroll', update, { passive: true });
  media.forEach(function (m) { if (m.tagName === 'IMG') m.addEventListener('load', update); });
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
