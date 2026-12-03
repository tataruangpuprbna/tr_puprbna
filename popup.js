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
                
                // Looping semua atribut
                for (var key in props) {
                    // Abaikan geometri dan atribut bawaan OpenLayers
                    if (key !== 'geometry' && key !== 'id' && !key.includes('style')) {
                        // Tampilkan ke bawah (key: value)
                        content += "<b>" + key + "</b>: " + props[key] + "<br>";
                    }
                }

                if (content !== "") {
                    contentEl.innerHTML = content;
                    popupEl.style.display = 'block';
                    
                    // Posisi popup
                    popupEl.style.left = (evt.pixel[0] + 10) + 'px';
                    popupEl.style.top = (evt.pixel[1] - 10) + 'px';
                } else {
                    popupEl.style.display = 'none';
                }
            } else {
                popupEl.style.display = 'none';
            }
        });
    }, 1000);
});