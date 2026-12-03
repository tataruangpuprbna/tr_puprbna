window.addEventListener('load', function() {
    var cekJalan = setInterval(function() {
        var m = window.map || window.olMap;
        if (!m) return;

        var jalanAsli = null;
        // Mencari layer yang namanya mengandung "JalanBNA"
        m.getLayers().forEach(function(layer) {
            if (layer instanceof ol.layer.Vector && layer.get('title') && layer.get('title').includes('JalanBNA')) {
                jalanAsli = layer;
            }
        });

        if (jalanAsli) {
            clearInterval(cekJalan); 
            
            var features = jalanAsli.getSource().getFeatures();
            // Jika data belum termuat sepenuhnya, tunggu
            if(!features || features.length === 0) return; 

            var kelasJalan = {
                'Jalan Arteri Primer': [],
                'Jalan Kolektor': [],
                'Jalan Lingkungan': [],
                'Jalan Lokal': []
            };

            // Looping data
            features.forEach(function(feature) {
                // Kita coba baca kolom FUNGSI (semua kemungkinan penulisan)
                var fungsi = feature.get('FUNGSI') || feature.get('Fungsi') || feature.get('fungsi') || "";
                
                // Ubah ke string agar aman jika ada data kosong
                fungsi = String(fungsi).toLowerCase(); 
                
                if (fungsi.includes('arteri primer')) kelasJalan['Jalan Arteri Primer'].push(feature);
                else if (fungsi.includes('kolektor')) kelasJalan['Jalan Kolektor'].push(feature);
                else if (fungsi.includes('lingkungan')) kelasJalan['Jalan Lingkungan'].push(feature);
                else if (fungsi.includes('lokal')) kelasJalan['Jalan Lokal'].push(feature);
            });

            var jumlahBerhasil = 0;

            // Buat layer baru
            for (var namaKelas in kelasJalan) {
                if (kelasJalan[namaKelas].length > 0) {
                    jumlahBerhasil++;
                    
                    var layerBaru = new ol.layer.Vector({
                        source: new ol.source.Vector({ features: kelasJalan[namaKelas] }),
                        style: new ol.style.Style({
                            stroke: new ol.style.Stroke({ color: 'rgba(0,0,0,1)', width: 2 })
                        }),
                        title: namaKelas,
                        visible: false
                    });
                    m.addLayer(layerBaru);
                }
            }

            // JIKA BERHASIL, sembunyikan layer asli
            if(jumlahBerhasil > 0) {
                jalanAsli.setVisible(false);
                // Trik agar layer asli tidak muncul di menu
                jalanAsli.set('title', 'Layer Peta'); 
            } else {
                alert("Gagal memisahkan jalan. Tidak ada data yang cocok dengan kelas.");
            }
        }
    }, 1000);
});