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
                
                // 1. Logika untuk Gampong (Hanya tampilkan kolom GAMPONG)
                if (props['GAMPONG']) {
                    content = props['GAMPONG'];
                } 
                // 2. Logika untuk PKKPR (Cari kolom yang mengandung nama pemilik)
                else if (props['Nama'] || props['NAMA'] || props['nama']) {
                    content = props['Nama'] || props['NAMA'] || props['nama'];
                }
                // 3. Logika untuk APKSB (Cari kolom nama titik)
                else if (props['Nm'] || props['NM'] || props['nm']) {
                    content = props['Nm'] || props['NM'] || props['nm'];
                }
                // 4. Fallback jika layer lain yang tidak dikenal
                else {
                    content = "Data tidak tersedia";
                }

                if (content !== "Data tidak tersedia" && content !== "") {
                    contentEl.innerHTML = "<div style='text-align:center; font-size:12px; font-weight:bold;'>" + content + "</div>";
                    popupEl.style.display = 'block';
                    
                    // Kunci posisi tepat di atas titik yang diklik
                    var coordinate = evt.coordinate;
                    var pixel = m.getPixelFromCoordinate(coordinate);
                    popupEl.style.left = pixel[0] + 'px';
                    popupEl.style.top = (pixel[1] - 40) + 'px'; // Geser ke atas 40px
                } else {
                    popupEl.style.display = 'none';
                }
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});