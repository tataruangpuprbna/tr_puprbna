window.addEventListener('load', function() {
    var cekPeta = setInterval(function() {
        var m = window.map || window.olMap;
        if (!m) return;
        
        clearInterval(cekPeta);

        m.on('singleclick', function(evt) {
            var feature = m.forEachFeatureAtPixel(evt.pixel, function(feature) {
                return feature;
            });
            
            var popupEl = document.getElementById('popup');
            var contentEl = document.getElementById('popup-content');

            if (feature) {
                var content = "Tidak ada data nama";
                var props = feature.getProperties();
                
                // 1. Cari nama layer
                var layer = feature.getLayer ? feature.getLayer() : null;
                var layerName = layer ? layer.get('title') : "";

                // 2. Jika ini Gampong
                if (props['GAMPONG'] || props['Gampong']) {
                    content = props['GAMPONG'] || props['Gampong'];
                } 
                // 3. Jika ini PKKPR atau APKSB (Cari kolom apa saja yang mengandung kata Nama)
                else {
                    for (var key in props) {
                        var lowerKey = key.toLowerCase();
                        // Cari kolom yang ada kata "nama" atau "nm" atau "name"
                        if (lowerKey.includes('nama') || lowerKey === 'nm' || lowerKey.includes('name')) {
                            if(props[key] && String(props[key]).trim() !== "") {
                                content = props[key];
                                break;
                            }
                        }
                    }
                }

                // 4. Tampilkan teks
                contentEl.innerHTML = "<div style='text-align:center; font-weight:bold; padding:5px;'>" + content + "</div>";
                
                // 5. Gunakan fitur posisi bawaan qgis2web (jangan diubah manual)
                popupEl.style.display = 'block';
                
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});