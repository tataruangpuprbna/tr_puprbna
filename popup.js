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
                
                // 1. Prioritas Utama: APKSB (kolom Nama)
                if (props['Nama']) {
                    content = props['Nama'];
                } 
                // 2. PKKPR (kolom NAMA, Nama, atau Nm)
                else if (props['NAMA'] || props['Nama'] || props['Nm']) {
                    content = props['NAMA'] || props['Nama'] || props['Nm'];
                }
                // 3. Gampong (kolom GAMPONG)
                else if (props['GAMPONG']) {
                    content = props['GAMPONG'];
                }
                // 4. Jalan (kolom NAMA)
                else if (props['NAMA']) {
                    content = props['NAMA'];
                }

                if (content !== "") {
                    // Tampilkan teksnya saja (tanpa judul kolom)
                    contentEl.innerHTML = "<div style='text-align:center; font-weight:bold;'>" + content + "</div>";
                    popupEl.style.display = 'block';
                    
                    // Trik agar posisi popup menempel tepat di kursor mouse
                    // qgis2web secara bawaan menaruh popup di titik klik (evt.coordinate)
                    // Kita cukup memastikan tidak ada offset CSS yang aneh
                    var pixel = m.getPixelFromCoordinate(evt.coordinate);
                    popupEl.style.left = pixel[0] + 'px';
                    popupEl.style.top = pixel[1] + 'px';
                } else {
                    popupEl.style.display = 'none';
                }
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});