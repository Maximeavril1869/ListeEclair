/* ListeEclair — moteur pur. Petit bac en cartes : un mot de la catégorie qui commence par la lettre de sa carte. */
(function (root, f) { var x = f(typeof module !== 'undefined' && module.exports ? require('./listes.js') : root.Listes); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function (LI) {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  /* 62 lettres (répartition maison) + 16 actions. Bonus : cartes à donner aux adversaires. */
  var LET = { A: 4, B: 4, C: 5, D: 3, E: 3, F: 3, G: 3, H: 2, I: 2, J: 2, K: 1, L: 4, M: 4, N: 3, O: 2, P: 5, Q: 1, R: 3, S: 4, T: 3, U: 1, V: 2, W: 1, X: 1, Y: 1, Z: 1 }, BON = { E: 1, H: 1, I: 1, J: 1, O: 1, U: 1, K: 2, W: 2, Y: 2, Z: 2, Q: 3, X: 3 },
    AC = { sens: { n: 'Demi-tour', s: '⟲', d: 'Inverse le sens du jeu' }, stop: { n: 'Stop', s: '✋', d: 'Le joueur suivant passe son tour' }, troc: { n: 'Échange', s: '⇄', d: 'Échange toute ta main avec un adversaire' }, liste: { n: 'Nouvelle liste', s: '⚡', d: 'Change de catégorie' } };
  function norme(s) { return String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function sansArt(s) { return norme(s).replace(/^((un|une|des|du|le|la|les|l|mon|ma|mes) )(?=.)/, ''); }
  function sing(s) { return s.split(' ').map(function (m) { return m.length > 3 ? m.replace(/[sx]$/, '') : m; }).join(' '); }
  LI.forEach(function (l) { l.i = {}; (l.m || []).forEach(function (m) { l.i[sing(sansArt(m))] = 1; l.i[sing(norme(m))] = 1; }); });
  function connu(G, m) { var l = LI[G.R.liste]; return !!(l.i[sing(norme(m))] || l.i[sing(sansArt(m))]); }
  function lettres(m) { return [norme(m).charAt(0).toUpperCase(), sansArt(m).charAt(0).toUpperCase()]; }
  function newRound(G) {
    var d = [], k, i; for (k in LET) for (i = 0; i < LET[k]; i++) d.push(k); for (k in AC) for (i = 0; i < 4; i++) d.push(k); melange(d);
    var t = G.mem.gagnant != null ? G.mem.gagnant : 0;
    G.R = { phase: 'liste', turn: t, sens: 1, pio: d, def: [], main: G.seats.map(function () { return d.splice(0, 8).sort(); }), liste: null, prop: [], dits: [], etoile: null, no: 0, sauts: 0, apres: 0 };
    propose(G);
  }
  function propose(G) {
    var bots = G.seats.some(function (s) { return s.bot; }); if (!G.mem.li || G.mem.li.length < 3) G.mem.li = melange(serie(LI.length).filter(function (i) { return (!bots || LI[i].m) && i !== G.R.liste; }));
    G.R.prop = G.mem.li.splice(0, 3); G.R.phase = 'liste';
  }
  function attend(G) { var R = G.R; if (R.phase === 'over') return []; if (R.phase === 'juge') return [R.juge]; return [R.turn]; }
  function pioche(G, p, n) { var R = G.R; while (n-- > 0) { if (!R.pio.length) { R.pio = melange(R.def); R.def = []; } if (R.pio.length) R.main[p].push(R.pio.pop()); } R.main[p].sort(); }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function propre(m) { return String(m).replace(/[<>&"]/g, ''); }
  function suivant(G, saut) { var R = G.R; R.phase = 'jeu'; R.no++; R.essai = null; R.turn = (R.turn + R.sens * (saut ? 2 : 1) + 2 * G.n) % G.n; }
  function retire(G, p, c) { var h = G.R.main[p]; h.splice(h.indexOf(c), 1); G.R.def.push(c); }
  function gagne(G, p) { var R = G.R, g = G.seats.map(function (s, q) { return q === p ? 1 : 0; }); R.phase = 'over'; R.gagnant = p; G.mem.gagnant = p; G.rounds.push(g); G.totals = G.totals.map(function (t, q) { return t + g[q]; }); G.over = G.totals[p] >= G.opt.manches; }
  function valide(G) {      // le mot est accepté
    var R = G.R, p = R.turn, e = R.essai; R.dits.push(sing(sansArt(e.m))); retire(G, p, e.c); G.note = nom(G, p) + ' : « ' + propre(e.m) + ' » pour ' + e.c + '.';
    if (!R.main[p].length) return gagne(G, p);
    if (BON[e.c]) { R.phase = 'bonus'; R.reste = BON[e.c]; } else suivant(G);
  }
  function rate(G, t) { var R = G.R, p = R.turn; pioche(G, p, 1); G.note = nom(G, p) + ' ' + t + ' et pioche une carte.'; suivant(G); }
  function posable(G, p, c) { return !AC[c] || G.R.main[p].length > 1; }      // on ne finit pas sur une carte action
  function act(G, p, a) {
    var R = G.R, h = R.main[p], z, m;
    if (!a) return false;
    if (R.phase === 'liste') { if (a.t !== 'liste' || R.prop.indexOf(a.l) < 0) return false; R.liste = a.l; R.dits = []; G.note = nom(G, p) + ' choisit : ' + LI[a.l].n + '.'; if (R.apres) { R.apres = 0; suivant(G); } else { R.phase = 'jeu'; R.no++; } return true; }
    if (R.phase === 'jeu') {
      if (a.t === 'temps') { rate(G, a.v ? 'passe son tour' : 'n\'a pas trouvé à temps'); return true; }
      if (h.indexOf(a.c) < 0) return false;
      if (a.t === 'mot') {
        if (AC[a.c]) return false; m = String(a.m || '').trim().slice(0, 40); if (!norme(m)) return false;
        R.essai = { c: a.c, m: m };
        if (lettres(m).indexOf(a.c) < 0) { rate(G, 'propose « ' + propre(m) + ' », qui ne commence pas par ' + a.c + ','); return true; }
        if (R.dits.indexOf(sing(sansArt(m))) >= 0) { rate(G, 'répète « ' + propre(m) + ' »'); return true; }
        if (connu(G, m)) { valide(G); return true; }
        z = serie(G.n).filter(function (q) { return q !== p && !G.seats[q].bot; }); R.juge = z.length ? z[0] : p; R.phase = 'juge'; return true;
      }
      if (a.t !== 'action' || !AC[a.c] || !posable(G, p, a.c)) return false;
      if (a.c === 'troc') { if (a.q === p || !R.main[a.q]) return false; retire(G, p, a.c); z = R.main[p]; R.main[p] = R.main[a.q]; R.main[a.q] = z; G.note = nom(G, p) + ' échange sa main avec ' + nom(G, a.q) + '.'; suivant(G); return true; }
      retire(G, p, a.c); G.note = nom(G, p) + ' joue ' + AC[a.c].n + '.';
      if (a.c === 'sens') { R.sens = -R.sens; suivant(G); } if (a.c === 'stop') suivant(G, 1); if (a.c === 'liste') { R.apres = 1; propose(G); }
      return true;
    }
    if (R.phase === 'juge') { if (a.t === 'oui') { valide(G); return true; } if (a.t === 'non') { rate(G, 'propose « ' + propre(R.essai.m) + ' », refusé,'); return true; } return false; }
    if (R.phase === 'bonus' && a.t === 'don') { if (a.q === p || !R.main[a.q]) return false; pioche(G, a.q, 1); G.note = nom(G, a.q) + ' reçoit une carte de ' + nom(G, p) + '.'; if (--R.reste <= 0) suivant(G); return true; }
    return false;
  }
  function bot(G, p) {
    var R = G.R, niv = G.seats[p].bot, h = R.main[p], l = LI[R.liste], au = serie(G.n).filter(function (q) { return q !== p; }).sort(function (a, b) { return R.main[a].length - R.main[b].length; });
    if (R.phase === 'liste') return { t: 'liste', l: R.prop[rnd(R.prop.length)] };
    if (R.phase === 'juge') return { t: 'oui' };
    if (R.phase === 'bonus') return { t: 'don', q: niv === 1 ? au[rnd(au.length)] : au[0] };
    var act_ = h.filter(function (c) { return AC[c] && posable(G, p, c); }), mots = [];
    h.forEach(function (c, k) { if (AC[c] || h.indexOf(c) !== k) return; var m = l.m.filter(function (x) { return norme(x).charAt(0).toUpperCase() === c && R.dits.indexOf(sing(sansArt(x))) < 0; }); if (m.length) mots.push({ c: c, m: m[rnd(m.length)], v: (BON[c] || 0) + (LET[c] < 3 ? .5 : 0) + Math.random() }); });
    if (act_.indexOf('troc') >= 0 && R.main[au[0]].length < h.length - 2) return { t: 'action', c: 'troc', q: au[0] };
    var trouve = mots.length && Math.random() < [0, .6, .8, .95][niv];
    if (trouve && !(niv === 3 && act_.length && h.length < 5 && Math.random() < .3)) { mots.sort(function (a, b) { return b.v - a.v; }); return { t: 'mot', c: mots[0].c, m: mots[0].m }; }
    var ac = act_.filter(function (c) { return c !== 'troc'; }); if (ac.length) return { t: 'action', c: ac[0] };
    return { t: 'temps' };
  }
  return { id: 'listeeclair', nom: 'ListeEclair', format: 1, LI: LI, AC: AC, BON: BON, connu: connu, norme: norme, posable: posable, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 0; },
    texteSolo: '12 catégories, l\'ordinateur connaît les mots', texteOnline: 'À deux sans ordinateur : 42 catégories, vous arbitrez',
    options: [{ k: 'temps', titre: 'Temps pour répondre', choix: [[20, '20 s'], [30, '30 s'], [45, '45 s'], [0, 'Sans']], def: 30, aide: 'Le jeu d\'origine donne 20 secondes, mais à l\'oral. Moitié moins pour ta dernière carte.' }, { k: 'manches', titre: 'Manches gagnantes', choix: [[1, '1'], [2, '2'], [3, '3']], def: 3 }],
    delai: function (G) { return G.R.phase === 'jeu' ? 2200 : 1300; }, newRound: newRound, attend: attend, act: act, bot: bot,
    winners: function (G) { var m = Math.max.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
