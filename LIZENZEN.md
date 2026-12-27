# Assets und Lizenzen

Alle Dateien liegen lokal im Projekt, es gibt keine Hotlinks. CC0 verlangt keine Namensnennung; die Urheber werden trotzdem genannt. Die Originalseiten waren aus der Entwicklungsumgebung nicht erreichbar. Bezogen wurden die Pakete deshalb über öffentliche GitHub-Spiegel; die Lizenzangaben stammen aus den dort beigelegten Lizenzdateien und Übersichten.

## Modelle und Animationen

| Dateien in `assets/models/` | Werk | Urheber | Lizenz | Bezug |
|---|---|---|---|---|
| `m.glb`, `f.glb` | Universal Base Characters, Modular Character Outfits | Quaternius (quaternius.com) | CC0 1.0 | github.com/Dallolz/moorfall-assets |
| `anims.glb` | Universal Animation Library 1 und 2 | Quaternius | CC0 1.0 | github.com/Dallolz/moorfall-assets |
| `wolf`, `fox`, `deer` | Animated Animals | Quaternius | CC0 1.0 | github.com/Dallolz/moorfall-assets |
| `cow`, `horse`, `pig`, `sheep` | LowPoly Animated Farm Animal Pack | Quaternius | CC0 1.0 | github.com/zuujis-cc0/opengameart-quaternius-3d-art |
| `village.glb` | Medieval Village MegaKit (Standard) | Quaternius | CC0 1.0 | github.com/J-Ponzo/gltf-medieval-village-megakit |
| `props.glb` | Fantasy Props MegaKit (Standard) | Quaternius | CC0 1.0 | github.com/zuujis-cc0/opengameart-quaternius-3d-art |
| `weapons.glb` (Bogen, Pfeil, drei Schilde, Doppelaxt, Claymore) | Modular Weapons Pack | Quaternius | CC0 1.0 | github.com/Dallolz/moorfall-assets |
| `weapons.glb` (übrige) | Antique Estoc, Ornate Medieval Mace, Ornate Medieval Dagger, Ornate War Hammer, Kite Shield, Wooden Axe | Poly Haven (polyhaven.com) | CC0 1.0 | github.com/zuujis-cc0/polyhaven-models-* |
| `scans.glb` | Rock Moss Set 01/02, Boulder 01, Tree Stump 01, Stone Fire Pit, Gothic Statue, Horse Statue 01, Treasure Chest, Large Iron Gate, Large Castle Door, Spinning Wheel 01 | Poly Haven | CC0 1.0 | github.com/zuujis-cc0/polyhaven-models-* |
| `plants.glb` | Fern 02, Shrub 02, Nettle Plant, Grass Medium 01/02, Celandine 01, Weed Plant 02, Dead Tree Trunk 02, Tree Stump 02, Dry Branches Medium 01 | Poly Haven | CC0 1.0 | github.com/zuujis-cc0/polyhaven-models-nature* |
| `waren.glb` | Food Apple 01, Food Pears Asian 01, Yellow Onion, Wicker Basket 01/02, Ceramic Pot, Jug 01, Wooden Bowl 01, Wooden Bucket 01, Wine Barrel 01 | Poly Haven | CC0 1.0 | github.com/zuujis-cc0/polyhaven-models-* |
| `trees.glb` | mit ez-tree 1.1.0 erzeugte Bäume | Bibliothek: Daniel Greenheck | MIT (`vendor/LIZENZ-ez-tree.txt`) | npm |

Eigene Arbeiten: Tanzbär, Katze und Kamel (`baer.bin`, `katze.bin`, `kamel.bin`, erzeugt mit den gleichnamigen Werkzeugen in `tools/`), das Pergament des Reisebuchs (`assets/tex/pergament.webp`, erzeugt mit `tools/pergament.py`) samt gemalten Anfangsbuchstaben, Gelände, Burg-, Brücken- und Ruinengeometrie, Helme, Rund- und Wappenschild, Umhänge, Kutten, Schürzen, Hauben und Kragen, Sattel, Gruft, Zielscheiben, Kräuter und Pilze, Brot und Käse, Fernberge, Gegenstandssymbole, Oberfläche, Texte und Code.

