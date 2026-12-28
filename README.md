# WoW Mythic+ Thumbnail Builder (Photoshop ExtendScript)

An automated script for **Adobe Photoshop (CS5 / CS6+)** that batch-generates **1280×720 (JPG)** YouTube thumbnails for World of Warcraft Mythic+ runs.

## Features

- **Zero-dialog batch export:** Automatically generates all combinations of `character × dungeon background × key level` in a single run.
- **Exact pixel coordinates (`SPEC_PRESETS`):** Fine-grained manual control over position and scale (`charExactX`, `charExactY`, `charScaleH`, `specPos`) for each spec.
- **Two layout modes (`LEFT` / `RIGHT`):**
  - `RIGHT` — character on the right, text stack (key, spec, POV) on the left.
  - `LEFT` — character on the left, text stack on the right.
- **Flat output & unified naming:** All generated files are saved directly to the `output/` folder (no spec subfolders) using the format:
  ```text
  <class_spec[_style]>_<dungeon_abbr>_<key>.jpg
  ```
  *Example:* `dk_frost_2h_AA_22.jpg`

---

## Folder Structure

Before running the script, ensure your `ASSETS_PATH` contains the following folders:

```text
MythicPlus_Assets/
├── backgrounds/   # Dungeon backgrounds (*.jpg, *.jpeg, *.png)
├── characters/    # Character renders with transparent background (*.png)
├── labels/        # Spec labels and pov.png (*.png)
├── keys/          # Key level graphics (8.png, 9.png, 10.png ... *.png / *.jpg)
└── output/        # Generated JPG thumbnails are saved here
```

### Character Naming Convention (`characters/`)
All character files follow the `class_spec[_style].png` pattern:
- `warrior_arms.png`
- `dk_blood.png`, `dk_frost_2h.png`, `dk_frost_dw.png`, `dk_unholy_base.png`, `dk_unholy_toxic.png`
- `mage_arcane.png`, `mage_frost.png`
- `evoker_aug.png`
- `druid_balance.png`, `druid_feral.png`, `druid_guardian.png`
- `warlock_demo.png`, `warlock_destro.png`
- `dh_devourer.png`, `dh_havoc.png`
- `priest_disc.png`, `priest_holy.png`, `priest_shadow.png`
- `shaman_enh.png`
- `monk_mw.png`

---

## Setup & Usage

1. Open `mythic_plus_builder.jsx` in any text editor.
2. Set `ASSETS_PATH` to your local assets folder (use forward slashes `/`):
   ```javascript
   var ASSETS_PATH = "D:/!__hdd/!!_youtube thumbmails/MythicPlus_Assets";
   ```
3. *(Optional)* Adjust export settings:
   - `JPG_QUALITY` — output JPEG quality (`0` to `12`, default `10`).
   - `CLOSE_MASTER_DOCS` — closes each temporary master document after export to save RAM (`true`).
   - `SHOW_DONE_ALERT` — displays a summary popup when finished (`false`).
4. In Photoshop, go to **`File` → `Scripts` → `Browse...`** and select `mythic_plus_builder.jsx`.
5. All exported thumbnails will appear in the `output/` folder.

---

## Dungeon Abbreviations

The script automatically converts filenames in `backgrounds/` into short abbreviations using the `DUNGEON_ABBR` map (e.g., `Algeth'ar Academy.jpg` → `AA`). If a background file is already named with a short abbreviation (up to 4 characters, no spaces), it is kept as-is in uppercase. If no match is found, the script generates a fallback abbreviation from the first letter of each word.