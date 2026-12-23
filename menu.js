window.addEventListener('load', function() {
    function buatMenu() {
        var m = window.map || window.olMap;
        var list = document.getElementById('layer-list');
        if (!m || !list) return;

        // 1. Cek apakah APKSB dan Jalan SK146 sudah ada DAN sudah ready
        var apksbReady = false;
        var sk146Ready = false;

        m.getLayers().forEach(function(layer) {
            var t = layer.get('title') || "";
            if (t === 'APKSB') {
                var src = layer.getSource();
                if (src && src.getState() === 'ready') apksbReady = true;
            }
            if (t === 'Jalan SK146') {
                var src = layer.getSource();
                if (src && src.getState() === 'ready') sk146Ready = true;
            }
        });

        // Jika belum ready, jangan buat menu dulu
        if (!apksbReady || !sk146Ready) return;

        // 2. Simpan status checkbox lama
        var statusLama = {};
        list.querySelectorAll('label').forEach(function(label) {
            var cb = label.querySelector('input');
            if (cb) statusLama[label.textContent.trim()] = cb.checked;
        });

        // 3. Kumpulkan layer
        var layers = [];
        m.getLayers().forEach(function(layer) {
            var isEsri = (layer instanceof ol.layer.Tile && layer.get('title') === 'Satelit (Esri)');
            if (layer instanceof ol.layer.Vector || isEsri) {
                var nama = layer.get('title') || layer.get('name') || "";
                var temp = document.createElement("div");
                temp.innerHTML = nama;
                var teks = temp.textContent || temp.innerText || "";
                var lowerTeks = teks.toLowerCase();

                if (lowerTeks.includes('layer peta') || lowerTeks.includes('basemap') || lowerTeks.includes('tanpa nama') || teks.trim() === "") {
                    return;
                }

                var geomType = 'Other';
                if (isEsri) {
                    geomType = 'Basemap';
                } else {
                    var source = layer.getSource();
                    if (source) {
                        var features = source.getFeatures();
                        if (features.length > 0) {
                            var geom = features[0].getGeometry();
                            if (geom) {
                                var type = geom.getType();
                                if (type === 'Point' || type === 'MultiPoint') geomType = 'Point';
                                else if (type === 'LineString' || type === 'MultiLineString') geomType = 'Line';
                                else if (type === 'Polygon' || type === 'MultiPolygon') geomType = 'Polygon';
                            }
                        }
                    }
                }

                layers.push({ layer: layer, title: teks, geomType: geomType });
                // Paksa urutkan ulang setiap kali menu dibuat
    layers.sort(function(a, b) {
    var order = { 'Point': 1, 'Line': 2, 'Polygon': 3, 'Basemap': 4, 'Other': 5 };
    if (order[a.geomType] !== order[b.geomType]) return order[a.geomType] - order[b.geomType];
    return a.title.localeCompare(b.title);
            }
        });

        // 4. Urutkan
        var order = { 'Point': 1, 'Line': 2, 'Polygon': 3, 'Basemap': 4, 'Other': 5 };
        layers.sort(function(a, b) {
            if (order[a.geomType] !== order[b.geomType]) {
                return order[a.geomType] - order[b.geomType];
            }
            return a.title.localeCompare(b.title);
        });

        // 5. Tampilkan
        list.innerHTML = '';

        layers.forEach(function(item) {
            var layer = item.layer;
            var teks = item.title;

            var label = document.createElement('label');
            label.style.display = 'flex';
            label.style.alignItems = 'flex-start';
            label.style.cursor = 'pointer';
            label.style.padding = '6px 0';
            label.style.marginBottom = '2px';

            var cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = (statusLama[teks] !== undefined) ? statusLama[teks] : layer.getVisible();
            cb.style.marginRight = '8px';
            cb.style.marginTop = '3px';
            cb.onchange = function() { layer.setVisible(this.checked); };
            label.appendChild(cb);

            var teksRapi = teks;
            if ((teks.match(/Jalan/g) || []).length > 1) {
                teksRapi = teks.replace(/(Jalan)/g, '<br>$1').trim();
                if (teksRapi.startsWith('<br>')) { teksRapi = teksRapi.substring(4); }
            }

            var spanTeks = document.createElement('span');
            spanTeks.innerHTML = teksRapi;
            label.appendChild(spanTeks);

            list.appendChild(label);
        });

        if (list.innerHTML === '') {
            list.innerHTML = '<em style="color: red;">Layer tidak ditemukan</em>';
        }
    }

    // Cek terus sampai APKSB & Jalan SK146 ready
    setInterval(buatMenu, 1000);
});