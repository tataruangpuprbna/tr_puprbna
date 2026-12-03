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
                var content = "";
                var props = feature.getProperties();
                
                // 1. Cari nama layer (untuk tahu ini Gampong, PKKPR, atau APKSB)
                var layer = feature.getLayer ? feature.getLayer() : null;
                var layerName = layer ? layer.get('title') : "";

                // 2. LOGIKA DETEKTIF (Mencari kolom yang paling relevan)
                if (props['GAMPONG'] || props['Gampong']) {
                    content = props['GAMPONG'] || props['Gampong'];
                } 
                else if (props['Nm'] || props['NM'] || props['nm'] || props['Nama'] || props['NAMA']) {
                    content = props['Nm'] || props['NM'] || props['nm'] || props['Nama'] || props['NAMA'];
                }
                // Jika tidak ada kolom yang cocok, kita ambil kolom teks pertama yang ada isinya
                else {
                    for (var key in props) {
                        if (key !== 'geometry' && typeof props[key] === 'string' && props[key].trim() !== "") {
                            content = props[key];
                            break; // Berhenti di kolom teks pertama
                        }
                    }
                }

                if (content !== "") {
                    contentEl.innerHTML = "<div style='text-align:center; font-weight:bold; padding:2px;'>" + content + "</div>";
                    popupEl.style.display = 'block';
                    
                    // Kunci posisi tepat di atas titik klik
                    var pixel = m.getPixelFromCoordinate(evt.coordinate);
                    popupEl.style.left = (pixel[0] - 50) + 'px'; // Geser kiri 50px agar di tengah
                    popupEl.style.top = (pixel[1] - 50) + 'px'; // Geser atas 50px
                } else {
                    popupEl.style.display = 'none';
                }
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});