## Texturen (`assets/tex/`)

| Dateien | Werk | Urheber | Lizenz |
|---|---|---|---|
| `t_*` | Leafy Grass, Forest Leaves 03, Grass Path 3, Mossy Rock, Cobblestone Floor 04, Farm Soil, Ganges River Pebbles, Rocky Terrain 02 | Poly Haven | CC0 1.0 |
| `castle`, `blocks`, `ruin`, `slate`, `shingle`, `flag`, `beam`, `plank`, `stone` | Castle Wall Slates, Medieval Blocks 05, Mossy Stone Wall, Grey Roof Tiles 02, Roof Slates 02, Monastery Stone Floor, Medieval Wood, Weathered Planks, Stone Wall 04 | Poly Haven | CC0 1.0 |
| `b_pine`, `b_birch` | Pine Bark, Palm Tree Bark | Poly Haven | CC0 1.0 |
| `b_oak` | Eichenrinde, aus dem Paket ez-tree 1.1.0 übernommen; das Paket nennt keine gesonderte Herkunft der Textur | Daniel Greenheck | MIT |
| `l_*` | Laubtexturen aus ez-tree | Daniel Greenheck | MIT |
| `laub_buche`, `laub_tanne`, `rinde_buche` | Eigene Zeichnungen, erzeugt mit `tools/laub.mjs`; Buchen und Tannen entstehen im Spiel (`js/baeume.js`) | dieses Projekt | wie das Projekt |
| `voraus.bin` | Vorausberechnetes Gelände, Bewuchsdichte und Höhlenformen, erzeugt mit `tools/voraus.mjs` | dieses Projekt | wie das Projekt |
| `wolken.bin` | Eigenes Rauschen für die Wolken, erzeugt mit `tools/wolken.mjs` | dieses Projekt | wie das Projekt |
| `v_*`, `p_*`, `c_*` | Texturen der oben genannten Pakete, umgefärbt; Normalkarten der Figuren daraus abgeleitet | Quaternius | CC0 1.0 |
| `w_*`, `s_*`, `pl_*`, `g_waren*` | Texturen der oben genannten Scans | Poly Haven | CC0 1.0 |

Alle Texturen wurden verkleinert (höchstens 1024 px), teils farblich angepasst und als WebP gespeichert. `assets/tex/gpu.bin` enthält dieselben Texturen im Format KTX2 (Basis Universal, ETC1S), erzeugt mit `tools/ktx.mjs`; `assets/tex/boden.bin` enthält die Bodentexturen im Format KTX2 (UASTC), erzeugt mit `tools/ktx-boden.mjs`, `tools/ktxpack.mjs` und dem npm-Paket ktx2-encoder (MIT).

## Ton (`assets/audio/`)

Glocke, Horn, Herzschlag, Wolfsgeheul, Pauke, Grollen, Raunen, Wiehern, Streicherklang und Siegesfanfare sind keine Dateien. Sie werden beim Start in `js/klang.js` berechnet und sind eigener Code dieses Projekts.

