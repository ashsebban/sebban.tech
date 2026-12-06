# Building a chess variation on Sebban.tech

Start on the latest master of ashsebban/sebban.tech. The gallery at /games/chess/index.html is the canonical launch point. Read the current game registry in public/games/chess/chess.mjs to find every playable variant and its stable mode link. The gallery embeds each game in a same-origin iframe and preserves it while players browse other modes.

## Choose the closest working template

| Game family | Start here | What to reuse |
|---|---|---|
| Cathedral, Paladin, Royal Court, Warrior King, Squire’s Chess | public/games/sideways-chess | Shared normal-chess position model, variant rules, AI, opening explorer and interactive lessons |
| Duel of Khans, Kings & Castles, Khan at the Walls | public/games/mongols-chess | Variant HTML shell, faction settings, siege engine, compound moves, check detection, practice positions and AI worker |
| Shadow of the Shogun | public/games/shogun | Hidden information, faction objectives, illumination and local pass-and-play handoff |

## Build the game

1. Write a short rule sheet. Specify both armies, starting side, move and capture rules, special states, turn order, victory and draw conditions. Pick one position that demonstrates each exceptional rule. Implement these in the family’s rules module and use the same legal moves for highlights, check detection and the AI.
2. Follow the nearest existing match page. Use the shared match.css and match.mjs action bar, an eight-by-eight responsive board, coordinates, turn status and accessible square names. Keep rules, practice, difficulty, Undo and end-of-game controls where players already find them. Make the direct URL playable and its embedded view fit the gallery.
3. Add one registry entry with a stable mode ID, category, title, short description, portrait cover image and relative URL. Keep existing IDs working when renaming. Check browser Back, standalone entry and direct links.
4. Bind the native piece selector and render from its current value. Use one storage key per game. The gallery mirrors the active iframe’s selector; standalone pages expose their own. Changing style only redraws the board. A move, pending action, hidden role, undo stack or computer turn belongs to game state.

## Artwork contract

| Selector | Visual meaning |
|---|---|
| Classic | Conventional two-color chess symbols. Preserve wall, shot and power cues through overlays where applicable. |
| Detailed Illustrated | Detailed historical characters and architecture. Preserve recognizable faction equipment and strong light/dark contrast. |
| Simple Illustrated | Bold outlined icons with simple color areas. Duel of Khans is the reference for readability on a phone. |

The shared module public/games/chess/styles.mjs exports bindPieceStyle(select, gameKey, initial, redraw, legacyIllustrated) and pieceArt(style, army, piece, state). Use a select with id piece-style-toggle inside the standalone heading and give it an accessible name. The factory populates its options, loads the preference and saves changes. For a page that switches variants internally call load(newGameKey) before redrawing. Pass two-character piece codes such as wn and bk. Optional state flags wall, archer and ready come from legal game state. For a new army, add its role mapping and both colors for every side it can field. Test special forms as well as initial pieces. Use the same resolver in the board, lessons and opening explorer. Keep informational badges recognizable in every style.

The five classical variants and Shadow of the Shogun currently reserve Simple Illustrated for future artwork. Their latest Staunton and Japanese sets are Detailed Illustrated. Enable the reserved option when a complete simple set is ready.

Shadow of the Shogun’s Detailed Illustrated army is one twelve-piece lacquer-and-gold collection. White depicts the Shogun, his castle household and bodyguards. Black depicts the assassin clan, including its fan-masked spymistress. Match both armies’ contour weight, cel shading, portrait scale and oval bases when revising any piece. All eight pawns of a side share their artwork to preserve the spy’s secret identity.

Both Khan games share the Mongol army mapping. Use frontier-mongol for all detailed Mongol roles, including walls and archers. Use figure-set for simple Mongol roles. Match their difference in outline, shading and detail when adding factions. Check each opening rank at 320px and 390px viewport widths.

Existing art lives under mongols-chess/figure-set, medieval, frontier-mongol, chinese and miniatures, shogun/art, sideways-chess/pieces, and chess/sets. Keep transparent edges, consistent baselines and ample space for corner badges. Inspect a full opening rank on both board colors at phone size. Give mounted archers a visible bow, ordinary knights a distinct mounted silhouette, and fortified pawns a wall wide enough to read.

## Verify and publish

Run the chess section locally from the repository root with python3 -m http.server 8000 --directory public and open http://localhost:8000/games/chess/index.html. Run node --test tests/chess-styles.test.mjs for asset coverage and preference migration. Add rule fixtures for changes to legality or visibility. Check both orientations where supported, switching styles mid-move, independent preferences after reload, promotion, check, special states and mobile layout. Check that a hidden role stays hidden in all three styles. Run npm ci and npm run build for portfolio changes.

Publish against the latest master, preserving any concurrent edits. Bump the relevant module or stylesheet URL when its entry point changes. Verify the deployed gallery, exact game URL, modified modules and images at www.sebban.tech. A pushed commit alone does not verify a live deployment.
