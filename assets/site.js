(function () {
  document.documentElement.classList.add('js');
  var btn = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
  });
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.dataset.copy);
      function pick() { getSelection().selectAllChildren(el); b.textContent = 'Selected'; }
      if (navigator.clipboard) navigator.clipboard.writeText(el.textContent).then(function () { b.textContent = 'Copied'; }, pick);
      else pick();
    });
  });
  // The forms prepare a message in the visitor's own WhatsApp or email app.
  document.querySelectorAll('form[data-subject]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [f.dataset.subject, ''];
      f.querySelectorAll('[name]').forEach(function (i) {
        if (i.value.trim()) lines.push(i.dataset.label + ': ' + i.value.trim());
      });
      var text = lines.join('\n'), by = e.submitter && e.submitter.value;
      if (by === 'email') location.href = 'mailto:info@setufoundation.orgs.bd?subject=' + encodeURIComponent(f.dataset.subject) + '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n'));
      else window.open('https://wa.me/8801739778059?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  });
})();
