#!/usr/bin/env python3
"""Writes aircraft/src/doc8643.ts: an icon for every ICAO type designator.

ICAO Doc 8643 gives each designator a description (L2J = landplane, two jets;
H1T = helicopter, one turboshaft; G1P = gyroplane; A = amphibian, S = seaplane,
R = tiltrotor) and a wake turbulence category (L, M, H). The rules below turn
those, plus a few words of the model name, into one of the aircraft icons.
The hand-written TYPE_LIST in classify.ts still wins where both name a type.

Usage: python3 aircraft/src/gen_doc8643.py <icao_aircraft_types.json>
  The input is airframesio/aircraft-db data/icao_aircraft_types.json:
  {"A320": ["AIRBUS A-320", "L2J", "M"], ...}
Then run aircraft/src/build.mjs.
"""

import json
import os
import re
import sys

FIGHTER = re.compile(
    r"\bF-\d|\bF/A-|\bA-4\b|\bA-10\b|\bAV-8|MiG|MIKOYAN|SUKHOI|\bSu-\d|Mirage|Rafale|EUROFIGHTER|Typhoon|Tornado|"
    r"Gripen|Harrier|Hornet|Eagle\b|Viper|Fighting Falcon|Phantom|Tiger|Skyhawk|Alpha Jet|Hawk\b|Goshawk|\bT-7\b|"
    r"\bT-38|\bT-45|\bT-50|\bL-39|\bL-59|\bL-159|AERMACCHI|\bM-346|\bMB-3|Hunter|Jaguar|Kfir|Tejas|JF-17|\bJ-\d|"
    r"\bFC-\d|Mystere|Etendard|Starfighter|Sabre\b|Crusader|Delta Dart|Iryda|Albatros|Shanying|Hongdu|Lightning|"
    r"Thunderbolt|Strikemaster|Galeb|Super Galeb|Hurjet|Yak-130|Saab 105|\bJ 3[25]|Draken|Viggen|Ghibli",
    re.I,
)
DRONE = re.compile(r"\b[RMC]Q-\d|\bQ-\d|Global Hawk|Reaper|Predator|Triton|Stingray|Okhotnik|Kizilelma|Anka|Bayraktar|\bGJ-\d|\bUAV\b|drone", re.I)
BIZJET = re.compile(
    r"CESSNA|GULFSTREAM|DASSAULT|LEARJET|\bLEAR\b|HAWKER|BEECH|RAYTHEON|Phenom|Legacy|Praetor|Lineage|Challenger|"
    r"Global \d|Global Express|\bIAI\b|ISRAEL AIRCRAFT|PILATUS|HONDA|SABRELINER|Sabreliner|ECLIPSE|CIRRUS|SYBERJET|"
    r"NEXTANT|PIAGGIO|\bADAM\b|EPIC|STRATOS|Citation|Falcon|Westwind|Astra|JetStar|Jetstar|Diamond|Premier|Hansa|"
    r"\bVLJ\b|Mustang|Corvette|MU-300|Jet Commander|Morane|Paris\b|Spectrum|Grob G-?180|Viper ?Jet|Comp Air",
    re.I,
)
REGIONAL = re.compile(r"\bCRJ|Regional Jet|\bERJ|EMB-1[34]5|FOKKER|E-?Jet|\bARJ|Superjet|Yak-40|328JET|Avro RJ|\bRJ\d|Caravelle|BAC One-Eleven|BAC-111|\bOne-Eleven|Tu-134|F-28|Fellowship|MRJ-|SpaceJet", re.I)
MIL_HELI = re.compile(r"Apache|Cobra|Black Hawk|Seahawk|Chinook|Sea Stallion|Super Stallion|Mangusta|Tiger|Hind|Havoc|Hokum|\bAH-|\bUH-60|\bCH-4|\bCH-53|\bMH-|\bMi-24|\bMi-28|\bMi-35|\bKa-5", re.I)
WIDEBODY_3 = re.compile(r"DC-10|MD-11|L-1011|TriStar|Il-86", re.I)


