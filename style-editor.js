window.addEventListener('load', function() {
    // Tunggu peta siap
    var cekPeta = setInterval(function() {
        var m = window.map || window.olMap;
        if (m) {
            clearInterval(cekPeta);
            buatPanelEditor(m);
        }
    }, 500);

    function buatPanelEditor(map) {
        // 1. Buat Elemen HTML Panel
        var panelHTML = `
        <div id="style-panel" style="position: absolute; bottom: 10px; left: 10px; z-index: 9999; background: white; padding: 6px; border-radius: 5px; box-shadow: 0 0 10px rgba(0,0,0,0.5); font-family: sans-serif; font-size: 10px; display: none; width: 160px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 10px;">
                <h4 style="margin: 0; font-size: 14px;">🎨 Pengaturan Layer</h4>
                <button onclick="document.getElementById('style-panel').style.display='none'; document.getElementById('toggle-style-btn').innerHTML='🎨 Pengaturan';" style="background: none; border: none; color: red; font-size: 16px; font-weight: bold; cursor: pointer; padding: 0;">✖</button>
            </div>
            
            <label>Pilih Layer:</label>
            <select id="layer-select" style="width: 100%; margin-bottom: 5px; padding: 2px; font-size: 9px;"></select>

            <label>Warna Garis (Stroke):</label>
            <input type="color" id="color-stroke" style="width: 100%; margin-bottom: 10px; height: 30px; cursor: pointer;">

            <label>Warna Isi (Fill):</label>
            <input type="color" id="color-fill" style="width: 100%; margin-bottom: 10px; height: 30px; cursor: pointer;">

            <label>Ketebalan Garis: <span id="val-width">2</span>px</label>
            <input type="range" id="width-range" min="1" max="15" value="2" style="width: 100%; margin-bottom: 10px;">

            <label>Transparansi Isi: <span id="val-opacity">0.1</span></label>
            <input type="range" id="opacity-range" min="0" max="1" step="0.1" value="0.1" style="width: 100%;">
        </div>
        <button id="toggle-style-btn" style="position: absolute; bottom: 20px; left: 10px; z-index: 9998; background: #333; color: white; padding: 8px 12px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">🎨 Pengaturan</button>
                // Fungsi untuk tombol X (Tutup)
        var closeBtn = document.getElementById('close-style-btn');
        if (closeBtn) {
            closeBtn.onclick = function() {
                panel.style.display = 'none';
                btn.innerHTML = '🎨 Pengaturan'; // Kembalikan teks tombol utama
            };
        }
        `;
        document.body.insertAdjacentHTML('beforeend', panelHTML);

        var panel = document.getElementById('style-panel');
        var btn = document.getElementById('toggle-style-btn');
        var layerSelect = document.getElementById('layer-select');
        var colorStroke = document.getElementById('color-stroke');
        var colorFill = document.getElementById('color-fill');
        var widthRange = document.getElementById('width-range');
        var opacityRange = document.getElementById('opacity-range');

        // Pastikan panel tertutup saat awal dimuat
        panel.style.display = 'none'; 

        // 2. Toggle Buka-Tutup Panel
        btn.onclick = function() {
            if (panel.style.display === 'none') {
                panel.style.display = 'block';
                btn.innerHTML = '❌ Tutup'; // Ganti teks tombol saat terbuka
            } else {
                panel.style.display = 'none';
                btn.innerHTML = '🎨 Pengaturan'; // Ganti teks saat tertutup
            }
        };

        // 3. Isi Dropdown dengan Layer Vektor (Diperbarui Otomatis)
        var vectorLayers = [];
        
        function perbaruiDaftarLayer() {
            var currentValue = layerSelect.value; // Simpan pilihan saat ini
            layerSelect.innerHTML = ''; // Kosongkan dropdown
            vectorLayers = []; // Reset daftar

            map.getLayers().forEach(function(layer) {
                if (layer instanceof ol.layer.Vector && layer.get('title')) {
                    vectorLayers.push(layer);
                    var opt = document.createElement('option');
                    opt.value = layer.get('title'); 
                    
                    var cleanName = layer.get('title').replace(/<[^>]*>?/gm, '').trim();
                    if(cleanName === "") cleanName = "Layer Tanpa Nama";
                    
                    opt.text = cleanName;
                    layerSelect.appendChild(opt);
                }
            });

            // Kembalikan pilihan pengguna jika layer-nya masih ada
            if(currentValue) {
                layerSelect.value = currentValue;
            }
        }

        // Panggil pertama kali
        perbaruiDaftarLayer();

        // Perbarui daftar setiap 2 detik (untuk menangkap GeoJSON yang telat dimuat)
        setInterval(perbaruiDaftarLayer, 2000);
        });

        // 4. Fungsi Mengubah Style
        function terapkanStyle() {
            var selectedTitle = layerSelect.value;
            var hexStroke = colorStroke.value;
            var hexFill = colorFill.value;
            var width = parseInt(widthRange.value);
            var opacity = parseFloat(opacityRange.value);

            // Ubah Hex ke RGB untuk OpenLayers
            var rS = parseInt(hexStroke.slice(1, 3), 16);
            var gS = parseInt(hexStroke.slice(3, 5), 16);
            var bS = parseInt(hexStroke.slice(5, 7), 16);
            
            var rF = parseInt(hexFill.slice(1, 3), 16);
            var gF = parseInt(hexFill.slice(3, 5), 16);
            var bF = parseInt(hexFill.slice(5, 7), 16);

            vectorLayers.forEach(function(layer) {
                // Cocokkan dengan nama asli layer
                if (layer.get('title') === selectedTitle) {
                    var newStyle = new ol.style.Style({
                        stroke: new ol.style.Stroke({
                            color: `rgba(${rS}, ${gS}, ${bS}, 1)`,
                            width: width
                        }),
                        fill: new ol.style.Fill({
                            color: `rgba(${rF}, ${gF}, ${bF}, ${opacity})`
                        })
                    });
                    layer.setStyle(newStyle);
                }
            });
        }

        // 5. Event Listener saat nilai diubah
        layerSelect.onchange = terapkanStyle;
        colorStroke.oninput = terapkanStyle;
        colorFill.oninput = terapkanStyle;
        
        widthRange.oninput = function() {
            document.getElementById('val-width').innerText = this.value;
            terapkanStyle();
        };
        
        opacityRange.oninput = function() {        // Fungsi untuk tombol X (Tutup)
        document.getElementById('close-style-btn').onclick = function() {
            panel.style.display = 'none';
            btn.innerHTML = '🎨 Pengaturan'; // Kembalikan teks tombol utama
        };
            document.getElementById('val-opacity').innerText = this.value;
            terapkanStyle();
        };
    }
});