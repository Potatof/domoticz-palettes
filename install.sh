#!/usr/bin/env bash
# install.sh — installe (ou retire) Domoticz Palettes dans l'interface web de Domoticz.
# Installs (or removes) Domoticz Palettes in the Domoticz web UI.
#
# Le bloc palettes-ui.js est ajouté à la fin de www/styles/<thème>/custom.js (remplacé s'il y est déjà, repéré par
# ses lignes de début et de fin). Aucun redémarrage : recharger la page avec Ctrl+F5.
# The block is appended to www/styles/<theme>/custom.js (replaced if already there). No restart: reload with Ctrl+F5.
#
# Usage : ./install.sh [--www DOSSIER] [--theme NOM|all] [--remove]
#   --www    dossier www de Domoticz (par défaut : le premier trouvé parmi ~/domoticz/www, /home/pi/domoticz/www,
#            /opt/domoticz/www, /src/domoticz/www) / Domoticz www folder
#   --theme  thème à équiper (par défaut : all = tous les thèmes de styles/) / theme to patch (default: all)
#   --remove retire le bloc / removes the block
# Une mise à jour de Domoticz remet custom.js d'origine : relancer ce script ensuite.
# A Domoticz update restores the original custom.js: run this script again afterwards.
set -euo pipefail

ICI=$(cd "$(dirname "$0")" && pwd)
BLOC="$ICI/palettes-ui.js"
www="" ; theme="all" ; retire=0
while [ $# -gt 0 ]; do
    case "$1" in
        --www) www="${2:?--www DOSSIER}"; shift 2 ;;
        --theme) theme="${2:?--theme NOM}"; shift 2 ;;
        --remove) retire=1; shift ;;
        -h|--help) sed -n '2,15p' "$0"; exit 0 ;;
        *) echo "Option inconnue / unknown option: $1" >&2; exit 2 ;;
    esac
done

if [ -z "$www" ]; then
    for d in "$HOME/domoticz/www" /home/pi/domoticz/www /opt/domoticz/www /src/domoticz/www; do
        [ -d "$d/styles" ] && { www="$d"; break; }
    done
fi
[ -n "$www" ] && [ -d "$www/styles" ] || {
    echo "Dossier www de Domoticz introuvable : --www /chemin/vers/domoticz/www" >&2
    echo "Domoticz www folder not found: use --www /path/to/domoticz/www" >&2
    exit 1
}
[ -s "$BLOC" ] || { echo "$BLOC introuvable / not found" >&2; exit 1; }

debut=$(head -n 1 "$BLOC")
fin=$(tail -n 1 "$BLOC")

if [ "$theme" = all ]; then
    themes=()
    for d in "$www"/styles/*/; do themes+=("$(basename "$d")"); done
else
    themes=("$theme")
fi

for th in "${themes[@]}"; do
    dossier="$www/styles/$th"
    [ -d "$dossier" ] || { echo "Thème absent / theme not found: $dossier" >&2; exit 1; }
    cible="$dossier/custom.js"
    if [ ! -f "$cible" ]; then
        [ "$retire" = 1 ] && continue
        : > "$cible"
    fi
    tmp=$(mktemp "$cible.XXXXXX")
    # custom.js sans l'ancien bloc ni les lignes vides de la fin
    if ! awk -v debut="$debut" -v fin="$fin" '
        index($0, debut) == 1 { dans = 1 }
        !dans { lignes[++n] = $0 }
        index($0, fin) == 1 { dans = 0 }
        END {
            if (dans) exit 3
            while (n > 0 && lignes[n] ~ /^[ \t]*$/) n--
            for (i = 1; i <= n; i++) print lignes[i]
        }' "$cible" > "$tmp"; then
        rm -f "$tmp"
        echo "$cible : bloc incomplet, rien modifié / incomplete block, nothing changed" >&2
        exit 1
    fi
    [ "$retire" = 0 ] && { [ -s "$tmp" ] && echo >> "$tmp"; cat "$BLOC" >> "$tmp"; }
    if cmp -s "$tmp" "$cible"; then
        rm -f "$tmp"; echo "$th : déjà à jour / up to date"
    else
        chmod --reference="$cible" "$tmp" 2>/dev/null || chmod 644 "$tmp"
        mv "$tmp" "$cible"
        [ "$retire" = 1 ] && echo "$th : retiré / removed" || echo "$th : installé / installed"
    fi
done
echo "Recharger la page de Domoticz avec Ctrl+F5 / reload the Domoticz page with Ctrl+F5."
