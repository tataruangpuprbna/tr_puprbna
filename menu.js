window.addEventListener('load', function() {
    var cek = setInterval(function() {
        var m = window.map || window.olMap;
        var list = document.getElementById('layer-list');
        if (!m || !list) return;

        // Tunggu sampai semua layer yang disebut ada
        var titles = [];
        m.getLayers().forEach(function(layer) {
            var t = layer.get('title') || layer.get('name') || "";
            titles.push(t);
        });

        var wajib = ['Titik Teguran', 'APKSB', 'Jalan SK146', 'Satelit (Esri)'];
        var semuaAda = wajib.every(function(w) { return titles.some(function(t) { return t.includes(w); }); });
        if (!semuaAda) return;

        clearInterval(cek);

        // Daftar nama layer sesuai urutan yang diinginkan
        var urutan = [
            'Titik Teguran',
            'APKSB',
            'Jalan Arteri Primer',
            'Jalan Kolektor',
            'Jalan Lingkungan',
            'Jalan Lokal',
            'Jalan SK146',
            'Gampong',
            'PKKPR_2026',
            'PKKPR_2025',
            'PKKPR_2024',
            'PKKPR_2023',
            'PKKPR_',
            'PKKPR 2020_2022',
            'Satelit (Esri)'
        ];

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

                layers.push({ layer: layer, title: teks });
            }
        });

        // Urutkan sesuai array 'urutan'
        layers.sort(function(a, b) {
            var indexA = urutan.findIndex(function(u) { return a.title.includes(u); });
            var indexB = urutan.findIndex(function(u) { return b.title.includes(u); });
            if (indexA === -1) indexA = 999;
            if (indexB === -1) indexB = 999;
            return indexA - indexB;
        });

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
    }, 1000);
});