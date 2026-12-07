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
        <button onclick="document.getElementById('style-panel').style.display='none'; document.getElementById('toggle-style-btn').innerHTML='<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'18\' height=\'18\' fill=\'currentColor\' viewBox=\'0 0 16 16\' style=\'vertical-align: middle;\'><path d=\'M9.405 1.05c-.413-1.4-2.397-1.4-2.81 0l-.1.34a1.464 1.464 0 0 1-2.105.872l-.31-.17c-1.283-.698-2.686.705-1.987 1.987l.169.311c.446.82.023 1.841-.872 2.105l-.34.1c-1.4.413-1.4 2.397 0 2.81l.34.1a1.464 1.464 0 0 1 .872 2.105l-.17.31c-.698 1.283.705 2.686 1.987 1.987l.311-.169a1.464 1.464 0 0 1 2.105.872l.1.34c.413 1.4 2.397 1.4 2.81 0l.1-.34a1.464 1.464 0 0 1 2.105-.872l.31.17c1.283.698 2.686-.705 1.987-1.987l-.169-.311a1.464 1.464 0 0 1 .872-2.105l.34-.1c1.4-.413 1.4-2.397 0-2.81l-.34-.1a1.464 1.464 0 0 1-.872-2.105l.17-.31c.698-1.283-.705-2.686-1.987-1.987l-.311.169a1.464 1.464 0 0 1-2.105-.872l-.1-.34zM8 10.93a2.929 2.929 0 1 1 0-5.86 2.929 2.929 0 0 1 0 5.858z\'/></svg>';" style="...">✖</button>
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

        // 2. Toggle Buka-Tutup Panel Utama
        btn.onclick = function() {
            if (panel.style.display === 'none') {
                panel.style.display = 'block';
                btn.innerHTML = '❌ Tutup'; 
            } else {
                panel.style.display = 'none';
                btn.innerHTML = '🎨 Pengaturan'; 
            }
        };

        // 3. Isi Dropdown dengan Layer Vektor (Auto-Update untuk APKSB)
        var vectorLayers = [];
        
        function perbaruiDaftarLayer() {
            var currentValue = layerSelect.value; 
            layerSelect.innerHTML = ''; 
            vectorLayers = []; 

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

            if(currentValue) {
                layerSelect.value = currentValue;
            }
        }

        perbaruiDaftarLayer();
        setInterval(perbaruiDaftarLayer, 2000); // Perbarui tiap 2 detik agar APKSB tertangkap

        // 4. Fungsi Mengubah Style Warna & Ketebalan
        function terapkanStyle() {
            var selectedTitle = layerSelect.value;
            var hexStroke = colorStroke.value;
            var hexFill = colorFill.value;
            var width = parseInt(widthRange.value);
            var opacity = parseFloat(opacityRange.value);

            var rS = parseInt(hexStroke.slice(1, 3), 16);
            var gS = parseInt(hexStroke.slice(3, 5), 16);
            var bS = parseInt(hexStroke.slice(5, 7), 16);
            
            var rF = parseInt(hexFill.slice(1, 3), 16);
            var gF = parseInt(hexFill.slice(3, 5), 16);
            var bF = parseInt(hexFill.slice(5, 7), 16);

            vectorLayers.forEach(function(layer) {
                if (layer.get('title') === selectedTitle) {
                    // Style untuk Garis dan Poligon
                    var newStyle = new ol.style.Style({
                        stroke: new ol.style.Stroke({
                            color: `rgba(${rS}, ${gS}, ${bS}, 1)`,
                            width: width
                        }),
                        fill: new ol.style.Fill({
                            color: `rgba(${rF}, ${gF}, ${bF}, ${opacity})`
                        }),
                        // Style untuk Titik (Point) agar tidak hilang saat diubah
                        image: new ol.style.Circle({
                            radius: width * 2,
                            fill: new ol.style.Fill({ 
                                color: `rgba(${rF}, ${gF}, ${bF}, 1)` 
                            }),
                            stroke: new ol.style.Stroke({ 
                                color: `rgba(${rS}, ${gS}, ${bS}, 1)`, 
                                width: 1 
                            })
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