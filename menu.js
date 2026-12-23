window.addEventListener('load', function() {
    function buatMenu() {
        var m = window.map || window.olMap;
        var list = document.getElementById('layer-list');
        if (!m || !list) return;

        // Cukup tunggu APKSB & Jalan SK146 ADA (tidak perlu ready)
        var adaAPKSB = false;
        var adaSK146 = false;
        m.getLayers().forEach(function(layer) {
            var t = layer.get('title') || "";
            if (t === 'APKSB') adaAPKSB = true;
            if (t === 'Jalan SK146') adaSK146 = true;
        });
        if (!adaAPKSB || !adaSK146) return;

        var layers = [];
        m.getLayers().forEach(function(layer) {
            var isEsri = (layer instanceof ol.layer.Tile && layer.get('title') === 'Satelit (Esri)');
            if (layer instanceof ol.layer.Vector || isEsri) {
                var nama = layer.get('title') || layer.get('name') || "";
                var temp = document.createElement("div");
                temp.innerHTML = nama;
                var teks = temp.textContent || temp.innerText || "";
                var lowerTeks = teks.toLowerCase();

                if (lowerTeks.includes('layer peta') || lowerTeks.includes('basemap') || lowerTeks.includes('tanpa nama') || teks.trim() === "") return;

                var geomType = 'Other';
                if (isEsri) {
                    geomType = 'Basemap';
                } else {
                    var src = layer.getSource();
                    if (src) {
                        var feats = src.getFeatures();
                        if (feats.length > 0) {
                            var g = feats[0].getGeometry();
                            if (g) {
                                var type = g.getType();
                                if (type === 'Point' || type === 'MultiPoint') geomType = 'Point';
                                else if (type === 'LineString' || type === 'MultiLineString') geomType = 'Line';
                                else if (type === 'Polygon' || type === 'MultiPolygon') geomType = 'Polygon';
                            }
                        }
                    }
                }

                layers.push({ layer: layer, title: teks, geomType: geomType });
            }
        });

        // Urutkan
        var order = { 'Point': 1, 'Line': 2, 'Polygon': 3, 'Basemap': 4, 'Other': 5 };
        layers.sort(function(a, b) {
            if (order[a.geomType] !== order[b.geomType]) return order[a.geomType] - order[b.geomType];
            return a.title.localeCompare(b.title);
        });

        // Buat ulang menu
        list.innerHTML = '';
        layers.forEach(function(item) {
            var layer = item.layer;
            var teks = item.title;

            var label = document.createElement('label');
            label.style.display = 'flex';
            label.style.alignItems = 'flex-start';
            label.style.cursor = 'pointer';
            label.style.padding = '6px 0';

            var cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = layer.getVisible();
            cb.style.marginRight = '8px';
            cb.style.marginTop = '3px';
            cb.onchange = function() { layer.setVisible(this.checked); };
            label.appendChild(cb);

            var teksRapi = teks;
            if ((teks.match(/Jalan/g) || []).length > 1) {
                teksRapi = teks.replace(/(Jalan)/g, '<br>$1').trim();
                if (teksRapi.startsWith('<br>')) teksRapi = teksRapi.substring(4);
            }

            var spanTeks = document.createElement('span');
            spanTeks.innerHTML = teksRapi;
            label.appendChild(spanTeks);

            list.appendChild(label);
        });
    }

    // Panggil berulang sampai layer siap
    setInterval(buatMenu, 1000);
});