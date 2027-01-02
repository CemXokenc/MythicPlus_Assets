#target photoshop
app.bringToFront();

/*
 * WoW Mythic+ Thumbnail Builder v15.1 (Unified Naming & Optimized Export - CS5 / CS6)
 *
 * Output format:
 *   /output/<class_spec[_style]>_<dungeon_abbr>_<key>.jpg
 *   Example: dk_frost_2h_AA_22.jpg
 */

// === CONFIGURATION ===
var ASSETS_PATH = "D:/!__hdd/!!_youtube thumbmails/MythicPlus_Assets"; // <--- Change this path
var JPG_QUALITY = 10;                                  // 0 to 12
var CLOSE_MASTER_DOCS = true;                          // Close each spec doc after export to save RAM
var SHOW_DONE_ALERT = false;                           // Set true if you want a final popup when finished

// Map full dungeon background filenames (lowercase, no extension) to abbreviations.
// If your background file is already named e.g. "AA.jpg", it will be used as-is.
var DUNGEON_ABBR = {
    "algeth'ar academy": "AA",
    "algethar academy": "AA",
    "cinderbrew meadery": "CB",
    "darkflame cleft": "DFC",
    "priory of the sacred flame": "PSF",
    "the rookery": "ROOK",
    "the stonevault": "SV",
    "city of threads": "COT",
    "ara-kara, city of echoes": "AK",
    "arakara": "AK",
    "the dawnbreaker": "DB",
    "mists of tirna scithe": "MOTS",
    "the necrotic wake": "NW",
    "siege of boralus": "SOB",
    "grim batol": "GB",
    "operation: floodgate": "FG",
    "floodgate": "FG",
    "theater of pain": "TOP",
    "the motherlode": "ML",
    "mechagon workshop": "WS",
    "operation: mechagon": "WS"
};

var LAYOUT_CONFIG = {
    // Character on the RIGHT, graphics on the LEFT
    RIGHT: {
        key: { x: 100, y: 66,  h: 246, skew: -6 },
        pov: { x: 113, y: 433, h: 234, skew: -6 }
    },
    // Character on the LEFT, graphics on the RIGHT
    LEFT: {
        key: { x: 750, y: 66,  h: 246, skew: -6 },
        pov: { x: 750, y: 442, h: 218, skew: -6 }
    }
};