| Dateien | Werk | Urheber | Lizenz | Quelle |
|---|---|---|---|---|
| `m_explore` | Medieval: Exploration | RandomMind | CC0 | opengameart.org/content/medieval-exploration |
| `m_battle` | Medieval: Battle | RandomMind | CC0 | opengameart.org/content/medieval-battle |
| `m_inn` | Medieval: The Old Tower Inn | RandomMind | CC0 | opengameart.org/content/medieval-the-old-tower-inn |
| `m_bard` | Medieval: The Bard's Tale | RandomMind | CC0 | opengameart.org/content/medieval-the-bards-tale |
| `m_harvest` | Medieval: Harvest Season | RandomMind | CC0 | opengameart.org/content/medieval-harvest-season |
| `m_titel`, `m_still`, `m_trauer`, `m_dunkel`, `m_aufbruch`, `m_wunder` | eigene Stücke | für dieses Spiel komponiert und berechnet (`tools/musik.py`), keine fremden Aufnahmen | CC0 | – |
| `swing*` | 20 Sword Sound Effects | StarNinjas | CC0 | opengameart.org/content/20-sword-sound-effects-attacks-and-clashes |
| `clash*`, `thud*` | Medieval sound effects – Weapon impacts | MedicineStorm | CC0 | opengameart.org/content/medieval-sound-effects-weapon-impacts |
| `grunt*`, `die*` | Grunts of male death and pain | thebardofblasphemy | CC0 | opengameart.org/content/grunts-male-death-and-pain |
| `grass*`, `stone*` | Fantozzi's Footsteps | qubodup | CC0 | opengameart.org/content/fantozzis-footsteps-grasssand-stone |
| `wood*` | Different steps on wood, stone, leaves, gravel and mud | TinyWorlds | CC0 | opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud |
| `item`, `gem`, `lock`, `stones`, `growl*`, `whine` | 80 CC0 RPG SFX | rubberduck | CC0 | opengameart.org/content/80-cc0-rpg-sfx |
| `coins`, `book`, `page`, `door*`, `cloth`, `belt`, `latch`, `click`, `draw`, `chop` | 50 RPG Sound Effects | Kenney | CC0 | opengameart.org/content/50-rpg-sound-effects |
| `chest` | Open Chest SFX | Oiboo | CC0 | opengameart.org/content/open-chest-sfx |
| `anvil` | Hammer on Anvil | themightyglider | CC0 | opengameart.org/content/hammer-on-anvil |
| `birds` | Ambient Bird Sounds | isaiah658 | CC0 | opengameart.org/content/ambient-bird-sounds |
| `crickets` | Crickets Ambient Noise | Wolfgang_ | CC0 | opengameart.org/content/crickets-ambient-noise-loopable |
| `fire` | Fireplace Sound Loop | PagDev | CC0 | opengameart.org/content/fireplace-sound-loop |
| `river` | Waterflow Sound | TyberiusGames | CC0 | opengameart.org/content/waterflow-sound |
| `rain` | AMB Rain Loop 1 | Kresiek The Furry | CC0 | opengameart.org/content/amb-rain-loop-1 |
| `thunder` | Rain + Long Thunder | WuxiaScrub | CC0 | opengameart.org/content/rain-long-thunder |
| `wind` | Wind | IgnasD | CC0 | opengameart.org/content/wind |
| `crowd` | Crowd Shouting/Speaking Ambience | StarNinjas | CC0 | opengameart.org/content/crowd-shoutingspeaking-ambience |

## Schriften und Bibliotheken

| Bestandteil | Lizenz | Lizenztext |
|---|---|---|
| EB Garamond | SIL OFL 1.1 | `assets/fonts/OFL-EB-Garamond.txt` |
| Grenze Gotisch | SIL OFL 1.1 | `assets/fonts/OFL-Grenze-Gotisch.txt` |
| three.js r188 | MIT | `vendor/three/LICENSE.txt` |
| Basis Universal Transcoder (Binomial LLC), geändert: läuft ohne `new Function` | Apache 2.0 | `vendor/basis/LICENSE-Apache-2.0.txt` |

## Prüfung an der Originalquelle (24.12.2026)

An der Originalquelle geprüft: ez-tree, three.js r188, Basis Universal, EB Garamond, Grenze Gotisch. Bei Poly Haven wurde die Lizenzseite im öffentlichen Quelltext der Website gelesen („Our assets are all licensed as CC0“), nicht auf polyhaven.com selbst.

**Nicht an der Originalquelle geprüft**, weil die Seiten aus der Entwicklungsumgebung nicht erreichbar waren:

- quaternius.com: alle neun Pakete. Belegt sind sie durch die Lizenzdateien der oben genannten Spiegel. Für Universal Base Characters, Modular Character Outfits, Modular Weapons Pack und Animated Animals gibt es nur einen einzigen Spiegel als Beleg.
- opengameart.org: alle Musikstücke und Geräusche. Titel, Urheber und CC0 stimmen mit den Verzeichnissen der Spiegel github.com/zuujis-cc0/opengameart-* überein.
- kenney.nl.

In keiner lesbaren Quelle wich die Lizenz von den Angaben in dieser Datei ab.

## Im Spiel erzeugte Klänge

Choral, Federvieh, Ferkel und weitere Geräusche entstehen beim Spielen durch eigene Klangsynthese (Web Audio). Dafür wurden keine fremden Aufnahmen verwendet.
