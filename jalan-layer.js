// Script untuk Memisahkan Layer Jalan Berdasarkan Kolom 'Fungsi'
window.addEventListener('load', function() {
    // Tunggu sampai peta dan layer JalanBNA siap
    var cekJalan = setInterval(function() {
        var m = window.map || window.olMap;
        if (!m) return;

        // Cari layer JalanBNA yang asli (dari qgis2web)
        var jalanAsli = null;
        m.getLayers().forEach(function(layer) {
            if (layer instanceof ol.layer.Vector && layer.get('title') && layer.get('title').includes('JalanBNA')) {
                jalanAsli = layer;
            }
        });

        if (jalanAsli) {
            clearInterval(cekJalan); // Hentikan pengecekan jika layer asli sudah ketemu
            
            // Sembunyikan layer jalan asli (yang menampung semua kelas)
            jalanAsli.setVisible(false);
            // Hapus layer asli dari menu ceklis kita
            jalanAsli.set('title', ''); 

            // Dapatkan semua fitur jalan dari layer asli
            var features = jalanAsli.getSource().getFeatures();
            
            // Siapkan wadah untuk masing-masing kelas
            var kelasJalan = {
                'Jalan Arteri Primer': [],
                'Jalan Kolektor': [],
                'Jalan Lingkungan': [],
                'Jalan Lokal': []
            };

            // Looping semua data jalan, masukkan ke kelasnya masing-masing
            features.forEach(function(feature) {
                var fungsi = feature.get('Fungsi'); // Membaca kolom 'Fungsi'
                
                // Jika di data namanya hanya "Arteri Primer", kita akali
                if (fungsi && typeof fungsi === 'string') {
                    if (fungsi.includes('Arteri Primer')) kelasJalan['Jalan Arteri Primer'].push(feature);
                    else if (fungsi.includes('Kolektor')) kelasJalan['Jalan Kolektor'].push(feature);
                    else if (fungsi.includes('Lingkungan')) kelasJalan['Jalan Lingkungan'].push(feature);
                    else if (fungsi.includes('Lokal')) kelasJalan['Jalan Lokal'].push(feature);
                }
            });

            // Buat layer baru untuk masing-masing kelas dan tambahkan ke peta
            for (var namaKelas in kelasJalan) {
                if (kelasJalan[namaKelas].length > 0) {
                    
                    // Ambil style dari jalan asli agar warnanya sama
                    var styleAsli = jalanAsli.getStyleFunction();
                    var warnaStroke = 'rgba(0, 0, 0, 1)';
                    
                    // Ekstrak warna dari style qgis2web (jika ada)
                    try {
                        var testStyle = styleAsli(kelasJalan[namaKelas][0], m.getView().getResolution());
                        if (testStyle && testStyle[0] && testStyle[0].getStroke()) {
                            warnaStroke = testStyle[0].getStroke().getColor();
                        }
                    } catch(e) {}

                    var layerBaru = new ol.layer.Vector({
                        source: new ol.source.Vector({
                            features: kelasJalan[namaKelas]
                        }),
                        style: new ol.style.Style({
                            stroke: new ol.style.Stroke({
                                color: warnaStroke,
                                width: 2 // Ketebalan garis default
                            })
                        }),
                        title: namaKelas,
                        visible: false // Default mati, bisa dicentang di menu
                    });

                    m.addLayer(layerBaru);
                }
            }
        }
    }, 1000); // Cek setiap 1 detik
});
