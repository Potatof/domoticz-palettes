# Domoticz Palettes

*[English version](README.md)*

> **Nécessite Domoticz 2026.2 ou plus récent** (essayé avec la 2026.4, build 18751).
>
> Discussion : [sujet sur le forum Domoticz](https://forum.domoticz.com/viewtopic.php?t=45376) (en anglais) — questions et retours bienvenus.

Palettes de couleurs pour l'interface web de [Domoticz](https://www.domoticz.com) **et ses courbes**, choisies par
appareil, avec un curseur d'arrondi des coins. 29 palettes reconnues, issues des éditeurs de code et
d'applications appréciées pour leur interface, choisies pour des fonds variés (pas seulement des gris neutres) et
des textes adoucis.

![Menu des palettes (Dracula)](screenshots/dracula-menu.png)

- **En un clic** : une entrée **Palette** s'ajoute au menu **Configuration** (ou **Autre**, sans droits d'administrateur) ; on choisit, la page se recharge.
  « Domoticz d'origine » remet tout comme avant.
- **Par appareil** : le choix est gardé par le navigateur (`localStorage`). Le PC en Dracula, la tablette de la
  cuisine en Solarized Light, la TV d'origine. Rien n'est écrit dans Domoticz, aucun redémarrage, aucune écriture en
  base.
- **Les courbes suivent** : la température reste « jaune », la consigne « verte », l'humidité « bleue »… avec le
  jaune, le vert et le bleu de la palette. Transparence, zones et dégradés gardés ; cartes de chaleur intactes.
- **Boutons, menus et en-têtes de tableaux** suivent aussi la palette, sur toutes les pages
  ([capture](screenshots/dracula-switches.png)).
- **Arrondi des coins** : un curseur en bas du menu multiplie tous les arrondis par 0 (coins carrés) à 3, avec
  aperçu immédiat. Cercles et pastilles restent ronds.
- **9 langues** : English, Français, Deutsch, Italiano, Español, Nederlands (Vlaams), Português, Polski,
  Українська — celle de l'interface de Domoticz, sinon l'anglais.
- **Icônes** : les images des appareils gardent leurs couleurs ; le plugin compagnon
  [Domoticz Icons](https://github.com/Potatof/domoticz-icons) les redessine en cinq modèles, aux couleurs de la palette.
- **Lisible** : le contraste du texte de chaque palette est testé (WCAG AA, ≥ 4,5:1 sur fonds, widgets et fenêtres).

## Palettes

| Famille | Palettes |
|---|---|
| Éditeurs sombres | Dracula, One Dark (Atom), Monokai, Nord, Gruvbox Dark, Tokyo Night, Catppuccin Mocha, VS Code Dark+, Solarized Dark, Notepad++ Obsidian, Everforest Dark, Kanagawa, Night Owl, Zenburn, Monokai Pro |
| Éditeurs clairs | Solarized Light, VS Code Light+, GitHub Light, Catppuccin Latte, Gruvbox Light, Rosé Pine Dawn, Tokyo Night Day, Kanagawa Lotus |
| Applications | Material You (Android), GitHub Dark, Spotify, Discord |
| Haute lisibilité | Contraste élevé (noir, texte blanc, accents jaunes), Okabe-Ito (sûre pour les daltoniens, Okabe & Ito 2008) |

Couleurs relevées sur les palettes officielles de chaque projet (source citée dans le code). Les teintes absentes
d'une palette sont complétées dans son esprit, et c'est indiqué. Les palettes « Applications » sont *inspirées* des
couleurs de ces produits, sans lien avec leurs éditeurs.

Captures d'écran : voir le [README anglais](README.md#screenshots).

## Installation

Nécessite **Domoticz 2026.2 ou plus récent**. Cette version a introduit les thèmes par variables CSS
(`www/css/variables.css`) sur lesquels repose cet ajout ; sur une version plus ancienne l'interface ne changerait
presque pas, donc `install.sh` refuse d'y installer (`--force` pour essayer quand même). Essayé avec la **2026.4**
(build 18751, thème `default`) ; les 2026.2 et 2026.3 ont les mêmes fichiers et règles de style, mais n'ont pas été
essayées. Sur la machine de Domoticz :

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

## Avertissement

Ce projet est fourni **« tel quel »**, sans aucune garantie, expresse ou implicite, notamment d'adéquation à un
usage particulier. Son installation et son utilisation se font **à vos propres risques**. La responsabilité de
l'auteur ne pourra être engagée pour aucun dommage, perte de données, dysfonctionnement ou interruption de votre
installation Domoticz, de votre domotique ou de tout équipement connecté, direct ou indirect, résultant de son
installation, de son utilisation ou de l'impossibilité de l'utiliser.

- Il ne change que l'apparence de l'interface web, dans votre navigateur. Il n'envoie aucune commande aux appareils
  et n'écrit rien dans la base, les réglages ou les scripts de Domoticz ; l'installeur ne modifie que
  `www/styles/<thème>/custom.js`.
- **Sauvegardez** votre installation (au moins `custom.js`) avant d'installer, comme pour toute modification.
- C'est un projet indépendant, **sans lien avec** l'équipe de Domoticz ni avec les propriétaires des produits dont
  les couleurs ont inspiré certaines palettes (Microsoft, Google, GitHub, Spotify, Discord…). Les marques
  citées appartiennent à leurs propriétaires respectifs.
- Domoticz évolue : une version future peut modifier son interface et casser ou altérer cet ajout. Nécessite
  Domoticz 2026.2 ou plus récent ; essayé avec la 2026.4 (builds 18706 et 18751) seulement. Assistance au mieux, par les « issues » GitHub.

Voir aussi la [licence MIT](LICENSE), qui régit l'utilisation de ce logiciel (le texte anglais fait foi).

## Fonctionnement, ajout d'une palette, licence

Voir le [README anglais](README.md#how-it-works). Licence [MIT](LICENSE) © 2026 Potatof.
