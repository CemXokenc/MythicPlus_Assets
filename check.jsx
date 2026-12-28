#target photoshop
var doc = app.activeDocument;
var origUnits = app.preferences.rulerUnits;
app.preferences.rulerUnits = Units.PIXELS;

var report = "=== EXACT LAYER BOUNDS (1280x720) ===\n";

function dumpLayers(container) {
    for (var i = 0; i < container.layers.length; i++) {
        var l = container.layers[i];
        if (l.typename === "LayerSet") {
            dumpLayers(l);
        } else if (l.visible) {
            var b = l.bounds;
            var x = Math.round(b[0].value);
            var y = Math.round(b[1].value);
            var w = Math.round(b[2].value - b[0].value);
            var h = Math.round(b[3].value - b[1].value);
            report += l.name + ": x=" + x + ", y=" + y + ", w=" + w + ", h=" + h + "\n";
        }
    }
}

dumpLayers(doc);
app.preferences.rulerUnits = origUnits;
alert(report);