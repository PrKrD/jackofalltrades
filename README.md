# Jack of All Trades Calculator

Plan a Summoner’s Rift build and track Jack of All Trades stacks and rune rewards. Open `index.html` in a browser or host the files on GitHub Pages. The app runs offline.

## Patch data

The patch selector defaults to live 26.24. Choose 27.1 PBE to preview the new season. Four gold-generation items found in the PBE files have unconfirmed shop availability and are available through the optional checkbox.

`items.js` holds the live catalog, the PBE additions and replacements, and the IDs disabled on the PBE. Keep stable item IDs when updating a patch. The support quest has a single purchase cost and a shared stat profile for its five final upgrades. The quest stage picker updates the existing selection.

The catalog tracks innate stats and documented rune exceptions. Sterak’s Gage contributes attack damage, and Yun Tal Wildarrows is modeled with its stackable critical strike chance. Temporary combat buffs and consumable effects are outside the build calculation. The planner enforces the item groups in the catalog and shows listed purchase costs before discounts.

`ItemData.txt` and `tools/extract_items.py` are the original snapshot and extractor. Update `items.js` directly for this version of the planner.

### Sources

- [CommunityDragon live client item data](https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/items.json) and [26.24 Summoner’s Rift catalog](https://kpm.gg/lol/wiki/items?mode=sr)
- [Riot’s 26.24 patch notes](https://www.leagueoflegends.com/en-au/news/game-updates/league-of-legends-patch-26-24-notes/)
- [Riot’s 2027 season preview](https://www.leagueoflegends.com/en-sg/news/dev/tldw-season-1-2027-dev-update---lol-website-article-lollol27-s1225r001/), [PBE Wiki notes](https://wiki.leagueoflegends.com/en-us/VPBE), [PBE client item data](https://raw.communitydragon.org/pbe/plugins/rcp-be-lol-game-data/global/default/v1/items.json), and [December 14 PBE item comparison](https://www.nerfplz.com/lol-item-changes/patch-27-1/)
- [Jack of All Trades rune behavior](https://wiki.leagueoflegends.com/en-us/Jack_of_All_Trades) and [World Atlas’s support quest](https://wiki.leagueoflegends.com/en-us/World_Atlas)

## GitHub Pages deployment

1. Create a GitHub repo named `jackofalltrades`.
2. Push these files.
3. Go to Settings → Pages.
4. Choose “Deploy from branch”.
5. Choose `main` and `/root`.
6. Visit `https://USERNAME.github.io/jackofalltrades/`.
