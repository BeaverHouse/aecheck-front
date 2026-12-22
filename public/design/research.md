# AE Check design principles

AE Check is a fan site for Another Eden. It keeps the game's portraits and
in-game icons as they are, and builds everything around them from one small set
of parts with the soft depth of the game's menus.

## Source and consumer

`systems/aecheck/tokens.json` owns every color, size and shadow.
`platforms/web/styles/components.css` owns every part, and
`platforms/web/styles/globals.css` maps the tokens to Tailwind. `node
systems/aecheck/scripts/sync.mjs` distributes them to `web-aecheck`.
`docs/preview.html` draws the check page from the same two files.

## One part, one look

A part has one definition and one look wherever it stands. A page never
restyles a part and never draws its own version of one.

| Part | Class | Used for |
| --- | --- | --- |
| Key | `ae-key` | A command or a choice among a few: a button, a tab, a filter choice, a selector, a page number |
| Chosen key | `ae-key[data-lit]` | The tab in view, the language in use, each value a filter keeps |
| Warning key | `ae-key[data-danger]` | A key that throws something away, such as CLEAR FILTER |
| Selector | `ae-key ae-select`, `ae-value` | A key that opens a list: its name and value at the start, its arrow at the end, as wide as the list's widest row |
| Key row | `ae-keys` | Keys of which any number are chosen, such as a filter's values |
| Choice | `ae-choice` | Keys of which exactly one is chosen, joined into one body, each as wide as the widest: the view, character or buddy, the language. Longer than its room, it scrolls sideways with the chosen key in view |
| Flat mark | `ae-flat` | An icon with no body: the X that closes a notice or a window, a link that leaves the site |
| Field | `ae-field` | Where a person types; as a `textarea`, lines kept as they are, such as saved data |
| Pop-over | `ae-pop` | What a key opens over the page, as wide as the key: its list of choices, the boxes it ticks; `data-note` is a note opened from a small mark |
| Tick, dot, switch | `ae-check`, `ae-radio`, `ae-switch` | One thing wanted or not; one of several; on or off |
| Setting | `ae-setting`, `ae-option`, `ae-rule` | A setting's name over its ruled rows, each with what it is at one end and its control at the other; the row chosen out of several lights up. `data-drop` tints where a book drops, a dungeon in green with its icon or elsewhere in amber, and blue and gray under the color-blind setting |
| Group | `ae-group`, `ae-label`, `ae-pair` | A name over what it names; two short groups in one row |
| Part heading | `ae-label ae-part` | A named part of a list, with the diamond rule; an `ae-dim` note ends the rule, such as what pressing a portrait does |
| Tag | `ae-tag` | A short word about a character, such as a personality |
| Dialog | `ae-dialog` | A window over the page, such as a character's details |
| Drawer | `ae-dialog[data-side]` | The menu of a narrow window, standing at the left edge, its pages with their icons at the top and the language at the bottom |
| Page | `ae-page`, `ae-shell`, `ae-main`, `ae-heading` | The header, what the page holds and the footer, which stands at the window's bottom on a short page; a page's name where the header does not give it |
| Header | `ae-band`, `ae-brand`, `ae-nav` | The site's name, the menu, and what applies to every page |
| Notice | `ae-notice` | A line of news under the header |
| Footer | `ae-foot` | The site's few links out, under a line |
| Filter page | `ae-rail`, `ae-bar`, `ae-find`, `ae-actions`, `ae-options` | A list with its filter and its controls. The row of controls holds the same parts on every tab, so none moves: what the page shows, then a search of one width, then what acts on the whole page at the end; a row of its own under them for options. What filters the list, the tab's own filters first, stays in the filter |
| Portrait grid | `ae-tiles` | Ten portraits a row |
| Entry list | `ae-entries`, `ae-entry` | A list whose every portrait is set on its own: the portrait, then a group naming it over the choice that sets it |
| Report | `ae-report`, `ae-stats`, `ae-stat`, `ae-title`, `ae-sign` | A sheet that names and dates itself, sums itself up in a few numbers, lists its sections and signs itself; `data-export` is the copy saved as an image. The row of controls over it stands at its two edges and stays under the header while it scrolls |
| Reading sheet | `ae-report[data-read]`, `ae-sub` | Words to read at a line's length: the home page, the release notes; a line under a title |
| Home page | `ae-home`, `ae-cards`, `ae-card`, `ae-sites`, `ae-site` | Its one sheet at the middle of the page, over the picture the site keeps faint behind it; the four ways on, each a panel with an icon over a name; the other sites as round pictures |
| Matrix | `ae-matrix`, `ae-report[data-wide]` | A table that crosses two kinds: as wide as the window, its columns widening with it, its two axes in view while its cells scroll |
| Videos | `ae-videos`, `ae-video`, `ae-shot` | Each video a panel that is one link: its picture, its name on two lines, its day and its party three to a row |
| Buddies | `ae-buddies`, `ae-buddy`, `ae-face` | Each buddy a panel: the buddy, the small face of the character it belongs to or where it is found, and the link out |
| Pager | `ae-pager` | The pages of a list |

