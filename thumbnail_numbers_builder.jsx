#target photoshop
app.bringToFront();

/*
 * Batch Thumbnail Number Generator v8 (Photoshop ExtendScript)
 * Builds badges from modular glyph PNGs in /numbers/:
 *   hash.png (or #.png), 0.png .. 9.png
 * Layout:
 *   - Box starts at (0, 0)
 *   - Box height = 20% of canvas height
 *   - Inner padding = 10% of box height on all sides
 */

// === CONFIG ===
var BOX_HEIGHT_RATIO = 0.20;          // 20% of canvas height
var BOX_PADDING_RATIO = 0.10;         // 10% of box height on all sides
var GLYPH_GAP_RATIO = -0.10;          // Negative value pulls glyphs closer together
var HASH_SCALE_BOOST = 1.06;          // Slight optical boost for '#' glyph
var DIGIT_GAP_MULTIPLIER = 0.70;      // Tighter spacing between digits than after '#'
var TRIM_TRANSPARENT = true;          // Trim transparent edges of each glyph PNG

var REQUIRE_HASH_GLYPH = true;        // false = allow numbers without '#' if hash.png is missing
var FULL_RANGE_START = 1;             // Used when TEST_MODE = false
var FULL_RANGE_END = 100;             // Used when TEST_MODE = false

var USE_PLATE = false;                // false = transparent background behind badge
var PLATE_COLOR = { r: 0, g: 0, b: 0 };
var PLATE_OPACITY = 50;               // 0..100 (only if USE_PLATE = true)

var JPG_QUALITY = 10;                 // 0..12
var TEST_MODE = true;                 // true = first 3 backgrounds & TEST_NUMBERS
var TEST_NUMBERS = [1, 27, 60, 100];
var DRY_RUN = false;                  // true = only check files & print summary, no export
var WRITE_ERROR_LOG = true;           // Write failed items to output/error_log.txt