// All exact calibrated coordinates preserved.
var SPEC_PRESETS = {
    "Arms Warrior": {
        outName: "warrior_arms",
        charFile: "warrior_arms.png",
        labelFile: "arms.png",
        layout: "RIGHT",
        charExactX: 25,  charExactY: 0,  charScaleH: 760,
        specPos: { x: 50,  y: 220, h: 350, skew: -6 }
    },
    "Blood DK": {
        outName: "dk_blood",
        charFile: "dk_blood.png",
        labelFile: "blood.png",
        layout: "RIGHT",
        charExactX: 740, charExactY: 59, charScaleH: 674,
        specPos: { x: 80,   y: 220, h: 320, skew: -6 }
    },
    "Frost DK (2H)": {
        outName: "dk_frost_2h",
        charFile: "dk_frost_2h.png",
        labelFile: "frost.png",
        layout: "RIGHT",
        charExactX: 41,  charExactY: 43, charScaleH: 688,
        specPos: { x: 67,  y: 220, h: 320, skew: -6 }
    },
    "Frost DK (DW)": {
        outName: "dk_frost_dw",
        charFile: "dk_frost_dw.png",
        labelFile: "frost.png",
        layout: "RIGHT",
        charExactX: 28,  charExactY: 44, charScaleH: 687,
        specPos: { x: 67,  y: 220, h: 320, skew: -6 }
    },
    "Unholy DK (Base)": {
        outName: "dk_unholy_base",
        charFile: "dk_unholy_base.png",
        labelFile: "unholy.png",
        layout: "LEFT",
        charExactX: 19,  charExactY: 53, charScaleH: 675,
        specPos: { x: 678, y: 202, h: 359, skew: -6 }
    },
    "Unholy DK (Toxic)": {
        outName: "dk_unholy_toxic",
        charFile: "dk_unholy_toxic.png",
        labelFile: "unholy.png",
        layout: "LEFT",
        charExactX: 12,  charExactY: 32, charScaleH: 699,
        specPos: { x: 678, y: 202, h: 359, skew: -6 }
    },
    "Arcane Mage": {
        outName: "mage_arcane",
        charFile: "mage_arcane.png",
        labelFile: "arcane.png",
        layout: "RIGHT",
        charExactX: 128, charExactY: 37, charScaleH: 687,
        specPos: { x: 43,  y: 220, h: 320, skew: -6 }
    },
    "Frost Mage": {
        outName: "mage_frost",
        charFile: "mage_frost.png",
        labelFile: "frost.png",
        layout: "LEFT",
        charExactX: -30, charExactY: -10, charScaleH: 699,
        specPos: { x: 678, y: 230, h: 320, skew: -6 }
    },
    "Augmentation Evoker": {
        outName: "evoker_aug",
        charFile: "evoker_aug.png",
        labelFile: "aug.png",
        layout: "RIGHT",
        charExactX: 660, charExactY: 30, charScaleH: 687,
        specPos: { x: 130, y: 220, h: 320, skew: -6 }
    },
    "Balance Druid": {
        outName: "druid_balance",
        charFile: "druid_balance.png",
        labelFile: "balance.png",
        layout: "RIGHT",
        charExactX: 70,  charExactY: 40, charScaleH: 685,
        specPos: { x: 65,  y: 210, h: 330, skew: -6 }
    },
    "Feral Druid": {
        outName: "druid_feral",
        charFile: "druid_feral.png",
        labelFile: "feral.png",
        layout: "RIGHT",
        charExactX: 173, charExactY: 70, charScaleH: 600,
        specPos: { x: 90,  y: 257, h: 310, skew: -6 }
    },
    "Guardian Druid": {
        outName: "druid_guardian",
        charFile: "druid_guardian.png",
        labelFile: "guard.png",
        layout: "LEFT",
        charExactX: 12,  charExactY: 12, charScaleH: 699,
        specPos: { x: 678, y: 207, h: 359, skew: -6 }
    },
    "Demonology Warlock": {
        outName: "warlock_demo",
        charFile: "warlock_demo.png",
        labelFile: "demo.png",
        layout: "RIGHT",
        charExactX: 690, charExactY: 20, charScaleH: 685,
        specPos: { x: 57,  y: 210, h: 330, skew: -6 }
    },
    "Destruction Warlock": {
        outName: "warlock_destro",
        charFile: "warlock_destro.png",
        labelFile: "destro.png",
        layout: "RIGHT",
        charExactX: 620, charExactY: 20, charScaleH: 685,
        specPos: { x: 63,  y: 210, h: 340, skew: -6 }
    },
    "Devourer DH": {
        outName: "dh_devourer",
        charFile: "dh_devourer.png",
        labelFile: "devourer.png",
        layout: "RIGHT",
        charExactX: 85,  charExactY: 70, charScaleH: 655,
        specPos: { x: 61,  y: 220, h: 330, skew: -6 }
    },
    "Havoc DH": {
        outName: "dh_havoc",
        charFile: "dh_havoc.png",
        labelFile: "havoc.png",
        layout: "RIGHT",
        charExactX: 415, charExactY: 45, charScaleH: 655,
        specPos: { x: 100, y: 270, h: 280, skew: -6 }
    },
    "Discipline Priest": {
        outName: "priest_disc",
        charFile: "priest_disc.png",
        labelFile: "disc.png",
        layout: "RIGHT",
        charExactX: 102, charExactY: 20, charScaleH: 685,
        specPos: { x: 120, y: 235, h: 290, skew: -6 }
    },
    "Holy Priest": {
        outName: "priest_holy",
        charFile: "priest_holy.png",
        labelFile: "holy_priest.png",
        layout: "RIGHT",
        charExactX: 120, charExactY: 40, charScaleH: 685,
        specPos: { x: 90,  y: 230, h: 310, skew: -6 }
    },
    "Shadow Priest": {
        outName: "priest_shadow",
        charFile: "priest_shadow.png",
        labelFile: "shadow.png",
        layout: "RIGHT",
        charExactX: 440, charExactY: 25, charScaleH: 685,
        specPos: { x: 60,  y: 235, h: 310, skew: -6 }
    },
    "Enhancement Shaman": {
        outName: "shaman_enh",
        charFile: "shaman_enh.png",
        labelFile: "enh.png",
        layout: "RIGHT",
        charExactX: 155, charExactY: 25, charScaleH: 685,
        specPos: { x: 56,  y: 235, h: 310, skew: -6 }
    },
    "Mistweaver Monk": {
        outName: "monk_mw",
        charFile: "monk_mw.png",
        labelFile: "mw.png",
        layout: "RIGHT",
        charExactX: 110, charExactY: 20, charScaleH: 685,
        specPos: { x: 150, y: 265, h: 250, skew: -6 }
    }
};

