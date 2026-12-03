#!/usr/bin/env bash
# install.sh — installs (or removes) Domoticz Palettes in the Domoticz web UI.
#
# The palettes-ui.js block is appended to www/styles/<theme>/custom.js (replaced if already there, found by its
# first and last lines). No restart needed: reload the Domoticz page with Ctrl+F5.
#
# Requires Domoticz 2026.2 or later (CSS-variable theming, www/css/variables.css); tested with 2026.4.
#
# Usage: ./install.sh [--www FOLDER] [--theme NAME|all] [--remove] [--force]
#   --www    Domoticz www folder (default: the first one found among ~/domoticz/www, /home/pi/domoticz/www,
#            /opt/domoticz/www, /src/domoticz/www)
#   --theme  theme to patch (default: all = every theme in styles/)
#   --remove removes the block
#   --force  installs even if www/css/variables.css is missing (Domoticz older than 2026.2)
# A Domoticz update restores the original custom.js: run this script again afterwards.
#
# Provided "as is", without warranty of any kind; use at your own risk (see README and LICENSE). It only edits
# custom.js files, but back up your Domoticz installation first if in doubt.
set -euo pipefail

ICI=$(cd "$(dirname "$0")" && pwd)
BLOC="$ICI/palettes-ui.js"
www="" ; theme="all" ; retire=0 ; force=0
while [ $# -gt 0 ]; do
    case "$1" in
        --www) www="${2:?--www FOLDER}"; shift 2 ;;
        --theme) theme="${2:?--theme NAME}"; shift 2 ;;
        --remove) retire=1; shift ;;
        --force) force=1; shift ;;
        -h|--help) sed -n '2,18p' "$0"; exit 0 ;;
        *) echo "Unknown option: $1 (see --help)" >&2; exit 2 ;;
    esac
done

if [ -z "$www" ]; then
    for d in "$HOME/domoticz/www" /home/pi/domoticz/www /opt/domoticz/www /src/domoticz/www; do
        [ -d "$d/styles" ] && { www="$d"; break; }
    done
fi
[ -n "$www" ] && [ -d "$www/styles" ] || {
    echo "Domoticz www folder not found: use --www /path/to/domoticz/www" >&2
    exit 1
}
[ -s "$BLOC" ] || { echo "$BLOC not found" >&2; exit 1; }
if [ "$retire" = 0 ] && [ "$force" = 0 ] && [ ! -f "$www/css/variables.css" ]; then
    echo "$www/css/variables.css not found: Domoticz Palettes requires Domoticz 2026.2 or later." >&2
    echo "Nothing installed. Use --force to install anyway (the interface would barely change)." >&2
    exit 1
fi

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
    [ -d "$dossier" ] || { echo "Theme not found: $dossier" >&2; exit 1; }
    cible="$dossier/custom.js"
    if [ ! -f "$cible" ]; then
        [ "$retire" = 1 ] && continue
        : > "$cible"
    fi
    tmp=$(mktemp "$cible.XXXXXX")
    # custom.js without the previous block nor trailing blank lines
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
        echo "$cible: incomplete block (start marker without end marker), nothing changed" >&2
        exit 1
    fi
    [ "$retire" = 0 ] && { [ -s "$tmp" ] && echo >> "$tmp"; cat "$BLOC" >> "$tmp"; }
    if cmp -s "$tmp" "$cible"; then
        rm -f "$tmp"; echo "$th: already up to date"
    else
        chmod --reference="$cible" "$tmp" 2>/dev/null || chmod 644 "$tmp"
        mv "$tmp" "$cible"
        [ "$retire" = 1 ] && echo "$th: removed" || echo "$th: installed"
    fi
done
echo "Reload the Domoticz page with Ctrl+F5."
