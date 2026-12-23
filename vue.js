/* ListeEclair — affichage. */
(function () {
  'use strict';
  var J = window.Jeu, AC = J.AC, BON = J.BON, esc = window.Noyau.esc;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(c, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c ' + (AC[c] ? 'action' : BON[c] ? 'bonus' : 'lettre') + ' ' + (x || '') + '"' + (at || '') + '>' + (AC[c] ? AC[c].s + '<span class="p">' + AC[c].n + '</span>' : c + (BON[c] ? '<span class="bn">+' + BON[c] + '</span>' : '')) + '</' + t + '>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', t = '', ac = '', mine = '', msg, jeu = R.phase === 'jeu' && c.actif;
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp' + (R.turn === p && R.phase !== 'over' ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + G.totals[p] + ' manche' + (G.totals[p] > 1 ? 's' : '') + '</em></div><div class="inf">' + R.main[p].length + ' carte' + (R.main[p].length > 1 ? 's' : '') + '</div></div>'; });
    t = '<div class="cat"><small>Catégorie ' + (R.sens < 0 ? '· sens inversé' : '') + '</small><b>' + (R.liste == null || R.phase === 'liste' ? '…' : esc(J.LI[R.liste].n)) + '</b>' + (R.dits.length && R.phase !== 'liste' ? '<small>Déjà dits : ' + R.dits.slice(-12).map(esc).join(', ') + '</small>' : '') + '</div>';
    if (R.phase === 'juge') t += '<div class="encart"><small>' + c.nom(R.turn) + ' propose pour ' + R.essai.c + '</small><b>' + esc(R.essai.m) + '</b></div>';
    if (R.phase === 'over') msg = 'Manche terminée';
    else if (R.phase === 'juge') msg = c.actif ? (R.juge === R.turn ? 'Je ne connais pas ce mot. Il est bon ?' : 'Tu acceptes ce mot ?') : c.nom(R.juge) + ' décide…';
    else if (!c.actif) msg = (R.phase === 'liste' ? 'Choix de la catégorie : ' : 'Au tour de ') + c.nom(R.turn) + '…';
    else msg = R.phase === 'liste' ? 'Choisis la catégorie' : R.phase === 'bonus' ? 'À qui donnes-tu ' + (R.reste > 1 ? 'une carte ? (encore ' + R.reste + ')' : 'une carte ?') : S.c == null ? 'Choisis une carte' : AC[S.c] ? AC[S.c].d : 'Un mot en ' + S.c;
    if (me >= 0) {
      mine = '<div class="titreMain">' + (R.main[me].length === 1 ? 'Dernière carte !' : 'Tes cartes') + ' · ' + G.totals[me] + ' manche' + (G.totals[me] > 1 ? 's' : '') + '</div><div class="main"' + (R.main[me].length > 12 ? ' style="--cw:42px"' : '') + '>' + R.main[me].map(function (x, i) { var ok = J.posable(G, me, x); return carte(x, S.i === i ? 'on' : jeu && !ok ? 'non' : '', jeu && ok ? Se(i + ':' + x) : ''); }).join('') + '</div>';
      if (c.actif) {
        if (R.phase === 'liste') ac = R.prop.map(function (l) { return '<button class="btn sun large"' + A({ t: 'liste', l: l }) + '>' + esc(J.LI[l].n) + '</button>'; }).join('');
        if (R.phase === 'juge') ac = '<button class="btn sun"' + A({ t: 'oui' }) + '>Accepter</button><button class="btn ghost"' + A({ t: 'non' }) + '>Refuser</button>';
        if (R.phase === 'bonus' || jeu && S.c === 'troc') G.seats.forEach(function (s, p) { if (p !== me) ac += '<button class="btn sun"' + A(R.phase === 'bonus' ? { t: 'don', q: p } : { t: 'action', c: 'troc', q: p }) + '>' + c.nom(p) + ' (' + R.main[p].length + ')</button>'; });
        if (jeu) {
          if (S.c && AC[S.c] && S.c !== 'troc') ac = '<button class="btn sun"' + A({ t: 'action', c: S.c }) + '>Jouer ' + AC[S.c].n + '</button>';
          if (S.c && !AC[S.c]) ac = '<form data-f="mot"><input class="txt" id="champ" maxlength="40" autocomplete="off" autocorrect="off" placeholder="' + S.c + '…" aria-label="Mot en ' + S.c + '"><button class="btn sun" type="submit">Valider</button></form>';
          ac += '<button class="btn ghost"' + A({ t: 'temps', v: 1 }) + '>Passer (pioche 1)</button>';
        }
      }
    }
    return { sous: 'Premier à ' + G.opt.manches + ' manche' + (G.opt.manches > 1 ? 's' : ''), opps: o, table: t, msg: msg, mine: mine, actions: ac };
  }
  window.Vue = { rend: rend, sel: function (S, s) { var x = s.split(':'); if (S.i === +x[0]) S.i = S.c = null; else { S.i = +x[0]; S.c = x[1]; } setTimeout(function () { var f = document.getElementById('champ'); if (f) f.focus(); }, 0); },
    form: function (S, f, v) { return v.trim() ? { t: 'mot', c: S.c, m: v } : null; },
    chrono: function (c) { var t = c.G.opt.temps; return c.R.phase === 'jeu' && c.actif && t ? { cle: c.G.roundNo + ':' + c.R.no, s: c.R.main[c.me].length === 1 ? Math.ceil(t / 2) : t, a: { t: 'temps' } } : null; },
    hero: function () { return ['P', 'A', 'Q', 'liste'].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Se débarrasser le premier de ses 8 cartes pour gagner la manche.</p><h4>À ton tour</h4><p>Joue une carte lettre en écrivant un mot de la catégorie qui commence par cette lettre, ou joue une carte action. Mot faux, répété ou trop lent : tu gardes ta carte et tu en pioches une.</p><h4>Lettres bonus</h4><p>Les lettres difficiles font piocher des cartes aux adversaires de ton choix : +1 pour E, H, I, J, O, U ; +2 pour K, W, Y, Z ; +3 pour Q et X.</p><h4>Cartes action</h4><ul>' + Object.keys(AC).map(function (k) { return '<li>' + AC[k].s + ' <b>' + AC[k].n + '</b> : ' + AC[k].d.toLowerCase() + '.</li>'; }).join('') + '</ul><p>On ne peut pas finir sur une carte action.</p><h4>Mots inconnus</h4><p>Si le jeu ne connaît pas ton mot, l\'autre joueur décide. Contre les ordinateurs, c\'est toi : sois honnête.</p>' };
})();