def icon_for(code: str, name: str, desc: str, wtc: str) -> str | None:
    kind = desc[:1]
    engines = desc[1:2]
    power = desc[2:3]
    n = int(engines) if engines.isdigit() else 0
    if code == "GLID":
        return "glider"
    if kind in ("H", "R") and power == "E" and n >= 4:  # electric multirotor air taxis (Joby, ...)
        return "evtol"
    if kind == "H":
        return "military-helicopter" if MIL_HELI.search(name) else "helicopter"
    if kind == "R":
        return "tiltrotor"
    if kind == "G":
        return "gyroplane"
    if kind == "D":
        return "uav"
    if kind == "B":  # balloon (airships are 'SHIP' in the hand list)
        return "hot-air-balloon"
    if kind == "V":  # ground vehicles (GND, EMER)
        return "ground-vehicle"
    if kind == "P":  # PARA: parachutists, nothing that flies by itself
        return None
    if kind not in ("L", "A", "S"):
        return None
    if DRONE.search(name):
        return "uav"
    if n == 0:
        return "glider" if power in ("", "-") else "light"
    if power == "J":
        if n >= 4:
            return "quad"
        if n == 3:
            if wtc == "H" or WIDEBODY_3.search(name):
                return "trijet"
            return "bizjet" if BIZJET.search(name) and not re.search(r"BOEING|TUPOLEV|YAKOVLEV|Trident", name, re.I) else "airliner"
        if n == 2 and wtc != "H" and REGIONAL.search(name):
            return "regional"
        if FIGHTER.search(name):
            return "fighter"
        if n == 2:
            if wtc == "H":
                return "widebody"
            if wtc == "L" or BIZJET.search(name):
                return "bizjet"
            return "airliner"
        # One jet: fighters and trainers are medium, very light jets light.
        return "fighter" if wtc != "L" and not BIZJET.search(name) else "bizjet"
    # Propellers (piston, turboprop, electric). Amphibians and seaplanes first.
    if kind in ("A", "S"):
        return "seaplane"
    if n >= 4:
        # Most four-turboprops on the map are C-130s, A400s, P-3s and An-12s.
        return "military-transport" if power == "T" else "turboprop"
    if n >= 2:
        if wtc in ("M", "H"):
            return "turboprop"
        return "light-twin" if n == 2 else "light"
    return "light"


def main() -> None:
    src = sys.argv[1] if len(sys.argv) > 1 else "icao_aircraft_types.json"
    with open(src) as f:
        types = json.load(f)
    groups: dict[str, list[str]] = {}
    for code in sorted(types):
        name, desc, wtc = (types[code] + ["", "", ""])[:3]
        if not re.fullmatch(r"[A-Z0-9]{2,4}", code):
            continue
        key = icon_for(code, name or "", desc or "", wtc or "")
        if key:
            groups.setdefault(key, []).append(code)

    lines = [
        "// ICAO Doc 8643 type designators by icon. GENERATED by aircraft/src/gen_doc8643.py",
        "// from airframesio/aircraft-db data/icao_aircraft_types.json: do not edit here.",
        "// TYPE_LIST (classify.ts) wins where both name a designator.",
        "const DOC8643_LIST: Record<string, string> = {",
    ]
    for key in sorted(groups):
        codes = groups[key]
        chunks = [" ".join(codes[i : i + 24]) for i in range(0, len(codes), 24)]
        joined = " +\n    ".join(f"'{c} '" for c in chunks)
        lines.append(f"  '{key}':\n    {joined},")
    lines.append("};")
    lines.append("")
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "doc8643.ts")
    with open(out, "w") as f:
        f.write("\n".join(lines) + "\n")
    total = sum(len(v) for v in groups.values())
    print(f"wrote {out}: {total} designators")
    for key in sorted(groups, key=lambda k: -len(groups[k])):
        print(f"  {key}: {len(groups[key])}")


if __name__ == "__main__":
    main()
