window.addEventListener('load', function() {
    var cekPeta = setInterval(function() {
        var m = window.map || window.olMap;
        if (!m) return;
        
        clearInterval(cekPeta);

        // Event klik pada peta
        m.on('singleclick', function(evt) {
            var feature = m.forEachFeatureAtPixel(evt.pixel, function(feature, layer) {
                return feature;
            });
            
            var popupEl = document.getElementById('popup');
            var contentEl = document.getElementById('popup-content');

            if (feature) {
                var content = "";
                var props = feature.getProperties();
                
                // Jika ini data APKSB (biasanya punya properti Nama atau Nm)
                if (props['Nama'] || props['Nm'] || props['NAMA']) {
                    var namaTitik = props['Nama'] || props['Nm'] || props['NAMA'];
                    content += "<b style='font-size:14px;'>" + namaTitik + "</b>";
                } 
                // Jika ini data Gampong
                else if (props['GAMPONG']) {
                    content += "<b style='font-size:14px;'>" + props['GAMPONG'] + "</b>";
                }
                // Jika layer lain yang tidak spesifik
                else {
                    content = "Data tidak tersedia";
                }

                if (content !== "") {
                    contentEl.innerHTML = content;
                    popupEl.style.display = 'block';
                    
                    // Set posisi popup di tengah atas fitur
                    var coordinate = evt.coordinate;
                    popupEl.style.left = (evt.pixel[0] + 10) + 'px';
                    popupEl.style.top = (evt.pixel[1] - 10) + 'px';
                }
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});
