window.addEventListener('load', function() {
    // Kita gunakan setInterval agar terus mengecek, bukan setTimeout
    var cekLayer = setInterval(function() {
        var m = window.map || window.olMap;
        var list = document.getElementById('layer-list');
        
        // Jika peta belum siap, atau menu belum ada, tunggu.
        if (!m || !list) return;
        
        // Jika menu sudah terisi (bukan tulisan "Memuat layer..."), hentikan pengecekan.
        if (!list.innerHTML.includes('Memuat layer') && list.innerHTML !== '') {
            clearInterval(cekLayer);
            return;
        }

        // Jika masih kosong, buat menunya
        list.innerHTML = ''; 
        
        m.getLayers().forEach(function(layer) {
            var isEsri = (layer instanceof ol.layer.Tile && layer.get('title') === 'Satelit (Esri)');
            
            if (layer instanceof ol.layer.Vector || isEsri) {
                var nama = layer.get('title') || layer.get('name') || "";
                var temp = document.createElement("div");
                temp.innerHTML = nama;
                var teks = temp.textContent || temp.innerText || "";
                
                var lowerTeks = teks.toLowerCase();
                if (lowerTeks.includes('layer peta') || lowerTeks.includes('basemap') || lowerTeks.includes('tanpa nama') || lowerTeks.includes('jalanbna') || teks.trim() === "") {
                    return;
                }

                var label = document.createElement('label');
                label.style.display = 'flex';
                label.style.alignItems = 'flex-start';
                label.style.cursor = 'pointer';
                label.style.padding = '6px 0';
                label.style.marginBottom = '2px';
                
                var cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = layer.getVisible();
                cb.style.marginRight = '8px';
                cb.style.marginTop = '3px';
                cb.onchange = function() { layer.setVisible(this.checked); };
                label.appendChild(cb);

                // Fitur merapikan teks jalan ke bawah
                var teksRapi = teks;
                if ((teks.match(/Jalan/g) || []).length > 1) {
                    teksRapi = teks.replace(/(Jalan)/g, '<br>$1').trim();
                    if (teksRapi.startsWith('<br>')) { teksRapi = teksRapi.substring(4); }
                }
                
                var spanTeks = document.createElement('span');
                spanTeks.innerHTML = teksRapi;
                label.appendChild(spanTeks);
                
                list.appendChild(label);
            }
        });
        
        // Jika setelah dicek ternyata tidak ada layer sama sekali, beri pesan
        if(list.innerHTML === '') {
            list.innerHTML = '<em style="color: red;">Layer tidak ditemukan</em>';
        }

    }, 1000); // Cek setiap 1 detik
});