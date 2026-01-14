(function() {
    let spreadsheetData = null;
    let localRulesMap = {}; 
    let isEnabled = false;  
    let inspectionMode = false;
    let collectedNames = [];

    // --- UI（右上のメニュー）の作成 ---
    const menuContainer = document.createElement('div');
    menuContainer.style.cssText = 'position:fixed; top:15px; right:15px; z-index:9999999; background:#fff; padding:8px 12px; border:1px solid #ddd; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,0.15); font-family:sans-serif; display:flex; align-items:center; gap:8px;';
    
    // 1. 支援ON/OFFボタン
    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = '支援OFF';
    toggleBtn.style.cssText = 'padding:4px 8px; font-size:11px; cursor:pointer; border-radius:4px; border:1px solid #ccc; background:#eee; color:#333; font-weight:bold; min-width:60px;';

    // 2. 案件選択プルダウン
    const select = document.createElement('select');
    select.style.cssText = 'padding:4px; border-radius:4px; border:1px solid #ccc; font-size:12px; cursor:pointer; background:#fff; min-width:120px;';
    const defaultOpt = document.createElement('option');
    defaultOpt.textContent = '-- ファイルを読込 --';
    select.appendChild(defaultOpt);
    select.disabled = true;

    // 3. 📁読込ボタン
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    fileInput.style.display = 'none';

    const loadBtn = document.createElement('button');
    loadBtn.textContent = '📁読込';
    loadBtn.style.cssText = 'padding:4px 8px; font-size:11px; cursor:pointer; border-radius:4px; border:1px solid #333; background:#eee; color:#333;';

    // 4. 🔍名調ボタン
    const inspectBtn = document.createElement('button');
    inspectBtn.textContent = '🔍名調';
    inspectBtn.style.cssText = 'padding:4px 8px; font-size:11px; cursor:pointer; border-radius:4px; border:1px solid #333; background:#eee; color:#333;';

    menuContainer.appendChild(toggleBtn);
    menuContainer.appendChild(select);
    menuContainer.appendChild(loadBtn);
    menuContainer.appendChild(inspectBtn);
    document.body.appendChild(menuContainer);

    const tooltip = document.createElement('div');
    tooltip.style.cssText = 'position:fixed; z-index:10000000; background:rgba(0,0,0,0.85); color:#fff; padding:8px; border-radius:4px; font-size:11px; display:none; pointer-events:none; font-family:monospace; line-height:1.4; border:1px solid #666;';
    document.body.appendChild(tooltip);

    let currentHints = [];

    // --- ロジック：ON/OFF切り替え ---
    toggleBtn.addEventListener('click', () => {
        isEnabled = !isEnabled;
        if (isEnabled) {
            toggleBtn.textContent = '支援ON';
            toggleBtn.style.background = '#0078d4';
            toggleBtn.style.color = '#fff';
            toggleBtn.style.border = '1px solid #0078d4';
            select.disabled = false;
            updateUI();
        } else {
            toggleBtn.textContent = '支援OFF';
            toggleBtn.style.background = '#eee';
            toggleBtn.style.color = '#333';
            toggleBtn.style.border = '1px solid #ccc';
            select.disabled = true;
            stopHelper();
        }
    });

    // --- ロジック：ファイル読込 ---
    loadBtn.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fileName = file.name;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const config = JSON.parse(ev.target.result);
                if (!config.rules) throw new Error();
                
                localRulesMap[fileName] = config;
                
                let exists = false;
                for (let i = 0; i < select.options.length; i++) {
                    if (select.options[i].value === fileName) { exists = true; break; }
                }
                if (!exists) {
                    const opt = document.createElement('option');
                    opt.value = fileName; opt.textContent = fileName;
                    select.appendChild(opt);
                }
                select.value = fileName;
                alert(`「${fileName}」を読み込みました！`);
                if (isEnabled) updateUI();
            } catch (err) {
                alert("JSONの形式が正しくありません。");
            }
        };
        reader.readAsText(file);
    };

    // --- ロジック：データ更新（GASなし対応版） ---
    async function updateUI() {
        const selectedFile = select.value;
        if (!isEnabled || selectedFile === defaultOpt.textContent) return;
        stopHelper();
        
        const config = localRulesMap[selectedFile];
        if (!config) return;

        // GAS URLがない、または「なし」「None」の場合は即実行
        const noGas = !config.gasUrl || config.gasUrl === "" || config.gasUrl === "なし" || config.gasUrl === "None";
        
        if (noGas) {
            spreadsheetData = {}; // 空のデータで初期化
            startHelper();
            return;
        }

        // URLがある場合のみ通信
        chrome.runtime.sendMessage({ type: "FETCH_GAS", url: config.gasUrl }, (res) => {
            if (res && res.success) {
                spreadsheetData = res.data;
                [1000, 3000].forEach(d => setTimeout(startHelper, d));
            } else {
                alert("スプレッドシート連携に失敗しました。\n注意書きのみ表示します。");
                spreadsheetData = {};
                startHelper();
            }
        });
    }
    select.addEventListener('change', updateUI);

    // --- ロジック：描画実行 ---
    function startHelper() {
        const config = localRulesMap[select.value];
        if (!isEnabled || !config) return;

        config.rules.forEach(rule => {
            const elements = document.getElementsByName(rule.name);
            if (elements.length === 0) return;
            const el = elements[0];

            let content = rule.content;
            
            // スプシデータがある場合のみ置換
            if (spreadsheetData) {
                Object.keys(spreadsheetData).forEach(key => {
                    content = content.replace(new RegExp('{' + key + '}', 'g'), spreadsheetData[key]);
                });
            }

            if (rule.type === 'COPY' && !el.dataset.hintAdded) {
                const hint = document.createElement('div');
                hint.style.cssText = 'font-size:11px; margin:4px 0 10px 20px; color:#666; text-align:left;';
                hint.innerHTML = `💡 ${rule.label}: <span style="color:#0078d4; background:#f0f7ff; border:1px solid #cce4f7; padding:2px 8px; border-radius:12px; cursor:pointer; font-weight:bold; display:inline-block;">入力</span>`;
                hint.querySelector('span').onclick = () => {
                    el.value = content;
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                };
                el.parentNode.insertBefore(hint, el.nextSibling);
                el.dataset.hintAdded = "true";
                currentHints.push(hint);
            } 
            else if (rule.type === 'NOTICE' && !el.dataset.noticeAdded) {
                const notice = document.createElement('div');
                notice.style.cssText = 'font-size:12px; margin:4px 0 10px 20px; color:#d93025; font-weight:bold; text-align:left; clear:both;';
                notice.innerHTML = `⚠️ ${content}`;
                el.parentNode.appendChild(notice);
                el.dataset.noticeAdded = "true";
                currentHints.push(notice);
            }
        });
    }

    function stopHelper() {
        currentHints.forEach(h => h.remove());
        document.querySelectorAll('[data-hint-added], [data-notice-added]').forEach(el => {
            delete el.dataset.hintAdded; delete el.dataset.noticeAdded;
        });
        currentHints = [];
    }

    // --- ロジック：調査モード（名調） ---
    inspectBtn.addEventListener('click', () => {
        inspectionMode = !inspectionMode;
        inspectBtn.style.background = inspectionMode ? '#ffeb3b' : '#eee';
        inspectBtn.textContent = inspectionMode ? '🛑停止' : '🔍名調';
        if (!inspectionMode) {
            tooltip.style.display = 'none';
            document.querySelectorAll('.cybozu-inspect-highlight').forEach(el => {
                el.style.outline = '';
                el.classList.remove('cybozu-inspect-highlight');
            });
            downloadCollectedNames();
        } else {
            collectedNames = [];
        }
    });

    function downloadCollectedNames() {
        if (collectedNames.length === 0) return;
        const blob = new Blob([collectedNames.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'name_list.txt';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function getTargetInfo(el) {
        let name = el.getAttribute('name');
        let id = el.id;
        if (!name) {
            const child = el.querySelector('input, select, textarea');
            if (child) { name = child.getAttribute('name'); id = child.id; }
        }
        if (!name) {
            const parent = el.closest('div, td')?.querySelector('input, select, textarea');
            if (parent) { name = parent.getAttribute('name'); id = parent.id; }
        }
        return { name, id };
    }

    document.addEventListener('click', (e) => {
        if (!inspectionMode) return;
        const info = getTargetInfo(e.target);
        const targetName = info.name || info.id;
        if (targetName) {
            e.preventDefault(); e.stopPropagation();
            if (!collectedNames.includes(targetName)) {
                collectedNames.push(targetName);
                const originalColor = e.target.style.outline;
                e.target.style.outline = '4px solid #4caf50';
                setTimeout(() => { e.target.style.outline = originalColor; }, 300);
            }
        }
    }, true);

    document.addEventListener('mouseover', (e) => {
        if (!inspectionMode) return;
        const info = getTargetInfo(e.target);
        if (info.name || info.id) {
            tooltip.style.display = 'block';
            tooltip.innerHTML = `<b style="color:#ffeb3b">Detected:</b><br>name="${info.name || '---'}"<br>id="${info.id || '---'}"`;
            e.target.style.outline = '2px solid #ffeb3b';
            e.target.classList.add('cybozu-inspect-highlight');
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (!inspectionMode || tooltip.style.display === 'none') return;
        tooltip.style.top = (e.clientY + 20) + 'px';
        tooltip.style.left = (e.clientX + 20) + 'px';
    });

    document.addEventListener('mouseout', (e) => {
        if (!inspectionMode) return;
        e.target.style.outline = '';
        tooltip.style.display = 'none';
    });
})();