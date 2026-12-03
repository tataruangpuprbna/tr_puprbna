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
                
                // Looping SEMUA data yang ada di dalam layer
                for (var key in props) {
                    // Abaikan data geometri (garis/titik) dan data sistem
                    if (key !== 'geometry' && key !== 'id' && !key.includes('style')) {
                        var nilai = props[key];
                        // Jika nilainya ada isinya (bukan kosong/null)
                        if (nilai !== null && nilai !== undefined && String(nilai).trim() !== "") {
                            // Tampilkan Nama Kolom : Isi Data
                            content += "<b>" + key + "</b>: " + nilai + "<br>";
                        }
                    }
                }

                if (content !== "") {
                    contentEl.innerHTML = content;
                    popupEl.style.display = 'block';
                } else {
                    contentEl.innerHTML = "Data kosong";
                    popupEl.style.display = 'block';
                }
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});