function main() {
    var assetsFolder = new Folder(ASSETS_PATH);
    if (!assetsFolder.exists) return;

    var bgFolder     = new Folder(assetsFolder + "/backgrounds");
    var charFolder   = new Folder(assetsFolder + "/characters");
    var labelsFolder = new Folder(assetsFolder + "/labels");
    var keysFolder   = new Folder(assetsFolder + "/keys");

    var bgFiles = bgFolder.exists ? bgFolder.getFiles(/\.(jpg|jpeg|png)$/i) : [];
    bgFiles.sort(function (a, b) {
        return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });

    var keyItems = collectKeyFiles(keysFolder);
    if (bgFiles.length === 0 || keyItems.length === 0) return;

    var povPngFile = findFirstExisting([
        new File(labelsFolder + "/pov.png"),
        new File(labelsFolder + "/POV.png")
    ]);

    // Save all JPGs directly inside /output/
    var outputRoot = new Folder(assetsFolder + "/output");
    if (!outputRoot.exists) outputRoot.create();

    var jpgOpts = new JPEGSaveOptions();
    jpgOpts.embedColorProfile = true;
    jpgOpts.formatOptions = FormatOptions.STANDARDBASELINE;
    jpgOpts.matte = MatteType.NONE;
    jpgOpts.quality = JPG_QUALITY;

    var origUnits = app.preferences.rulerUnits;
    var origDialogs = app.displayDialogs;
    app.preferences.rulerUnits = Units.PIXELS;
    app.displayDialogs = DialogModes.NO;

    var totalExported = 0;

    try {
        for (var specKey in SPEC_PRESETS) {
            if (!SPEC_PRESETS.hasOwnProperty(specKey)) continue;

            var spec = SPEC_PRESETS[specKey];
            var charFile = new File(charFolder + "/" + spec.charFile);
            if (!charFile.exists) continue;

            var cfg = LAYOUT_CONFIG[spec.layout];
            var specPngFile = new File(labelsFolder + "/" + spec.labelFile);
            var doc = app.documents.add(
                UnitValue(1280, "px"),
                UnitValue(720, "px"),
                72,
                "MythicPlus_" + spec.outName,
                NewDocumentMode.RGB,
                DocumentFill.TRANSPARENT
            );

            // 1. Import all backgrounds
            var bgGroup = doc.layerSets.add();
            bgGroup.name = "Backgrounds_All";
            var bgLayers = [];

            for (var b = 0; b < bgFiles.length; b++) {
                var bf = bgFiles[b];
                if (!(bf instanceof File)) continue;
                var rawName = bf.name.replace(/\.[^\.]+$/, "");
                var abbr = getDungeonAbbr(rawName);
                var bgLayer = placeImageAsLayer(doc, bf, abbr, true, false);
                bgLayer.move(bgGroup, ElementPlacement.INSIDE);
                bgLayer.visible = false;
                bgLayers.push({ layer: bgLayer, abbr: abbr });
            }

            // 2. Place Character (exact coordinates)
            var charLayer = placeImageAsLayer(doc, charFile, "Character_" + spec.outName, false, true);
            scaleToHeight(charLayer, spec.charScaleH);
            moveToTopLeft(charLayer, spec.charExactX, spec.charExactY);

            var blockGroup = doc.layerSets.add();
            blockGroup.name = (spec.layout === "LEFT") ? "Layout_RIGHT_Graphics" : "Layout_LEFT_Graphics";

            // 3. Import all key numbers
            var keysGroup = blockGroup.layerSets.add();
            keysGroup.name = "Keys_All";
            var keyLayers = [];

            for (var j = 0; j < keyItems.length; j++) {
                var item = keyItems[j];
                var keyLayer = placeImageAsLayer(doc, item.file, "Key_" + item.digits, false, true);
                keyLayer.move(keysGroup, ElementPlacement.INSIDE);
                scaleToHeight(keyLayer, cfg.key.h);
                if (cfg.key.skew !== 0) skewLayer(doc, keyLayer, cfg.key.skew);
                moveToTopLeft(keyLayer, cfg.key.x, cfg.key.y);
                keyLayer.visible = false;
                keyLayers.push({ layer: keyLayer, digits: item.digits });
            }

            // 4. Place Spec Label
            if (specPngFile.exists) {
                var sp = spec.specPos;
                var specLayer = placeImageAsLayer(doc, specPngFile, "Label_" + spec.outName, false, true);
                specLayer.move(blockGroup, ElementPlacement.INSIDE);
                scaleToHeight(specLayer, sp.h);
                if (sp.skew !== 0) skewLayer(doc, specLayer, sp.skew);
                moveToTopLeft(specLayer, sp.x, sp.y);
            }

            // 5. Place POV Label
            if (povPngFile && povPngFile.exists) {
                var povLayer = placeImageAsLayer(doc, povPngFile, "Label_POV", false, true);
                povLayer.move(blockGroup, ElementPlacement.INSIDE);
                scaleToHeight(povLayer, cfg.pov.h);
                if (cfg.pov.skew !== 0) skewLayer(doc, povLayer, cfg.pov.skew);
                moveToTopLeft(povLayer, cfg.pov.x, cfg.pov.y);
            }

            // 6. Export every (Background x Key) to /output/<outName>/<dungeon_abbr>/<key>.jpg
            var specFolder = new Folder(outputRoot + "/" + spec.outName);
            if (!specFolder.exists) specFolder.create();

            for (var bi = 0; bi < bgLayers.length; bi++) {
                bgLayers[bi].layer.visible = true;

                // Create subfolder for the dungeon abbreviation
                var dungeonFolder = new Folder(specFolder + "/" + bgLayers[bi].abbr);
                if (!dungeonFolder.exists) dungeonFolder.create();

                for (var ki = 0; ki < keyLayers.length; ki++) {
                    keyLayers[ki].layer.visible = true;

                    // Save as <key>.jpg inside /output/<outName>/<dungeon_abbr>/
                    var fileName = keyLayers[ki].digits + ".jpg";
                    var outFile = new File(dungeonFolder + "/" + fileName);
                    doc.saveAs(outFile, jpgOpts, true, Extension.LOWERCASE);
                    totalExported++;

                    keyLayers[ki].layer.visible = false;
                }

                bgLayers[bi].layer.visible = false;
            }

            if (CLOSE_MASTER_DOCS) {
                doc.close(SaveOptions.DONOTSAVECHANGES);
            } else {
                if (bgLayers.length > 0) bgLayers[0].layer.visible = true;
                if (keyLayers.length > 0) keyLayers[0].layer.visible = true;
            }
        }
    } finally {
        app.preferences.rulerUnits = origUnits;
        app.displayDialogs = origDialogs;
    }

    if (SHOW_DONE_ALERT) {
        alert("Done! Total exported JPGs: " + totalExported);
    }
}