function main() {
    var rootFolder = getScriptFolder();
    var gamesFolder = new Folder(rootFolder + "/games");
    var numbersFolder = new Folder(rootFolder + "/numbers");
    var outputFolder = new Folder(rootFolder + "/output");

    if (!gamesFolder.exists) {
        alert("Games folder not found next to script:\n" + gamesFolder.fsName);
        return;
    }
    if (!numbersFolder.exists) {
        alert("Numbers folder not found next to script:\n" + numbersFolder.fsName);
        return;
    }

    var bgFiles = gamesFolder.getFiles(/\.(jpg|jpeg|png)$/i);
    bgFiles.sort(function (a, b) {
        var an = a.name.toLowerCase();
        var bn = b.name.toLowerCase();
        return an < bn ? -1 : (an > bn ? 1 : 0);
    });

    if (bgFiles.length === 0) {
        alert("No images (jpg/jpeg/png) found in games folder.");
        return;
    }

    var glyphMap = collectGlyphFiles(numbersFolder);
    if (REQUIRE_HASH_GLYPH && !glyphMap["hash"]) {
        alert("Missing hash glyph in numbers folder (expected hash.png or #.png).");
        return;
    }

    var candidateNumbers = [];
    if (TEST_MODE) {
        candidateNumbers = TEST_NUMBERS.slice(0);
    } else {
        for (var n = FULL_RANGE_START; n <= FULL_RANGE_END; n++) {
            candidateNumbers.push(n);
        }
    }

    var validNumbers = [];
    var missingGlyphNumbers = 0;
    for (var i = 0; i < candidateNumbers.length; i++) {
        var cand = candidateNumbers[i];
        var checkTokens = buildNumberTokens(cand, glyphMap);
        if (checkTokens && hasAllTokens(checkTokens, glyphMap)) {
            validNumbers.push(cand);
        } else {
            missingGlyphNumbers++;
        }
    }

    if (validNumbers.length === 0) {
        alert("No valid numbers can be built from glyphs in numbers folder (check hash.png and 0.png..9.png).");
        return;
    }

    var bgLimit = TEST_MODE ? Math.min(3, bgFiles.length) : bgFiles.length;
    var plannedTotal = bgLimit * validNumbers.length;

    if (DRY_RUN) {
        alert(
            "DRY RUN OK\n" +
            "Backgrounds to process: " + bgLimit + " / " + bgFiles.length + "\n" +
            "Numbers to process: " + validNumbers.length + " (skipped missing glyphs: " + missingGlyphNumbers + ")\n" +
            "Expected output files: " + plannedTotal
        );
        return;
    }

    if (!outputFolder.exists) outputFolder.create();

    var origUnits = app.preferences.rulerUnits;
    var origDialogs = app.displayDialogs;
    app.preferences.rulerUnits = Units.PIXELS;
    app.displayDialogs = DialogModes.NO;

    var jpgOpts = new JPEGSaveOptions();
    jpgOpts.embedColorProfile = true;
    jpgOpts.formatOptions = FormatOptions.STANDARDBASELINE;
    jpgOpts.matte = MatteType.NONE;
    jpgOpts.quality = JPG_QUALITY;

    var exported = 0;
    var skipped = 0;

    try {
        for (var bIdx = 0; bIdx < bgLimit; bIdx++) {
            var bgFile = bgFiles[bIdx];
            if (!(bgFile instanceof File)) continue;

            var bgBase = bgFile.name.replace(/\.[^\.]+$/, "");
            var bgOutFolder = new Folder(outputFolder + "/" + sanitizeName(bgBase));
            if (!bgOutFolder.exists) bgOutFolder.create();

            var doc = app.open(bgFile);
            app.activeDocument = doc;
            ensureRGB(doc);

            var docW = doc.width.value;
            var docH = doc.height.value;

            var boxH = Math.max(20, Math.round(docH * BOX_HEIGHT_RATIO));
            var pad = Math.max(2, Math.round(boxH * BOX_PADDING_RATIO));
            var innerH = Math.max(8, boxH - pad * 2);
            var baseGap = Math.round(innerH * GLYPH_GAP_RATIO);

            for (var k = 0; k < validNumbers.length; k++) {
                var num = validNumbers[k];
                var tokens = buildNumberTokens(num, glyphMap);
                if (!tokens) {
                    skipped++;
                    continue;
                }

                var placedLayers = [];
                var plateLayer = null;

                try {
                    app.activeDocument = doc;

                    var cursorX = pad;
                    var totalW = 0;

                    for (var t = 0; t < tokens.length; t++) {
                        var token = tokens[t];
                        var gFile = glyphMap[token];

                        app.activeDocument = doc;
                        var gLayer = placeGlyphLayer(doc, gFile, "Glyph_" + token, TRIM_TRANSPARENT);
                        app.activeDocument = doc;

                        var targetH = (token === "hash") ? innerH * HASH_SCALE_BOOST : innerH;
                        scaleToHeight(gLayer, targetH);

                        var gb = gLayer.bounds;
                        var gw = Math.max(1, gb[2].value - gb[0].value);
                        var gh = Math.max(1, gb[3].value - gb[1].value);

                        var targetY = pad + (innerH - gh) / 2;
                        moveLayerTopLeft(gLayer, cursorX, targetY);

                        placedLayers.push(gLayer);

                        var stepGap = 0;
                        if (t < tokens.length - 1) {
                            var nextToken = tokens[t + 1];
                            stepGap = (token === "hash" || nextToken === "hash")
                                ? baseGap
                                : Math.round(baseGap * DIGIT_GAP_MULTIPLIER - innerH * 0.04);
                        }

                        cursorX += gw + stepGap;
                        totalW = cursorX - pad;
                    }

                    if (USE_PLATE) {
                        var plateW = Math.min(docW, Math.max(boxH, Math.round(totalW + pad * 2)));
                        plateLayer = createPlateLayer(doc, 0, 0, plateW, boxH, PLATE_COLOR, PLATE_OPACITY);
                        for (var p = 0; p < placedLayers.length; p++) {
                            plateLayer.move(placedLayers[p], ElementPlacement.PLACEBEFORE);
                        }
                    }

                    app.activeDocument = doc;
                    var outFile = new File(bgOutFolder + "/" + sanitizeName(bgBase) + "_hash_" + num + ".jpg");
                    doc.saveAs(outFile, jpgOpts, true, Extension.LOWERCASE);
                    exported++;
                } catch (e) {
                    skipped++;
                    if (WRITE_ERROR_LOG) {
                        appendErrorLog(outputFolder, "BG=" + bgBase + " | NUM=" + num + " | ERR=" + e);
                    }
                } finally {
                    app.activeDocument = doc;
                    for (var rIdx = 0; rIdx < placedLayers.length; rIdx++) {
                        try { placedLayers[rIdx].remove(); } catch (e2) {}
                    }
                    if (plateLayer) {
                        try { plateLayer.remove(); } catch (e3) {}
                    }
                }
            }

            app.activeDocument = doc;
            doc.close(SaveOptions.DONOTSAVECHANGES);
        }
    } finally {
        app.preferences.rulerUnits = origUnits;
        app.displayDialogs = origDialogs;
    }

    alert("Done! Exported: " + exported + ", skipped: " + skipped);
}

