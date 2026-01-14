# 業務システム入力支援フレームワーク (Web-Form Automation System)

[cite_start]既存のWeb業務システム（顧客管理、受発注システム等）の入力作業を効率化し、人的ミスを抑止するための「外付け型」入力支援フレームワークです。 [cite: 1]

## ■ 概要
[cite_start]本ツールは、システム本体の改修を一切必要とせず、現場主導でUI/UXの改善を行うことができます。 [cite: 1]

## ■ 解決できる課題と導入メリット
* [cite_start]**入力ミス・漏れの抑止**: 複雑な入力ルールや注意事項を、該当項目の近くに自動表示します。 [cite: 1]
* [cite_start]**反復入力の自動化**: 定型文やマスタデータを、ワンクリックでフォームに自動入力します。 [cite: 1]
* [cite_start]**低コスト・低リスク**: 既存システムの改修が不要なため、導入コストおよび障害リスクを最小限に抑えられます。 [cite: 1]
* [cite_start]**現場での保守性**: Excelでルールを更新するだけで、即座に現場へ反映可能です。 [cite: 1]

## ■ システム構成
[cite_start]本システムは、以下の3つのコンポーネントで構成されています。 [cite: 1]

1. [cite_start]**Config Generator（Excel VBA）**: 入力項目およびルールをExcelで定義し、設定用JSONファイルを生成します。 [cite: 1]
2. [cite_start]**Data Delivery Engine（Google Apps Script）**: スプレッドシートに保存された業務マスタと設定データをREST API形式で配信します。 [cite: 1]
3. [cite_start]**Support Plugin（JavaScript）**: ブラウザ上で動作し、対象Webフォームを解析して入力支援UI（ボタン・警告）を動的に表示します。 [cite: 1]

## ■ 主な機能
* [cite_start]**ダイレクト・インプット機能**: 外部APIから取得した顧客情報や案件データを、入力フォームへ直接反映します。 [cite: 1]
* [cite_start]**コンテクスチュアル・アラート**: 入力状況に応じた注意点をリアルタイムで表示します。 [cite: 1]
* [cite_start]**要素調査モード（Inspector）**: 画面上の項目をクリックするだけで、設定に必要な要素識別子を取得できます。 [cite: 1]

## ■ 技術仕様
### Frontend
* [cite_start]Vanilla JavaScript（依存ライブラリなし） [cite: 1]

### Backend
* [cite_start]Google Apps Script [cite: 1]

### Tooling
* [cite_start]Excel VBA（ADODB.Stream） [cite: 1]

## ■ 注意事項
* [cite_start]本ツールはWebブラウザ上で動作します。 [cite: 1]
* [cite_start]対象システムの利用規約をご確認のうえ使用してください。 [cite: 1]
* [cite_start]本番環境で使用する前に、必ず検証環境で動作確認を行ってください。 [cite: 1]

## ■ 免責事項
[cite_start]本ソフトウェアは「AS-IS（現状有姿）」で提供されます。利用に伴う影響については、利用者の責任においてご判断ください。 [cite: 1]

---
[cite_start]© 2026 J. Shuto (@jshutoh-byte) [cite: 1]  
[cite_start]"To be is TOBE." [cite: 1]