// Returns abbreviation from DUNGEON_ABBR map, or builds one automatically from filename
function getDungeonAbbr(rawName) {
    var clean = rawName.replace(/%20/g, " ").replace(/_/g, " ").replace(/^\s+|\s+$/g, "");
    var lower = clean.toLowerCase();

    if (DUNGEON_ABBR.hasOwnProperty(lower)) {
        return DUNGEON_ABBR[lower];
    }

    // If filename is already a short abbreviation (up to 4 chars, no spaces), keep it uppercase
    if (clean.length <= 4 && clean.indexOf(" ") === -1) {
        return clean.toUpperCase();
    }

    // Fallback: take first letter of each word (e.g. "Darkflame Cleft" -> "DC")
    var words = clean.split(/\s+/);
    var abbr = "";
    for (var i = 0; i < words.length; i++) {
        if (words[i].length > 0) {
            abbr += words[i].charAt(0).toUpperCase();
        }
    }
    return abbr || rawName.replace(/[^a-zA-Z0-9]/g, "");
}

function collectKeyFiles(keysFolder) {
    var result = [];
    if (!keysFolder.exists) return result;

    var files = keysFolder.getFiles(/\.(png|jpg|jpeg)$/i);
    for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!(f instanceof File)) continue;
        var baseName = f.name.replace(/\.[^\.]+$/, "");
        var digits = baseName.replace(/[^0-9]/g, "");
        if (digits.length > 0) {
            result.push({ file: f, digits: digits, num: parseInt(digits, 10) });
        }
    }

    result.sort(function (a, b) {
        return a.num - b.num;
    });
    return result;
}

