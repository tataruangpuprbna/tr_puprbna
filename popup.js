window.addEventListener('load', function() {
    var cekPeta = setInterval(function() {
        var m = window.map || window.olMap;
        if (!m) return;
        
        clearInterval(cekPeta);

        m.on('singleclick', function(evt) {
            var feature = m.forEachFeatureAtPixel(evt.pixel, function(feature) {
                return feature;
            });
            
            // Sembunyikan popup bawaan qgis2web agar tidak dobel
            var bawaan = document.getElementById('popup');
            if(bawaan) bawaan.style.display = 'none';

            // Hapus kotak popup buatan kita sebelumnya (jika ada)
            var kotakLama = document.getElementById('popup-kustom');
            if (kotakLama) kotakLama.remove();

            if (feature) {
                var content = "";
                var props = feature.getProperties();
                
                // Cari teks dari kolom manapun yang ada isinya
                if (props['GAMPONG']) content = props['GAMPONG'];
                else if (props['NAMA']) content = props['NAMA'];
                else if (props['Nama']) content = props['Nama'];
                else if (props['Nm']) content = props['Nm'];
                else {
                    // Trik Cadangan: Ambil kolom teks pertama yang ada isinya
                    for (var key in props) {
                        if (key !== 'geometry' && key !== 'id' && !key.includes('style')) {
                            if (props[key] && typeof props[key] === 'string' && props[key].trim() !== "") {
                                content = props[key];
                                break;
                            }
                        }
                    }
                }

                if (content !== "") {
                    // BUAT KOTAK POPUP SENDIRI
                    var div = document.createElement('div');
                    div.id = 'popup-kustom';
                    div.innerHTML = content;
                    div.style.position = 'absolute';
                    // Posisi disesuaikan agar pas di ujung kursor
                    div.style.left = evt.pixel[0] + 'px'; 
                    div.style.top = evt.pixel[1] + 'px';
                    div.style.background = 'white';
                    div.style.padding = '5px 10px';
                    div.style.borderRadius = '5px';
                    div.style.boxShadow = '0 0 5px rgba(0,0,0,0.5)';
                    div.style.fontWeight = 'bold';
                    div.style.fontSize = '12px';
                    div.style.zIndex = '9999';
                    div.style.pointerEvents = 'none'; // Agar tidak menghalangi klik
                    
                    // Masukkan ke dalam peta
                    var mapContainer = document.getElementById('map');
                    mapContainer.appendChild(div);
                }
            }
        });
    }, 1000);
});