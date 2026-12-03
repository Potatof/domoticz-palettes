# Domoticz Palettes

*[English version](README.md)*

Palettes de couleurs pour l'interface web de [Domoticz](https://www.domoticz.com) **et ses courbes**, choisies par
appareil, avec un curseur d'arrondi des coins. 24 palettes reconnues, issues des éditeurs de code et
d'applications appréciées pour leur interface.

![Menu des palettes (Dracula)](screenshots/dracula-menu.png)

- **En un clic** : une entrée **Palette** s'ajoute à la barre de navigation ; on choisit, la page se recharge.
  « Domoticz d'origine » remet tout comme avant.
- **Par appareil** : le choix est gardé par le navigateur (`localStorage`). Le PC en Dracula, la tablette de la
  cuisine en Solarized Light, la TV d'origine. Rien n'est écrit dans Domoticz, aucun redémarrage, aucune écriture en
  base.
- **Les courbes suivent** : la température reste « jaune », la consigne « verte », l'humidité « bleue »… avec le
  jaune, le vert et le bleu de la palette. Transparence, zones et dégradés gardés ; cartes de chaleur intactes.
- **Arrondi des coins** : un curseur en bas du menu multiplie tous les arrondis par 0 (coins carrés) à 3, avec
  aperçu immédiat. Cercles et pastilles restent ronds.
- **9 langues** : English, Français, Deutsch, Italiano, Español, Nederlands (Vlaams), Português, Polski,
  Українська — celle de l'interface de Domoticz, sinon l'anglais.
- **Lisible** : le contraste du texte de chaque palette est testé (WCAG AA, ≥ 4,5:1 sur fonds, widgets et fenêtres).

## Palettes

| Famille | Palettes |
|---|---|
| Éditeurs sombres | Dracula, One Dark (Atom), Monokai, Nord, Gruvbox Dark, Tokyo Night, Catppuccin Mocha, VS Code Dark+, Solarized Dark, Notepad++ Obsidian |
| Éditeurs clairs | Solarized Light, VS Code Light+, GitHub Light, Catppuccin Latte, Gruvbox Light, Notepad++ (défaut) |
| Applications | Windows 11 (sombre), macOS (sombre), Material You (Android), GitHub Dark, Spotify, Discord |
| Haute lisibilité | Contraste élevé (noir, texte blanc, accents jaunes), Okabe-Ito (sûre pour les daltoniens, Okabe & Ito 2008) |

Couleurs relevées sur les palettes officielles de chaque projet (source citée dans le code). Les teintes absentes
d'une palette sont complétées dans son esprit, et c'est indiqué. Les palettes « Applications » sont *inspirées* des
couleurs de ces produits, sans lien avec leurs éditeurs.

Captures d'écran : voir le [README anglais](README.md#screenshots).

## Installation

Domoticz avec l'interface web actuelle (essayé avec la **2026.4**, build 18556, thème `default`). Sur la machine
de Domoticz :

```
git clone https://github.com/Potatof/domoticz-palettes.git
cd domoticz-palettes
./install.sh                          # trouve ~/domoticz/www, /home/pi/domoticz/www, /opt/domoticz/www…
./install.sh --www /chemin/vers/domoticz/www --theme default   # dossier explicite / un seul thème
```

Puis recharger la page de Domoticz avec **Ctrl+F5**. Le script ajoute le bloc à `www/styles/<thème>/custom.js`
(tous les thèmes par défaut) en remplaçant une version précédente ; le relancer est sans risque.

- **Docker** : le lancer sur le dossier `www` monté, ou recopier soi-même `palettes-ui.js` à la fin de
  `styles/<thème>/custom.js` (garder ses première et dernière lignes : elles repèrent le bloc).
- **Après une mise à jour de Domoticz** : elle remet le `custom.js` d'origine ; relancer `./install.sh`.
- **Désinstaller** : `./install.sh --remove`.

## Fonctionnement, ajout d'une palette, licence

Voir le [README anglais](README.md#how-it-works). Licence [MIT](LICENSE) © 2026 Potatof.
