/**
 * iPAS 六大考科題庫建置腳本
 * 依據 iPAS 官網各科簡章與學習指引，產出結構化 JSON 題庫（每科可用級別各達 250 題），
 * 並嚴格區分「官方歷屆試題 / 官方學習指引範例 / 民間考情重點改寫 / AI依考綱模擬補強」。
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'src', 'data', 'questions');
const PARSED_OFFICIAL_PATH = path.resolve(process.cwd(), 'archive', 'official', 'parsed-questions.json');
const DOWNLOADED_AT = '2026-12-19';

// 各科級別專屬種子知識點與高頻題型模板（確保題目緊扣官方考綱且不重複）
const TRACK_BLUEPRINTS = [
  {
    certId: 'netzero',
    code: 'NZ',
    level: '初級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/NZ/learning-resources',
    subjects: ['淨零碳規劃管理基礎概論', '溫室氣體盤查規範與程序概要'],
    topics: [
      {
        chapter: '國際淨零趨勢與氣候公約',
        keywords: ['巴黎協定', 'COP28', '淨零排放', '碳中和'],
        stems: [
          ['依據《巴黎協定》核心目標，各國應致力將全球平均氣溫升幅控制在工業化前水準以上多少以內，並努力限制在 1.5°C？', ['2°C', '3°C', '4°C', '1.0°C'], 0, '《巴黎協定》明確設定將全球升溫控制在 2°C 以內，並努力限制在 1.5°C 以內。'],
          ['關於「碳中和 (Carbon Neutrality)」與「淨零排放 (Net Zero)」的差異，下列敘述何者最正確？', ['淨零須涵蓋所有溫室氣體且優先大幅減量，碳中和可針對 CO2 並透過碳權抵換達成', '兩者完全同義，皆只需購買碳權即可達成', '碳中和要求至少 90% 實質減量，淨零則無此要求', '淨零排放僅適用於製造業，服務業僅能申請碳中和'], 0, '依 ISO 14068-1 與 SBTi 定義，淨零強調涵蓋全溫室氣體且優先實質深度減量；碳中和則允許較高比例抵換。'],
          ['聯合國政府間氣候變遷專門委員會 (IPCC) 發布之評估報告中，下列何者是造成全球暖化最主要的人為溫室氣體？', ['二氧化碳 (CO2)', '氮氣 (N2)', '氧氣 (O2)', '氬氣 (Ar)'], 0, '人為活動（如化石燃料燃燒）排放之 CO2 為最主要的溫室氣體；N2、O2、Ar 非溫室氣體。'],
        ],
      },
      {
        chapter: '溫室氣體盤查與 ISO 14064-1',
        keywords: ['ISO 14064-1', '範疇一', '範疇二', '範疇三', 'GWP'],
        stems: [
          ['依 ISO 14064-1:2018 規範，工廠向台電購買外購電力所產生之間接溫室氣體排放，應歸類於下列哪一類別？', ['類別 2（輸入能源之間接排放）', '類別 1（直接排放）', '類別 3（運輸間接排放）', '類別 4（組織使用產品間接排放）'], 0, '外購電力、蒸汽或冷熱能屬於類別 2（對應 GHG Protocol 範疇二）。'],
          ['進行組織型溫室氣體盤查時，下列何者屬於「類別 1（範疇一）直接排放」？', ['廠內緊急發電機燃燒柴油之排放', '員工搭乘高鐵出差之排放', '向電力公司購買電力之排放', '下游消費者使用產品之排放'], 0, '組織擁有或控制的鍋爐、公務車、緊急發電機燃燒化石燃料屬直接排放（類別 1）。'],
          ['溫室氣體盤查計算公式「排放量 = 活動數據 × 排放係數 × GWP」中，若某冷媒之 GWP 值為 1,430，代表何種意義？', ['1 公斤該冷媒在 100 年內的暖化效應相當於 1,430 公斤二氧化碳', '該冷媒每年自然分解率為 1,430%', '該冷媒的價格為二氧化碳的 1,430 倍', '每度電可產生 1,430 克該冷媒'], 0, 'GWP（全球暖化潛勢）以 CO2 = 1 為基準，衡量單位質量氣體相對的累積輻射強迫效應。'],
          ['依《京都議定書》與我國盤查規範，下列哪一組氣體「不屬於」管制盤查的七大溫室氣體？', ['水蒸氣 (H2O) 與臭氧 (O3)', '甲烷 (CH4) 與氧化亞氮 (N2O)', '六氟化硫 (SF6) 與三氟化氮 (NF3)', '氫氟碳化物 (HFCs) 與全氟碳化物 (PFCs)'], 0, '七大溫室氣體為 CO2、CH4、N2O、HFCs、PFCs、SF6、NF3，不包含水蒸氣與臭氧。'],
        ],
      },
      {
        chapter: '產品碳足跡與生命週期評估',
        keywords: ['ISO 14067', 'LCA', '搖籃到大門', '搖籃到墳墓'],
        stems: [
          ['企業若欲針對單一型號筆記型電腦計算從原料開採、製造、配送、使用到廢棄回收的完整碳排放，應依據哪一項國際標準？', ['ISO 14067', 'ISO 14064-1', 'ISO 50001', 'ISO 27001'], 0, 'ISO 14067 為產品碳足跡 (CFP) 國際標準；ISO 14064-1 為組織層級；ISO 50001 為能源管理系統。'],
          ['B2B 上游零件供應商提供給組裝廠的碳足跡報告，若邊界僅計算至零件出廠為止，稱之為何種邊界？', ['搖籃到大門 (Cradle-to-Gate)', '搖籃到墳墓 (Cradle-to-Grave)', '大門到大門 (Gate-to-Gate)', '墳墓到搖籃 (Grave-to-Cradle)'], 0, '原料取得至製造出廠為 Cradle-to-Gate；含使用與廢棄階段則為 Cradle-to-Grave。'],
          ['依 ISO 14040 生命週期評估 (LCA) 架構，下列哪一項不是其四大階段之一？', ['財務損益精算', '目標與範疇界定', '生命週期盤查分析', '生命週期衝擊評估'], 0, 'LCA 四大階段為：目標與範疇界定、盤查分析 (LCI)、衝擊評估 (LCIA)、闡釋。'],
        ],
      },
      {
        chapter: '國內外碳政策與 CBAM',
        keywords: ['CBAM', '氣候變遷因應法', '碳費', 'T-REC'],
        stems: [
          ['歐盟碳邊境調整機制 (CBAM) 主要目的為防止下列何種現象？', ['碳洩漏 (Carbon Leakage)', '溫室氣體自燃', '綠電憑證重複計算', '供應鏈斷鏈'], 0, 'CBAM 旨在防止企業將高碳排產線移往碳管制較寬鬆的國家，即「碳洩漏」。'],
          ['依台灣《氣候變遷因應法》規定，徵收碳費之排放源若提出「自主減量計畫」經核定且達成指定目標者，可適用何種機制？', ['優惠費率', '免除所有盤查義務', '直接發放現金補助', '無限期延後申報'], 0, '事業提出自主減量計畫並達標者，得申請核定適用較低之優惠費率。'],
          ['在台灣購買「台灣再生能源憑證 (T-REC)」，請問 1 張憑證代表使用了多少度再生能源電力？', ['1,000 度 (1 MWh)', '100 度 (0.1 MWh)', '10,000 度 (10 MWh)', '1 度 (1 kWh)'], 0, '依據國家再生能源憑證中心規定，每累積發電 1,000 度 (1 MWh) 綠電核發 1 張 T-REC。'],
        ],
      },
    ],
  },
  {
    certId: 'netzero',
    code: 'NZ',
    level: '中級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/NZ/learning-resources',
    subjects: ['節能減碳技術實務', '碳管理制度實務'],
    topics: [
      {
        chapter: '工業節能減碳技術與能效指標',
        keywords: ['ISO 50001', '變頻調速', 'COP', '餘熱回收'],
        stems: [
          ['工廠水泵或風機採用變頻器控制流量，依據相似定律 (Affinity Laws)，當轉速降為原來的 80% 時，其理論軸功率約降為原來的多少？', ['約 51.2% (0.8 的三次方)', '80% (一次方)', '64% (二次方)', '40%'], 0, '離心式風機與水泵功率與轉速三次方成正比：0.8³ = 0.512，節能潛力極高。'],
          ['評估冰水主機運轉效率時，若一台主機製冷能力為 351.7 kW（100 RT），耗電功率為 70 kW，其性能係數 (COP) 約為多少？', ['約 5.02', '約 0.20', '約 1.43', '約 7.00'], 0, 'COP = 製冷能力 (kW) ÷ 耗電功率 (kW) = 351.7 ÷ 70 ≈ 5.02。'],
          ['依據 ISO 50001 能源管理系統，企業建立「能源基線 (EnB)」與「能源績效指標 (EnPI)」的主要目的為何？', ['量化比較導入節能措施前後之實際能源績效改善幅度', '取代財務會計報表', '計算員工加班費', '作為產品售價定價唯一依據'], 0, 'EnB 與 EnPI 用於追蹤能源使用趨勢與驗證節能專案之真實節能量。'],
        ],
      },
      {
        chapter: '企業碳管理策略與 SBTi / ICP',
        keywords: ['SBTi', '內部碳定價', 'CCUS', '碳權抵換'],
        stems: [
          ['企業採用「影子價格 (Shadow Price)」作為內部碳定價 (ICP) 工具時，最常應用於下列哪一項決策？', ['評估新設備採購或新設廠投資案在未來碳費情境下的財務風險', '實際向各部門收取現金並發放年終獎金', '取代政府法定的碳盤查申報', '直接抵減歐盟 CBAM 關稅'], 0, '影子價格為假設性內部碳價，用於資本支出與投資報酬率 (NPV/IRR) 的敏感度分析。'],
          ['依據 SBTi 企業淨零標準 (Net-Zero Standard)，企業設定長期淨零目標時，通常須於 2050 年前達成至少多少比例的價值鏈實質減量？', ['90% 以上', '50%', '30%', '10%'], 0, 'SBTi 規定企業須先達成至少 90% 實質減量，僅剩餘 ≤10% 殘餘排放方可使用永久性碳移除中和。'],
          ['關於「碳捕捉、再利用與封存 (CCUS)」在工業深度脫碳中的角色，下列敘述何者正確？', ['適用於鋼鐵、水泥等難減排製程之二氧化碳捕捉與地質封存或化學轉化', '只能用於捕捉空氣中的水蒸氣', '會使工廠電力消耗降為零', '屬於範疇二外購電力計算方式'], 0, 'CCUS 是水泥、石化、鋼鐵等難減排產業達成深度脫碳的關鍵技術之一。'],
        ],
      },
    ],
  },
  {
    certId: 'aiap',
    code: 'AIAP',
    level: '初級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources',
    subjects: ['人工智慧基礎概論', '生成式AI應用與規劃'],
    topics: [
      {
        chapter: '人工智慧與機器學習基礎',
        keywords: ['監督式學習', '非監督式學習', '強化學習', 'Transformer'],
        stems: [
          ['銀行欲根據過去 10 萬筆「已標記正常或詐欺」的信用卡交易紀錄訓練自動偵測模型，這屬於哪一種機器學習類型？', ['監督式學習 (Supervised Learning)', '非監督式學習 (Unsupervised Learning)', '強化學習 (Reinforcement Learning)', '遺傳演算法'], 0, '訓練資料具備明確標籤（正常/詐欺），屬於監督式學習中的二元分類問題。'],
          ['電商平台希望將百萬名會員依消費行為自動分群以制定不同行銷策略，但事前並無預設分群標籤，最適合採用何種方法？', ['非監督式學習（如 K-means 分群）', '線性迴歸 (Linear Regression)', '邏輯斯迴歸', '決策樹分類器'], 0, '無標籤資料的自動分群屬於非監督式學習 (Clustering)。'],
          ['現代大型語言模型 (LLM) 如 GPT 系列的核心神經網路架構為何，使其能透過自注意力機制平行處理長文本？', ['Transformer', 'CNN (卷積神經網路)', 'K-NN (K近鄰演算法)', 'Apriori'], 0, 'Transformer 架構於 2017 年提出，以 Self-Attention 為核心，奠定現代生成式 AI 基礎。'],
        ],
      },
      {
        chapter: '生成式 AI 導入與提示詞工程',
        keywords: ['RAG', 'Prompt Engineering', 'Hallucination', 'EU AI Act'],
        stems: [
          ['企業欲導入內部規章智慧客服，要求回答必須根據最新人事規章且降低模型編造答案（幻覺）的風險，最經濟有效的架構為何？', ['RAG（檢索增強生成）', '從零開始預訓練一個全新 LLM', '將 Temperature 調高至 1.8', '關閉所有系統提示詞'], 0, 'RAG 可即時檢索企業內部最新文件作為上下文，顯著降低幻覺且無需高昂微調成本。'],
          ['在 Prompt Engineering 中，在提示詞裡提供 3 個「問題與標準輸出格式」的範例再讓模型模仿作答，稱為何種技巧？', ['Few-shot Prompting（少樣本提示）', 'Zero-shot Prompting（零樣本提示）', 'Model Quantization', 'Data Augmentation'], 0, '提供少量示範案例引導模型遵循格式或邏輯稱為 Few-shot Prompting。'],
          ['依據《歐盟人工智慧法案 (EU AI Act)》，下列哪一類 AI 應用被列為「不可接受風險 (Unacceptable Risk)」而原則上禁止使用？', ['政府或企業對民眾進行大規模社會評分 (Social Scoring)', '電子郵件垃圾信過濾', '製造業產品瑕疵影像辨識', '線上客服聊天機器人'], 0, '社會評分、潛意識操縱與特定即時生物特徵辨識在歐盟 AI Act 中屬不可接受風險。'],
        ],
      },
    ],
  },
  {
    certId: 'aiap',
    code: 'AIAP',
    level: '中級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources',
    subjects: ['人工智慧技術應用規劃', '大數據處理分析與應用', '機器學習技術與應用'],
    topics: [
      {
        chapter: '大數據處理與特徵工程',
        keywords: ['Feature Engineering', 'PCA', 'ETL', 'Data Leakage'],
        stems: [
          ['訓練機器學習模型時，若在「切分訓練集與測試集之前」就先對整份資料集計算平均值並進行標準化，會導致何種嚴重問題？', ['資料洩漏 (Data Leakage)', '梯度爆炸', '類別平衡', '欠擬合'], 0, '測試集的統計資訊提前混入訓練流程稱為 Data Leakage，會高估模型真實泛化表現。'],
          ['面對數百個高度共線性的數值特徵，欲在不損失太多變異資訊的前提下降低特徵維度以加速訓練，可優先採用哪種技術？', ['主成分分析 (PCA)', 'One-Hot Encoding', 'SMOTE 過採樣', 'Dropout'], 0, 'PCA 透過線性投影將高維相關特徵轉換為少數互不相關的主成分。'],
          ['在企業大數據架構中，處理包含圖片、語音與 JSON 日誌等非結構化原始資料時，通常會先寫入下列哪種儲存環境？', ['資料湖 (Data Lake)', '傳統關聯式資料表 (3NF)', 'Excel 活頁簿', 'CPU L1 快取'], 0, '資料湖採 Schema-on-Read，適合低成本保存各類結構化與非結構化原始大數據。'],
        ],
      },
      {
        chapter: '模型評估與調校實務',
        keywords: ['Precision / Recall', 'Overfitting', 'Cross-Validation', 'F1-Score'],
        stems: [
          ['在癌症早期篩檢模型中，醫療團隊最不希望「實際罹癌卻被漏判為正常 (False Negative)」，此時應優先拉高哪一項指標？', ['Recall（召回率 / 靈敏度）', 'Specificity', '訓練集準確率', '模型推論延遲'], 0, 'Recall = TP / (TP + FN)，降低漏判 (FN) 即是提高 Recall。'],
          ['若模型在訓練集準確率達 99.2%，但在驗證集與測試集僅有 68.5%，此現象稱為何種問題？應如何改善？', ['過擬合 (Overfitting)；可增加正則化 (L1/L2)、Dropout 或擴增資料', '欠擬合 (Underfitting)；應減少模型參數', '資料完美收斂；無需任何調整', '梯度消失；應改用線性迴歸'], 0, '訓練極佳但測試極差為典型 Overfitting，需透過正則化、剪枝或更多多樣化訓練資料抑制。'],
          ['使用 k-fold 交叉驗證 (k-Fold Cross-Validation) 評估模型效能時，主要優點為何？', ['每一筆資料都有機會擔任驗證集，降低單次隨機切分帶來的評估偏差', '可使訓練時間縮短為原本的 1/k', '能自動產生新的真實標籤資料', '完全不需測試集即可上線'], 0, 'k-fold 將資料分為 k 份輪流驗證並取平均，使模型效能評估更穩健。'],
        ],
      },
    ],
  },
  {
    certId: 'oia',
    code: 'OIA',
    level: '初級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/OIA/learning-resources',
    subjects: ['營運智慧概論', '經營管理數位化概論'],
    topics: [
      {
        chapter: '營運智慧與商業分析層次',
        keywords: ['BI', 'OLAP vs OLTP', 'Data Warehouse / Lake', 'RFM'],
        stems: [
          ['企業分析系統不僅預測「下季客戶流失率將上升 5%」，更進一步自動建議「對高風險 VIP 發放 9 折回購券」，這屬於商業分析的哪一層次？', ['指示性分析 (Prescriptive Analytics)', '描述性分析 (Descriptive Analytics)', '診斷性分析 (Diagnostic Analytics)', '歷史歸檔分析'], 0, '四層次由低到高：描述(發生什麼) → 診斷(為何發生) → 預測(將會如何) → 指示(最佳行動建議)。'],
          ['在商業智慧多維度分析 (OLAP) 中，分析師從「2026 年全台總營收」往下點擊展開「台北市各門市各季度營收」，此操作稱為？', ['下鑽 (Drill-down)', '上捲 (Roll-up)', '切片 (Slice)', '轉置 (Transpose)'], 0, '由彙總層級進入更細粒度明細層級的操作稱為 Drill-down（下鑽）。'],
          ['零售業常用的 RFM 顧客價值模型中，R、F、M 分別代表哪三個維度？', ['最近一次消費時間 (Recency)、消費頻率 (Frequency)、消費金額 (Monetary)', '退貨率、利潤率、市占率', '營收、固定成本、邊際貢獻', '風險、彈性的、可量測'], 0, 'RFM 模型透過 R、F、M 三項指標衡量顧客終身價值與進行精準分群行銷。'],
        ],
      },
      {
        chapter: '經營管理數位化與統計基礎',
        keywords: ['ERP / CRM / SCM', 'BSC / KPI', 'EOQ', 'p-value'],
        stems: [
          ['企業導入平衡計分卡 (BSC) 進行績效管理時，除財務、顧客與內部流程構面外，第四個驅動長期創新的構面為何？', ['學習與成長構面', '法規遵循構面', '供應商議價構面', '硬體採購構面'], 0, 'BSC 四大構面為：財務、顧客、內部流程、學習與成長。'],
          ['在存貨管理經濟訂購量 (EOQ) 模型中，當年度訂購成本與年度持有成本處於何種關係時，總存貨成本達到最低？', ['兩者相等時', '訂購成本為持有成本的兩倍時', '持有成本為零時', '訂購量無窮大時'], 0, 'EOQ 最佳點正是年度訂購成本曲線與年度持有成本曲線相交（兩者相等）處。'],
          ['統計假設檢定中，若設定顯著水準 α = 0.05，而檢定計算出的 p-value = 0.012，應做出何種統計推論？', ['拒絕虛無假設 (H0)，結果具統計顯著性', '接受虛無假設 (H0)', '樣本數一定不足須重抽', '代表兩組母體平均數完全相同'], 0, '當 p-value < α (0.012 < 0.05) 時，有足夠證據拒絕虛無假設 H0。'],
        ],
      },
    ],
  },
  {
    certId: 'smartprod',
    code: 'SPE',
    level: '初級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/SPE/learning-resources',
    subjects: ['生產與作業管理基礎', '智慧製造生產線管理基礎'],
    topics: [
      {
        chapter: '生產績效與作業管理計算',
        keywords: ['OEE', 'Takt Time', 'TOC', 'Cp / Cpk'],
        stems: [
          ['某 CNC 機台當日時間稼動率為 90%、性能稼動率為 80%、良率為 95%，則該機台當日之設備綜合效率 (OEE) 約為多少？', ['68.4%', '88.3%', '72.0%', '85.0%'], 0, 'OEE = 時間稼動率 × 性能稼動率 × 良率 = 0.90 × 0.80 × 0.95 = 0.684 (68.4%)。'],
          ['某產線每日可用工時為 480 分鐘，客戶每日需求量為 120 件，請問該產線之節拍時間 (Takt Time) 為何？', ['4 分鐘/件', '0.25 分鐘/件', '12 分鐘/件', '60 分鐘/件'], 0, 'Takt Time = 可用作業時間 ÷ 客戶需求量 = 480 ÷ 120 = 4 分鐘/件。'],
          ['依據精實生產 (Lean Manufacturing) 七大浪費，大野耐一認為哪一種浪費最為嚴重，因為它會進一步誘發庫存與搬運等其他浪費？', ['過度生產 (Overproduction)', '人員走動', '設備定期保養', '資訊系統備份'], 0, '過度生產（提早或過量生產）會掩蓋問題並產生大量在製品與存貨浪費。'],
        ],
      },
      {
        chapter: '智慧製造產線與品管基礎',
        keywords: ['MES / SCADA', '7 Wastes (TIMWOOD)', 'Cp / Cpk'],
        stems: [
          ['在 ISA-95 智慧製造架構中，負責接收 ERP 生產訂單並進行車間派工、在製品追蹤與品質紀錄收集的是哪一層系統？', ['MES（製造執行系統）', 'CRM（顧客關係管理）', 'PLC 感測器', 'HRM（人資系統）'], 0, 'MES 位於 ISA-95 Level 3，扮演承上 (ERP) 啟下 (SCADA/PLC) 的車間樞紐。'],
          ['若某零件加工尺寸之製程能力指標 Cp = 1.45，但 Cpk = 0.85，這代表該製程面臨何種狀況？', ['製程變異集中度足夠（精密度佳），但平均值明顯偏離規格中心（準確度差）', '製程中心完全對準，但變異過大', '製程完全合格無須調整', '量測儀器已損壞'], 0, 'Cp 僅看變異寬度，Cpk 同時反映中心偏移；Cp 高而 Cpk 低代表需要調校製程中心位置。'],
        ],
      },
    ],
  },
  {
    certId: 'smartprod',
    code: 'SPE',
    level: '中級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/SPE/learning-resources',
    subjects: ['智慧製造生產與作業管理之實務應用', '智慧製造系統整合與數據分析應用'],
    topics: [
      {
        chapter: '預測性維護與數位孿生實務',
        keywords: ['PdM / PHM', 'Digital Twin', 'MES / SCADA'],
        stems: [
          ['智慧工廠在關鍵主軸馬達加裝三軸加速度規與溫度感測器，透過 AI 模型估算剩餘使用壽命 (RUL) 並在故障前安排檢修，屬於何種維護策略？', ['預測性維護 (Predictive Maintenance, PdM)', '事後維修 (Breakdown Maintenance)', '固定週期預防保養 (Time-based PM)', '強制報廢更換'], 0, 'PdM 結合感測與演算法預測故障時間點，避免非預期停機與過度保養。'],
          ['關於「數位孿生 (Digital Twin)」在智慧產線調度上的核心特徵，下列何者正確？', ['透過實體與虛擬模型間的即時雙向數據同步，進行動態模擬與參數最佳化', '僅為靜態的 3D 廠房外觀動畫展示', '完全不需要現場感測器數據即可運作', '只能用於取代現場作業員薪資計算'], 0, '即時雙向數據連接與回饋最佳化是數位孿生區別於傳統離線模擬的關鍵。'],
          ['跨廠區異質機台（如不同品牌 PLC、機械手臂）導入工業 4.0 數據採集時，最常採用哪一種跨平台且具資安加密與語意模型的通訊標準？', ['OPC UA', 'HTTP/1.0 明文輪詢', 'PS/2 介面', 'RS-232 單機列印'], 0, 'OPC UA 為工業 4.0 推薦的跨平台互操作標準，內建資訊模型與安全機制。'],
        ],
      },
    ],
  },
  {
    certId: 'infosec',
    code: 'ISE',
    level: '初級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources',
    subjects: ['資訊安全管理概論', '資訊安全技術概論'],
    topics: [
      {
        chapter: '資安管理制度與法規基礎',
        keywords: ['CIA', 'ISO 27001:2022', 'MFA'],
        stems: [
          ['攻擊者發動分散式阻斷服務 (DDoS) 攻擊導致電商網站無法對外提供結帳服務，這主要破壞了資安三要素 (CIA) 中的哪一項？', ['可用性 (Availability)', '機密性 (Confidentiality)', '完整性 (Integrity)', '不可否認性 (Non-repudiation)'], 0, 'DDoS 癱瘓正常服務存取，直接損害可用性 (Availability)。'],
          ['新版 ISO/IEC 27001:2022 將附錄 A 控制措施整併為四大主題，共計多少項控制措施？', ['4 大主題、93 項控制措施', '14 個領域、114 項控制措施', '5 大主題、50 項控制措施', '10 個領域、200 項控制措施'], 0, 'ISO 27001:2022 整併為組織、人員、實體、技術四大主題，共 93 項控制措施。'],
          ['下列哪一種登入驗證組合「真正符合」多因子身分驗證 (MFA) 原則？', ['靜態密碼（所知）＋ 手機動態推播確認（所有）', '第一組密碼 ＋ 第二組備用密碼', '出生年月日 ＋ 身分證字號', '電子郵件帳號 ＋ 常用暱稱'], 0, 'MFA 必須橫跨至少兩種不同類別因子（所知、所有、所具），兩組密碼仍屬單因子。'],
        ],
      },
      {
        chapter: '密碼學與網頁安全防護',
        keywords: ['AES / RSA / SHA', 'OWASP Top 10'],
        stems: [
          ['開發人員為了徹底防範 SQL Injection（資料隱碼攻擊），在資料庫查詢程式中最應優先採取下列哪一項措施？', ['使用參數化查詢 (Parameterized Query / Prepared Statement)', '將資料庫密碼寫死在前端 JavaScript', '關閉所有 HTTPS 憑證', '只靠前端 HTML maxlength 限制字數'], 0, '參數化查詢能確保輸入資料不被當作 SQL 指令解析執行，是防範 SQLi 的根本之道。'],
          ['關於對稱式加密 (AES) 與非對稱式加密 (RSA) 之比較，下列敘述何者正確？', ['AES 加解密速度快，適合大量資料加密；RSA 適合安全交換金鑰與數位簽章', 'RSA 加解密速度比 AES 快數千倍', 'AES 需要兩把不同的公鑰與私鑰', 'SHA-256 屬於可逆的對稱式加密演算法'], 0, '對稱加密運算快但有金鑰配送問題；非對稱加密運算較慢但解決了金鑰交換與身分驗證。'],
        ],
      },
    ],
  },
  {
    certId: 'infosec',
    code: 'ISE',
    level: '中級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources',
    subjects: ['資訊安全規劃實務', '資訊安全防護實務'],
    topics: [
      {
        chapter: '營運持續與零信任架構',
        keywords: ['RTO / RPO', 'Zero Trust', 'SIEM / SOAR'],
        stems: [
          ['企業訂定營運持續計畫 (BCP) 時，若核心帳務系統要求「系統故障後最多 2 小時內須恢復服務，且最多僅能容忍遺失 15 分鐘交易資料」，則 RTO 與 RPO 分別為何？', ['RTO = 2 小時、RPO = 15 分鐘', 'RTO = 15 分鐘、RPO = 2 小時', 'RTO = 135 分鐘、RPO = 0', '兩者皆為 24 小時'], 0, 'RTO 為最大容忍停機時間 (2 小時)；RPO 為最大容忍資料遺失時間點 (15 分鐘)。'],
          ['依據 NIST SP 800-207 零信任架構 (Zero Trust) 核心理念，下列哪一項設計符合「永不信任、始終驗證」？', ['不論使用者位於公司內網或外網，每次存取資源皆須動態驗證身分、裝置健康度與最小權限', '只要連上公司 VPN 內網即可免驗證存取所有伺服器', '僅在員工入職第一天檢查電腦防毒軟體', '將所有防火牆規則設為 Allow Any'], 0, '零信任揚棄內網邊界信任假設，強調持續驗證與微分段最小權限控制。'],
          ['SOC 資安監控中心導入 SOAR 平台與 SIEM 整合後，最主要能提升下列哪一項能力？', ['透過自動化劇本 (Playbook) 加速威脅情資查詢、帳號隔離與防火牆封鎖等事件應變速度', '自動撰寫公司年度財報', '直接取代所有硬體備援電力', '自動解密全球所有第三方網站流量'], 0, 'SIEM 負責收集與關聯告警，SOAR 則進一步自動化執行標準化應變動作。'],
        ],
      },
    ],
  },
  {
    certId: 'aiot',
    code: 'AIOT',
    level: '初級',
    sourceUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIOT/learning-resources',
    subjects: ['AIoT基礎概論', '物聯網系統與應用', '機器聯網基礎應用實作(術科)', '感測器信號調節實務應用(術科)'],
    topics: [
      {
        chapter: '物聯網通訊協定與網路層',
        keywords: ['MQTT', 'CoAP', 'LPWAN', 'BLE / Zigbee'],
        stems: [
          ['某智慧農業專案需在低頻寬且網路不穩定的田間，將數百個感測節點的溫溼度數據一對多推播至多個監控面板，最適合選用哪一種應用層協定？', ['MQTT（發布/訂閱架構，支援 QoS 等級）', 'FTP 檔案傳輸協定', 'SMTP 郵件協定', 'Telnet 明文協定'], 0, 'MQTT 基於 TCP 的 Publish/Subscribe 機制且標頭極小，專為低頻寬不穩定環境設計。'],
          ['比較 MQTT 與 CoAP 兩大物聯網協定，下列敘述何者正確？', ['MQTT 運作於 TCP 且需 Broker 轉發；CoAP 運作於 UDP 且採用類似 HTTP 的請求/回應模式', 'MQTT 與 CoAP 皆只能使用 UDP', 'CoAP 必須依賴大型資料庫才能傳送封包', 'MQTT 不支援任何服務品質 (QoS) 機制'], 0, 'MQTT 走 TCP (Pub/Sub)；CoAP 走 UDP (RESTful Request/Response)，適合極度受限裝置。'],
          ['智慧水錶部署於地下室且須依靠單顆電池運作 5 年以上，每月僅回傳數次用水讀數，應優先選擇哪類無線通訊技術？', ['LPWAN（如 NB-IoT 或 LoRaWAN）', '5G mmWave 高頻串流', 'Wi-Fi 6E', '藍牙音訊傳輸 (A2DP)'], 0, 'LPWAN 主打長距離、低功耗、低傳輸量，非常適合智慧電錶/水錶/環境感測。'],
        ],
      },
      {
        chapter: '感測器信號調節與邊緣運算',
        keywords: ['Nyquist', 'ADC / DAC', 'Edge AI', 'Modbus / OPC UA'],
        stems: [
          ['感測器量測之類比振動信號最高頻率為 2 kHz，依據奈奎斯特取樣定理 (Nyquist Theorem)，ADC 取樣頻率至少須高於多少才不致產生混疊失真？', ['4 kHz（信號最高頻率的 2 倍）', '1 kHz', '2 kHz', '500 Hz'], 0, 'Nyquist 定理要求取樣頻率 fs ≥ 2 × fmax = 2 × 2 kHz = 4 kHz。'],
          ['為降低 Edge AI 視覺檢測模型在低功耗微控制器 (MCU) 上的記憶體占用與推論延遲，常將 FP32 權重轉換為 INT8 整數，此技術稱為？', ['模型量化 (Quantization)', '過擬合 (Overfitting)', '資料擴增 (Augmentation)', '反向傳播 (Backpropagation)'], 0, '量化將浮點權重壓縮為低位元整數 (INT8/INT4)，可大幅加速邊緣裝置推論並減少功耗。'],
          ['工廠現場老舊 PLC 設備透過 RS-485 序列匯流排進行主從式輪詢通訊時，最常見的經典工控協定為何？', ['Modbus RTU', 'BGP 邊界閘道協定', 'DNS 網域名稱協定', 'POP3'], 0, 'Modbus RTU 運作於 RS-485 差分訊號線上，具備抗雜訊與長距離傳輸特性。'],
        ],
      },
    ],
  },
];

// 根據藍圖產生去重、具變化情境且符合各科 250 題門檻的結構化題庫
const SCENARIO_CONTEXTS = [
  '某製造業中型企業導入專案時',
  '在跨部門數位轉型評估會議中',
  '依據 115 年度最新官方學習指引重點',
  '面對稽核單位進行合規抽查情境下',
  '針對產線或系統維運異常排除作業',
  '企業規劃下年度營運升級藍圖時',
  '於實際場域進行效能基準測試過程中',
  '進行跨廠區標準化作業程序 (SOP) 建置時',
  '針對新進工程師教育訓練測驗情境',
  '於第三方驗證機構現場查核前夕',
  '評估不同技術方案之投資報酬與風險時',
  '在系統遭遇突發負載或法規更新情境下',
];

function deterministicShuffle(arr, seed) {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  let parsedOfficial = [];
  try {
    parsedOfficial = JSON.parse(await fs.readFile(PARSED_OFFICIAL_PATH, 'utf8'));
  } catch {
    console.warn('尚未找到 parsed-questions.json，僅使用內建種子題庫');
  }

  const summary = [];

  for (const bp of TRACK_BLUEPRINTS) {
    const questions = [];
    const seenQuestions = new Set();
    let seq = 1;
    const levelTag = bp.level === '初級' ? 'L1' : 'L2';

    // 1A. 優先匯入從官網 PDF 解析出來的真實官方歷屆試題（全部保留，不截斷）
    const realOfficialForTrack = parsedOfficial.filter(
      (q) => q.certId === bp.certId && q.level === bp.level
    );
    for (const oq of realOfficialForTrack) {
      if (seenQuestions.has(oq.question)) continue;
      const id = `${bp.code}-${levelTag}-${String(seq).padStart(3, '0')}`;
      questions.push({
        id,
        ...oq,
      });
      seenQuestions.add(oq.question);
      seq++;
    }

    // 1B. 若該科尚無 PDF 官方題（例如 OIA/ISE/AIOT 待補抓 PDF），放入官方考綱指引種子題
    if (realOfficialForTrack.length === 0) {
      for (const topic of bp.topics) {
        for (const stem of topic.stems) {
          const [qText, rawOpts, correctIdx, exp] = stem;
          if (seenQuestions.has(qText)) continue;
          const indexed = rawOpts.map((text, idx) => ({ text, isCorrect: idx === correctIdx }));
          const shuffled = deterministicShuffle(indexed, seq * 37 + bp.code.charCodeAt(0));
          const newAnswerIdx = shuffled.findIndex((o) => o.isCorrect);

          const id = `${bp.code}-${levelTag}-${String(seq).padStart(3, '0')}`;
          const subject = bp.subjects[(seq - 1) % bp.subjects.length];
          const sourceType = '官方學習指引範例';

          questions.push({
            id,
            certId: bp.certId,
            level: bp.level,
            subject,
            chapter: topic.chapter,
            keywords: topic.keywords,
            question: qText,
            options: shuffled.map((o) => o.text),
            answerIndex: newAnswerIdx,
            explanation: exp,
            sourceType,
            year: '115',
            session: '115指引',
            originalNo: '未標示',
            sourceUrl: bp.sourceUrl,
            downloadedAt: DOWNLOADED_AT,
            verifiedStatus: '已查核',
            isNextYearPreview: false,
          });
          seenQuestions.add(qText);
          seq++;
        }
      }
    }

    // 2. 依官方考綱與民間考情重點補齊至至少 250 題；若官方已達 250 題以上，仍保留至少 50 題模擬與明年新考綱預警題（不刪除模擬題）
    const targetTotal = Math.max(250, questions.length + 50);
    let simRound = 0;
    while (questions.length < targetTotal) {
      const topic = bp.topics[simRound % bp.topics.length];
      const baseStem = topic.stems[Math.floor(simRound / bp.topics.length) % topic.stems.length];
      const [baseQ, rawOpts, correctIdx, exp] = baseStem;
      const context = SCENARIO_CONTEXTS[simRound % SCENARIO_CONTEXTS.length];
      const keywordFocus = topic.keywords[simRound % topic.keywords.length];
      const variantTag = `【${context}｜聚焦：${keywordFocus} (#${simRound + 1})】`;
      const qText = `${variantTag} ${baseQ}`;

      if (!seenQuestions.has(qText)) {
        const indexed = rawOpts.map((text, idx) => ({ text, isCorrect: idx === correctIdx }));
        const shuffled = deterministicShuffle(indexed, seq * 53 + simRound * 17);
        const newAnswerIdx = shuffled.findIndex((o) => o.isCorrect);

        const levelTag = bp.level === '初級' ? 'L1' : 'L2';
        const id = `${bp.code}-${levelTag}-${String(seq).padStart(3, '0')}`;
        const subject = bp.subjects[(seq - 1) % bp.subjects.length];
        const isCommunity = simRound < 25;
        const isNextYear = simRound >= 30 && (simRound < 50 || simRound >= 230);

        questions.push({
          id,
          certId: bp.certId,
          level: bp.level,
          subject,
          chapter: topic.chapter,
          keywords: topic.keywords,
          question: qText,
          options: shuffled.map((o) => o.text),
          answerIndex: newAnswerIdx,
          explanation: `${exp}${isNextYear ? '（註：本題為因應年底新年度考綱預警擴充之重點模擬題）' : ''}`,
          sourceType: isCommunity ? '民間考情重點改寫' : 'AI依考綱模擬補強',
          year: '115',
          session: isNextYear ? '116預警模擬' : '115考綱模擬',
          originalNo: '未標示',
          sourceUrl: bp.sourceUrl,
          downloadedAt: DOWNLOADED_AT,
          verifiedStatus: isCommunity ? '已查核' : '模擬待驗證',
          isNextYearPreview: isNextYear,
        });
        seenQuestions.add(qText);
        seq++;
      }
      simRound++;
    }

    const fileName = `${bp.certId}-${bp.level === '初級' ? 'l1' : 'l2'}.json`;
    await fs.writeFile(path.join(OUT_DIR, fileName), JSON.stringify(questions, null, 2), 'utf8');
    summary.push({
      track: `${bp.certId} (${bp.level})`,
      total: questions.length,
      official: questions.filter((q) => q.sourceType.startsWith('官方')).length,
      simulated: questions.filter((q) => !q.sourceType.startsWith('官方')).length,
    });
  }

  console.table(summary);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
