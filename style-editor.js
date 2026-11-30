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
        <div id="style-panel" style="position: absolute; bottom: 20px; left: 10px; z-index: 9999; background: white; padding: 10px; border-radius: 5px; box-shadow: 0 0 10px rgba(0,0,0,0.5); font-family: sans-serif; font-size: 12px; display: none; width: 220px;">
            <h4 style="margin: 0 0 10px 0; font-size: 14px; border-bottom: 1px solid #ccc; padding-bottom: 5px;">🎨 Pengaturan Layer</h4>
            
            <label>Pilih Layer:</label>
            <select id="layer-select" style="width: 100%; margin-bottom: 10px; padding: 3px;"></select>

            <label>Warna Garis (Stroke):</label>
            <input type="color" id="color-stroke" style="width: 100%; margin-bottom: 10px; height: 30px; cursor: pointer;">

            <label>Warna Isi (Fill):</label>
            <input type="color" id="color-fill" style="width: 100%; margin-bottom: 10px; height: 30px; cursor: pointer;">

            <label>Ketebalan Garis: <span id="val-width">1</span>px</label>
            <input type="range" id="width-range" min="1" max="10" value="2" style="width: 100%; margin-bottom: 10px;">

            <label>Transparansi Isi: <span id="val-opacity">1.0</span></label>
            <input type="range" id="opacity-range" min="0" max="1" step="0.1" value="0.1" style="width: 100%;">
        </div>
        <button id="toggle-style-btn" style="position: absolute; bottom: 20px; left: 10px; z-index: 9998; background: #333; color: white; padding: 8px 12px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">🎨 Pengaturan</button>
        `;
        document.body.insertAdjacentHTML('beforeend', panelHTML);

        var panel = document.getElementById('style-panel');
        var btn = document.getElementById('toggle-style-btn');
        var layerSelect = document.getElementById('layer-select');
        var colorStroke = document.getElementById('color-stroke');
        var colorFill = document.getElementById('color-fill');
        var widthRange = document.getElementById('width-range');
        var opacityRange = document.getElementById('opacity-range');

        // 2. Toggle Buka-Tutup Panel
        btn.onclick = function() {
            panel.style.display = (panel.style.display === 'none') ? 'block' : 'none';
        };

        // 3. Isi Dropdown dengan Layer Vektor yang ada di Peta
        map.getLayers().forEach(function(layer) {
            if (layer instanceof ol.layer.Vector && layer.get('title')) {
                vectorLayers.push(layer);
                var opt = document.createElement('option');
                
                // Simpan nama asli (yang ada HTML-nya) untuk sistem pencocokan
                opt.value = layer.get('title'); 
                
                // --- PROSES PEMBERSIHAN TEKS UNTUK DROPDOWN ---
                var tempDiv = document.createElement("div");
                tempDiv.innerHTML = layer.get('title');
                var cleanName = tempDiv.textContent || tempDiv.innerText || "";
                
                // Bersihkan spasi berlebih atau teks aneh
                cleanName = cleanName.replace(/undefined/gi, "").replace(/null/gi, "").trim();
                
                // Jika nama kosong, beri nama default
                if(cleanName === "") cleanName = "Layer Tanpa Nama";
                
                opt.text = cleanName;
                layerSelect.appendChild(opt);
            }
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
        
        opacityRange.oninput = function() {
            document.getElementById('val-opacity').innerText = this.value;
            terapkanStyle();
        };
    }
});
