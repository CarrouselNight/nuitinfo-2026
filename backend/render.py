"""Rendu terminal : texte ANSI sur 80 colonnes."""

import textwrap

WIDTH = 80
RESET = "\033[0m"
BOLD = "1"
BASE = "https://nuitinfo.azterny.com"

BANNER = r"""
  __  __ _   _ ____  _____ _____
 |  \/  | | | / ___|| ____| ____|
 | |\/| | | | \___ \|  _| |  _|
 | |  | | |_| |___) | |___| |___
 |_|  |_|\___/|____/|_____|_____|   DES INNOVATIONS  2006 - 2046
"""

ART = {
    "vie-quotidienne": ["    ______", "   | .--. |", "   | |  | |", "   | '--' |", "   |__()__|"],
    "climat": ["      &&&", "    &&&&&&&", "   &&&&&&&&&", "      |||", "  ~~~~|||~~~~"],
    "sante": ["      ____", "   __|    |__", "  |__      __|", "     |    |", "     |____|"],
    "espace": ["       /\\", "      /  \\", "     | () |", "     |    |", "    /_^^^^_\\"],
    "insolites": ["      ???", "    ( o.O )", "     > ^ <", "    /     \\", "   (__) (__)"],
}


def paint(text, code):
    return f"\033[{code}m{text}{RESET}"


def wrap(text, indent="  "):
    return textwrap.wrap(text, WIDTH, initial_indent=indent, subsequent_indent=indent)


def rule(code):
    return paint("=" * WIDTH, code)


def screen(lines):
    return "\n".join(lines) + "\n"


def command(path, label):
    return [paint(f"  curl -sL {BASE}{path}", BOLD), f"      {label}"]


def home():
    return screen(
        [paint(BANNER.strip("\n"), "33"), rule("33"),
         "Bienvenue en 2046 : 40 ans de réussites de l'Humanité dans un seul musée.",
         "Des victoires bien réelles (2006-2023) aux inventions imaginées (2027-2046).",
         "Poussez une porte, remontez la frise et applaudissez vos préférées.",
         rule("33"), paint("COMMANDES DISPONIBLES", BOLD)]
        + command("/", "cet accueil")
        + command("/salles", "les 5 portes du musée")
        + command("/salle/climat", "la frise d'une salle")
        + command("/oeuvre/1", "la fiche d'une oeuvre")
        + [paint('  curl -d "action=applaudir" \\', BOLD),
           paint(f"       {BASE}/oeuvre/1", BOLD),
           "      applaudir une oeuvre"]
    )


def rooms(all_rooms, works):
    lines = [paint("LES 5 PORTES DU MUSÉE", BOLD), rule(BOLD)]
    for room in all_rooms:
        count = sum(work["room"] == room["slug"] for work in works)
        lines += [
            paint(f"  [#]  {room['name']:<34} {count:>2} oeuvres", room["ansi"]),
            f"       curl -sL {BASE}/salle/{room['slug']}",
        ]
    return screen(lines)


def room_timeline(room, works):
    code = room["ansi"]
    lines = [paint(room["name"].upper(), f"{BOLD};{code}"), rule(code), *wrap(room["intro"]), "",
             "  2006 o---- réel ----> 2023  . . . .  2027 ---- imaginé ----> 2046", ""]
    for work in works:
        kind = "RÉEL " if work["historical"] else "FUTUR"
        title = textwrap.wrap(work["title"], 48)
        lines.append(
            f"  {paint(str(work['year']), code)} {paint('o', code)} {kind} "
            f"{title[0]:<48} #{work['id']:<3}{work['votes']:>5} bravos"
        )
        lines += [f"       {paint('|', code)}       {part}" for part in title[1:]]
    lines += ["", f"  Fiche : curl -sL {BASE}/oeuvre/{works[0]['id']}",
              f"  Retour: curl -sL {BASE}/salles"]
    return screen(lines)


def testimony(work):
    if not work["testimony"]:
        return []
    return [paint("Souvenir de 2046 (fictif)", BOLD), *wrap(f"« {work['testimony']} »"), ""]


def work_card(room, work, message=None):
    code = room["ansi"]
    badge = "HISTORIQUE" if work["historical"] else "FUTUR (imaginaire)"
    lines = [paint(f"*** {message} ***", f"{BOLD};32")] if message else []
    lines += [rule(code), *(paint(part, code) for part in ART[room["slug"]]), rule(code),
              f"  {work['year']}  [{badge}]  {room['name']}",
              *(paint(part, BOLD) for part in wrap(work["title"])), "",
              *wrap(work["description"]), "",
              paint("Comment ça marche", BOLD), *wrap(work["how"]), "",
              paint("Ce que ça change", BOLD), *wrap(work["impact"]), "",
              *testimony(work),
              paint(f"  Applaudissements : {work['votes']}", code), "",
              '  Applaudir : curl -d "action=applaudir" \\',
              f"                   {BASE}/oeuvre/{work['id']}",
              f"  La salle  : curl -sL {BASE}/salle/{room['slug']}"]
    return screen(lines)


def error(message):
    return screen([paint(message, "31"), f"Accueil : curl -sL {BASE}/"])