function buildNumberTokens(num, glyphMap) {
    var str = String(num);
    var tokens = [];
    if (glyphMap["hash"]) {
        tokens.push("hash");
    } else if (REQUIRE_HASH_GLYPH) {
        return null;
    }
    for (var i = 0; i < str.length; i++) {
        tokens.push(str.charAt(i));
    }
    return tokens;
}

function hasAllTokens(tokens, glyphMap) {
    for (var i = 0; i < tokens.length; i++) {
        if (!glyphMap.hasOwnProperty(tokens[i])) return false;
    }
    return true;
}

function collectGlyphFiles(folder) {
    var map = {};
    var files = folder.getFiles(/\.(png|jpg|jpeg)$/i);

    for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!(f instanceof File)) continue;

        var base = f.name.replace(/\.[^\.]+$/, "").toLowerCase();
        var key = null;

        if (base === "hash" || base === "#") {
            key = "hash";
        } else if (/^[0-9]$/.test(base)) {
            key = base;
        }

        if (key && (!map[key] || /\.png$/i.test(f.name))) {
            map[key] = f;
        }
    }
    return map;
}

function placeGlyphLayer(targetDoc, file, layerName, doTrim) {
    var srcDoc = app.open(file);
    try {
        app.activeDocument = srcDoc;
        if (srcDoc.mode !== DocumentMode.RGB) {
            srcDoc.changeMode(ChangeMode.RGB);
        }
        if (srcDoc.layers.length === 1 && srcDoc.layers[0].isBackgroundLayer) {
            srcDoc.layers[0].name = "Layer0";
        }
        if (doTrim) {
            try { srcDoc.trim(TrimType.TRANSPARENT, true, true, true, true); } catch (e) {}
        }
        var copied = srcDoc.activeLayer.duplicate(targetDoc, ElementPlacement.PLACEATBEGINNING);

        app.activeDocument = targetDoc;
        targetDoc.activeLayer = copied;
        copied.name = layerName;
        return copied;
    } finally {
        srcDoc.close(SaveOptions.DONOTSAVECHANGES);
        app.activeDocument = targetDoc;
    }
}

function scaleToHeight(layer, targetH) {
    var b = layer.bounds;
    var h = b[3].value - b[1].value;
    if (h > 0) {
        var pct = (targetH / h) * 100;
        layer.resize(pct, pct, AnchorPosition.MIDDLECENTER);
    }
}

function moveLayerTopLeft(layer, targetX, targetY) {
    var b = layer.bounds;
    layer.translate(targetX - b[0].value, targetY - b[1].value);
}

function createPlateLayer(doc, x, y, w, h, rgbObj, opacityPct) {
    app.activeDocument = doc;
    var layer = doc.artLayers.add();
    layer.name = "Badge_Plate";

    var region = [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h]
    ];
    doc.selection.select(region);

    var col = new SolidColor();
    col.rgb.red = rgbObj.r;
    col.rgb.green = rgbObj.g;
    col.rgb.blue = rgbObj.b;

    doc.selection.fill(col, ColorBlendMode.NORMAL, 100, false);
    doc.selection.deselect();

    layer.opacity = opacityPct;
    return layer;
}

function appendErrorLog(outputFolder, line) {
    try {
        var logFile = new File(outputFolder + "/error_log.txt");
        logFile.open("a");
        logFile.writeln(line);
        logFile.close();
    } catch (e) {}
}

function getScriptFolder() {
    try {
        var f = new File($.fileName);
        if (f.exists) return f.parent;
    } catch (e) {}
    return Folder.current;
}

function sanitizeName(str) {
    return str.replace(/[\\\/:*?"<>|]+/g, "_");
}

function ensureRGB(doc) {
    if (doc.mode !== DocumentMode.RGB) {
        doc.changeMode(ChangeMode.RGB);
    }
}

main();
