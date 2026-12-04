# Character style proposals v001 (4 Dec 2026)

The producer noted that the faces have "spots" that look silly. They come from three hard-edged blobs: the far-cheek shade, the blush, and the dead's hollow cheek.
Below are four styles, each with the same five portraits: the widow (calm and afraid), the dead husband, the priest, and a young man. All four are drawn in code by `make_styles.py`.

| Style | Look | Faces |
|---|---|---|
| **A, Clean** | The current puppets, tidied up | Flat skin with no shade blobs, a very soft small blush, and dark soft eye sockets on the dead |
| **B, Bold flat** | Big round heads, thick outlines, big white eyes | No shading at all. The most readable on a phone and in thumbnails |
| **C, Storybook** | Soft and painted, with thin brown lines | Shading is one soft gradient from the light side, never a spot. Small eyes with lids |
| **D, Nordic folk** | Woodcut and folk-art shapes, indigo/rust/ochre/cream, a rosemaling-dotted shawl | Almond eyes, a single nose line, and round red folk-art cheeks (deliberate, a style mark) |

Files: `character_styles_overview.png` (all four) and `style_<X>_*.png` (one row each).

## Decision (producer, 4 Dec 2026): **B + D**
- **From B:** the flat faces with a thick outline, big white eyes with plain pupils, and no shading, blush or nose blobs.
- **From D:** the Nordic-folk colours (indigo dress, rust, ochre and indigo coats, ochre caps) and the rosemaling-dotted shawl, with the scarf's front edge drawn as a band over the forehead.
- **Kept as before:** the widow's cloak stays **light blue** (source F4), and the dead keep a straight mouth.
- **Implemented in** `../../09_DELIVERABLES/tools/mm_lib.py` (heads). First used in film v005 and thumbnails v002.