A key has three layers: a face, its own side wall `keyEdge` below the face, and
a shadow on the ground. A key held down or chosen lights up and its face goes
`keyPress` down over its wall; the face keeps its top edge and its outline, so
it lines up with a raised key joined to it. Keys come in one height,
`controlHeight`. Two modifiers change a key's width and nothing else:
`ae-key-square` for a single mark and `ae-key-wide` for a key that fills its
row. The theme is one key that switches between light and dark.

A panel is a surface lifted off the page: the filter, a way on from the home
page, a video, a buddy. All four share one surface.

## Where the look comes from

| Seen | Taken as |
| --- | --- |
| The game's menus, where a selector is a button's body with an arrow | One key for every command and choice |
| The site as it stood before the redesign | The layout of the home page, the video hall, the buddy list and the settings |
| The game's raised pearl buttons | The key's lit face, side wall and shadow |
| The game's dusk violet | Every neutral color carries violet; none is plain gray |
| The dark tab that names a window at its top edge | `ae-brand` |
| The diamond on the game's rules | `ae-part` and the current page in `ae-nav` |
| The game's Records and Character Details windows: a pale sheet, lilac at its top, under a ruled strip with the title's tab at its middle | `ae-report` and its head |
| The heading between two rules that end in a diamond ("Element", "Recommended User") | `ae-title` |
| The ruled rows of the status sheet (HP, MP, ATK) | `ae-stats`: numbers between hairlines, in no box |
| The cats the game is named for | `ae-cat`, one of the game's cats in its own colors |
| Tiny Clover and SEELIE.me | Filled shapes instead of outlined boxes |

## Rules

- The device's own sans-serif. No serif and no brush face.
- Not everything pressed is a key. A key is a command or a choice among a few.
  What is ticked is a box, what is switched is a switch, a setting is a ruled
  row, a way on is a panel, a link out is a flat mark or a picture, and a
  character is its portrait. Where the site already laid a page out well, the
  layout stays and only its look changes.
- A portrait and its in-game icons (ES, AS, NS, grasta, crown, weapon
  tempering) are the site's `Avatar` component and are not restyled here.
- A key whose meaning a familiar icon carries, such as the filter or the
  screenshot, holds the icon alone and keeps its name as a label for screen
  readers and a tooltip. Drawn icons are lucide's, the set the site already
  uses, at the size of an in-game icon.
- Pressing a portrait on the check page changes whether it is owned; holding
  it or a right click opens its details, where an ownership choice does the same. The first
  part heading in view says so. A ☆4 with no ☆5 has no ownership: it stands in
  a part of its own whose heading says so, and pressing it opens its details.
- A step is chosen, not counted up and down: manifest, grasta and astral
  awakening each show every step as one choice with the current one lit, and
  no ring or percentage repeats it. An entry has no box of its own.
- An analysis is a report, and the image it saves is that report at
  `reportWidth`, twelve portraits a row, from a window of any width. The image
  holds no control of the page: no button, no switch, no arrow that folds a
  section. A section with nothing in it is left out. A report sums itself up
  in numbers only when its sections split one whole without overlap, as the
  result's do; where one character falls in several sections, each section's
  count stands by its title and nowhere else.
- Light comes from above, everywhere. No glossy reflection, no double frame and
  no texture.
- Nothing decorative takes room from the content.
- No artwork is taken from the publisher beyond what the site already serves.
  Its site policy forbids copying or transmitting the site's content without
  permission, and its fan kit forbids redistribution.
- The color-blind setting, as the site's green once turned blue, turns every
  violet of the site blue at the same lightness, so no part keeps the old hue
  beside the new one. Red stays red. `colorBlind` in the tokens holds those
  colors.
- A portrait's ring keeps its meaning: `tierOp`, `tierSuperOp` and `recent`.
  No other part of the interface uses those colors.

## Research

- [RPGFan's screenshot gallery](https://www.rpgfan.com/gallery/another-eden-the-cat-beyond-time-and-space-screenshots/)
  shows the menus: Select Character, Character Details, Change Element and the
  Difficulty dialog.
- [Building a Magical 3D Button](https://www.joshwcomeau.com/animation/3d-button/)
  is the three-layer build the key follows.
- [QooApp's guide to the game's interface](https://news.qoo-app.com/en/post/8576/qoo-guide-another-eden-interface-and-system-breakdown-part-ii)
  shows the Records window the report's sheet and head follow.
- [Eyevo's collection share image](https://eyevotcg.com/blog/share-pokemon-cards-and-collection)
  carries the collection's name and the date it was made, as the report's
  header does.
- [W3C on use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
  is why a chosen key differs from the others in position as well as hue.