function findFirstExisting(files) {
    for (var i = 0; i < files.length; i++) {
        if (files[i].exists) return files[i];
    }
    return null;
}

function placeImageAsLayer(targetDoc, file, layerName, fitCanvas, doTrim) {
    var srcDoc = app.open(file);
    if (doTrim) {
        try { srcDoc.trim(TrimType.TRANSPARENT, true, true, true, true); } catch (e) {}
    }
    var srcLayer = srcDoc.activeLayer;
    var copiedLayer = srcLayer.duplicate(targetDoc, ElementPlacement.PLACEATBEGINNING);
    srcDoc.close(SaveOptions.DONOTSAVECHANGES);

    targetDoc.activeLayer = copiedLayer;
    copiedLayer.name = layerName;

    if (fitCanvas) {
        var b = copiedLayer.bounds;
        var w = b[2].value - b[0].value;
        var h = b[3].value - b[1].value;
        if (w > 0 && h > 0) {
            var scale = Math.max((targetDoc.width.value / w) * 100, (targetDoc.height.value / h) * 100);
            copiedLayer.resize(scale, scale, AnchorPosition.MIDDLECENTER);
            var nb = copiedLayer.bounds;
            copiedLayer.translate(-nb[0].value, -nb[1].value);
        }
    }
    return copiedLayer;
}

function scaleToHeight(layer, targetH) {
    var b = layer.bounds;
    var h = b[3].value - b[1].value;
    if (h > 0) layer.resize((targetH / h) * 100, (targetH / h) * 100, AnchorPosition.MIDDLECENTER);
}

function moveToTopLeft(layer, targetX, targetY) {
    var b = layer.bounds;
    layer.translate(targetX - b[0].value, targetY - b[1].value);
}

function skewLayer(doc, layer, degHorizontal) {
    doc.activeLayer = layer;
    try {
        var idTrnf = charIDToTypeID("Trnf");
        var desc = new ActionDescriptor();
        var ref = new ActionReference();
        ref.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
        desc.putReference(charIDToTypeID("null"), ref);
        desc.putEnumerated(charIDToTypeID("FTcs"), charIDToTypeID("QCSt"), charIDToTypeID("Qcsa"));
        var descSkew = new ActionDescriptor();
        descSkew.putUnitDouble(charIDToTypeID("Hrzn"), charIDToTypeID("#Ang"), degHorizontal);
        descSkew.putUnitDouble(charIDToTypeID("Vrtc"), charIDToTypeID("#Ang"), 0);
        desc.putObject(charIDToTypeID("Skew"), charIDToTypeID("Pnt "), descSkew);
        executeAction(idTrnf, desc, DialogModes.NO);
    } catch (e) {}
}

main();