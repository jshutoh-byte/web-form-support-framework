/**
 * Project: Web-Form Automation Plugin (Core Logic)
 * Author: J. Shuto (@jshutoh-byte)
 * Description: 
 * 既存WebシステムのDOMを解析し、入力支援UIを動的にマウントする。
 * GASから取得した最新マスタと連携し、自動入力およびアラート機能を提供。
 */

(function() {
    'use strict';

    // 設定値（実際の運用時はmanifestやstorageから取得可能）
    let config = {
        gasUrl: "", // VBAから出力されたJSONに基づきセット
        rules: []
    };

    /**
     * 初期化処理
     */
    async function init() {
        console.log("Web-Form Automation Plugin: Initializing...");
        
        // TODO: 本来はストレージ等からGASのURLをロードする処理をここに記述
        // fetchConfigFromGas(config.gasUrl);

        renderSupportUI();
        setupInspector();
    }

    /**
     * 入力支援UIのレンダリング
     */
    function renderSupportUI() {
        // 例：特定の入力フィールドの横に「自動入力」ボタンを配置するロジック
        // 本来はconfig.rulesをループ回して生成
        const targetElements = document.querySelectorAll('input, textarea');
        
        targetElements.forEach(el => {
            // デザインを邪魔しない程度の補助マークを表示する例
            const badge = document.createElement('span');
            badge.innerText = "💡";
            badge.style.cursor = "pointer";
            badge.title = "入力支援が利用可能です";
            
            // 要素の直後に挿入
            el.parentNode.insertBefore(badge, el.nextSibling);
        });
    }

    /**
     * 要素調査モード（Inspector）の設定
     * Shift + Click で要素のIDやNameをコンソールに出力する
     */
    function setupInspector() {
        document.addEventListener('click', function(e) {
            if (e.shiftKey) {
                e.preventDefault();
                const el = e.target;
                const info = {
                    tagName: el.tagName,
                    id: el.id || "N/A",
                    name: el.name || "N/A",
                    className: el.className || "N/A"
                };
                console.table([info]);
                alert(`調査結果:\nID: ${info.id}\nName: ${info.name}\n設定ファイルにコピーして使用してください。`);
            }
        }, true);
    }

    /**
     * GASからのデータ取得（非同期）
     */
    async function fetchConfigFromGas(url) {
        if (!url) return;
        try {
            const response = await fetch(url);
            const data = await response.json();
            console.log("Data loaded from GAS:", data);
            // 取得したデータをグローバルな設定に反映
            config.rules = data.rules;
        } catch (error) {
            console.error("Failed to fetch data from GAS:", error);
        }
    }

    // 実行
    init();

})();