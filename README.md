# ListeEclair

Une catégorie, une lettre, quelques secondes. Vide ta main.

Application web (PWA) pour iPhone et iPad : petit bac en cartes. Mécanique inspirée de Crack List (Yaqua) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- 42 catégories maison, dont 12 avec mots connus des ordinateurs (234 dans la boîte).
- Répartition des lettres fixée ici ; le I et le J, cités deux fois par la source, valent +1.
- 30 secondes par défaut au lieu de 20 : on écrit au lieu de parler. Réglable.
- Mot inconnu : l'autre joueur décide, ou toi-même contre les ordinateurs.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
