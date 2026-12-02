(function () {
  var compact = function (s) { return s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''); };
  var index = window.SUBSTANCES.map(function (s, i) { return { s: s, i: i, keys: s.names.map(compact) }; });
  var q = document.getElementById('q');
  var results = document.getElementById('results');
  var notListed = document.getElementById('notlisted');
  var LIMIT = 10;
  var shown = null;
  function body(s) {
    if (!s.rule) return s.html;
    var r = window.RULES[s.rule];
    return s.html.replace('<!--rule-->', function () { return r.body; }).replace('<!--sources-->', function () { return r.sources; });
  }
  function render() {
    var query = compact(q.value);
    var hits = [];
    if (query.length >= 2) {
      hits = index.filter(function (e) { return e.keys.some(function (k) { return k.indexOf(query) !== -1; }); });
      hits.sort(function (a, b) {
        var ea = a.keys.indexOf(query) !== -1 ? 0 : 1, eb = b.keys.indexOf(query) !== -1 ? 0 : 1;
        return ea - eb || a.s.names[0].localeCompare(b.s.names[0]);
      });
    }
    // Same hits as on screen: leave the cards alone, so they do not flash or get read out again.
    var key = query.length < 2 ? '' : hits.length ? hits.map(function (e) { return e.i; }).join(',') : 'none';
    if (key === shown) return;
    shown = key;
    results.innerHTML = '';
    notListed.hidden = true;
    if (!key) return;
    if (!hits.length) { notListed.hidden = false; return; }
    var head = document.createElement('p');
    head.className = 'results-head';
    head.textContent = hits.length + (hits.length === 1 ? ' match' : ' matches') + ' on the list' + (hits.length > LIMIT ? ', showing the first ' + LIMIT + '. Type more of the name to narrow it.' : '.');
    results.appendChild(head);
    hits.slice(0, LIMIT).forEach(function (e) {
      var card = document.createElement('article');
      card.className = 'card';
      card.insertAdjacentHTML('beforeend', window.BADGES[e.s.badge]);
      var h = document.createElement('h2');
      if (e.s.id) {
        var a = document.createElement('a');
        a.href = e.s.id + '/index.html';
        a.textContent = e.s.names[0];
        h.appendChild(a);
      } else {
        h.textContent = e.s.names[0];
      }
      card.appendChild(h);
      card.insertAdjacentHTML('beforeend', body(e.s));
      results.appendChild(card);
    });
  }
  q.addEventListener('input', render);
  Array.prototype.forEach.call(document.querySelectorAll('[data-q]'), function (b) {
    b.addEventListener('click', function () { q.value = b.getAttribute('data-q'); render(); q.focus(); });
  });
  render();
})();
