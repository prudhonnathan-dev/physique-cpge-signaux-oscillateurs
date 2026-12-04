# Physique CPGE — Oscillateurs, RSF, Résonance, Filtres & Fourier

Site web éditorial complet pour maîtriser le bloc **Signaux Physiques** de CPGE (MPSI / PCSI) et préparer efficacement les concours **CCINP, CentraleSupélec, Mines-Ponts et X-ENS**.

## Ouvrir le site en 1 clic

**[https://prudhonnathan-dev.github.io/physique-cpge-signaux-oscillateurs/](https://prudhonnathan-dev.github.io/physique-cpge-signaux-oscillateurs/)**

---

## Contenu du site

- **Accueil & Suivi de progression** — Oscilloscope animé (battements, Lissajous, spirale de phase), accès direct aux 8 chapitres et suivi sauvegardé dans le navigateur (`localStorage`).
- **Le Cours Complet (8 chapitres + 22 schémas IEC + 24 petits exercices)** — Oscillateur harmonique (horizontal, vertical, pendule, LC), Énergétique / portrait de phase / amortissement, Dipôles linéaires en RSF & Fresnel, Millman / Thévenin–Norton / Puissance & Adaptation, Résonances d'intensité et de tension, Diagrammes de Bode & 1er ordre, les 4 filtres du 2nd ordre (Passe-bas, Passe-haut, Passe-bande, Réjecteur/Notch), et Séries de Fourier / Parseval / Filtrage spectral.
- **30 Problèmes Type Concours (Niveaux 1 à 5 — 30/30 schématisés)** — Chaque énoncé est éclairé par son schéma technique vectoriel (circuits norme IEC, montages mécaniques, diagrammes de Fresnel et chaînes de filtrage), du socle fondamental jusqu'aux classiques Mines-Ponts, CentraleSupélec et X-ENS (Sismographe/Accéléromètre, Pont de Wien, Pont de Maxwell, Effet de charge, Passe-tout, Modèle de Lorentz, Oscillateurs couplés & battements, Étouffeur de Frahm, Échelle infinie LC, Formule de Borda, Frottement solide de Coulomb, Redressement double alternance & Parseval).
- **Simulateur de Colle & Boussole** — 22 flashcards d'oral (questions de cours & pièges fatals) + Boussole du Physicien recherchable.
- **Laboratoire de Physique Interactif** — 5 simulateurs temps réel en HTML5 Canvas : Oscillateur & Portrait de phase, Fresnel & RLC série, Courbes de résonance ($I, U_C, U_L$), Traceur de Bode (6 filtres canoniques, courbes exactes + asymptotes), et Synthèse de Fourier & Filtrage spectral.

## Structure du dépôt

```text
├── index.html   # Structure HTML5 (5 vues intégrées)
├── styles.css   # Design éditorial Émeraude Viridien & Cuivre / Oscilloscope de Nuit
├── diagrams.js  # Bibliothèque de 38 schémas SVG vectoriels (norme IEC / CPGE), thème-adaptatifs
├── content.js   # Cours complet (8 ch.) + 30 exercices concours + 52 figures embarquées (0 ms)
├── app.js       # Moteur KaTeX/Markdown/SVG, filtres concours, progression & flashcards
├── lab.js       # 5 simulateurs de physique temps réel (Canvas HiDPI)
└── .nojekyll    # Déploiement direct GitHub Pages
```
