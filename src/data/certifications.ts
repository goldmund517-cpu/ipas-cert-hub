import { CertificationConfig } from '../types';

export const CERTIFICATIONS: CertificationConfig[] = [
  {
    id: 'netzero',
    officialCode: 'NZ',
    name: '淨零碳規劃管理師',
    shortName: '淨零碳排',
    category: '跨領域',
    tagline: '溫室氣體盤查、ISO 14064/14067、CBAM 與企業減碳路徑實務',
    themeColor: '#059669',
    themeBgSoft: 'bg-emerald-50',
    themeBorder: 'border-emerald-200',
    themeText: 'text-emerald-700',
    themeBadge: 'bg-emerald-600 text-white',
    portalUrl: 'https://ipd.nat.gov.tw/ipas/certification/NZ/news',
    learningResourcesUrl: 'https://ipd.nat.gov.tw/ipas/certification/NZ/learning-resources',
    levels: [
      {
        level: '初級',
        available: true,
        subjects: ['淨零碳規劃管理基礎概論', '溫室氣體盤查規範與程序概要'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
      {
        level: '中級',
        available: true,
        subjects: ['節能減碳技術實務', '碳管理制度實務'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
    ],
    officialLinks: [
      {
        label: '115年度淨零碳規劃管理師簡章 (初、中級)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification/NZ/115%E5%B9%B4%E5%BA%A6%E6%B7%A8%E9%9B%B6%E7%A2%B3%E8%A6%8F%E5%8A%83%E7%AE%A1%E7%90%86%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E7%B0%A1%E7%AB%A0(%E5%88%9D%E3%80%81%E4%B8%AD%E7%B4%9A)_0410_20260410153528.pdf',
        type: 'brochure',
      },
      {
        label: '官方學習資源與歷屆公告試題專區 (115-1~3)',
        url: 'https://ipd.nat.gov.tw/ipas/certification/NZ/learning-resources',
        type: 'past-exam',
      },
      {
        label: '中級學習指引勘誤表 (2026.03)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification_resource/ca7c798fe06a4ec8a97d5b72cd741963/iPAS%E6%B7%A8%E9%9B%B6%E7%A2%B3%E8%A6%8F%E5%8A%83%E7%AE%A1%E7%90%86%E5%B8%AB%EF%BC%88%E4%B8%AD%E7%B4%9A%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%EF%BC%89%E5%AD%B8%E7%BF%92%E6%8C%87%E5%BC%95%E5%8B%98%E8%AA%A4%E8%A1%A8_20260327151611.pdf',
        type: 'errata',
      },
    ],
    studyHighlights: [
      {
        title: '溫室氣體盤查與碳足跡計算核心公式',
        points: [
          '碳排放量 (kgCO2e) = 活動數據 × 排放係數 × 全球暖化潛勢 (GWP)',
          '組織型盤查：ISO 14064-1（邊界設定、範疇 1/2/3、顯著性評估）',
          '產品碳足跡：ISO 14067（搖籃到大門 Cradle-to-Gate vs. 搖籃到墳墓 Cradle-to-Grave）',
        ],
      },
      {
        title: '政策法規與國際機制必考重點',
        points: [
          '台灣《氣候變遷因應法》碳費徵收對象、自主減量計畫與優惠費率',
          '歐盟 CBAM（碳邊境調整機制）過渡期申報與 2026 正式憑證義務',
          'SBTi 科學基礎減碳目標與 RE100 再生能源憑證 (T-REC) 對應關係',
        ],
      },
    ],
    confusedPairs: [
      {
        termA: 'ISO 14064-1 (組織型溫室氣體盤查)',
        termB: 'ISO 14067 (產品碳足跡)',
        difference: '14064-1 算的是「整間公司／廠區」一年的總排放；14067 算的是「單一產品」生命週期的排放量。',
      },
      {
        termA: '碳中和 (Carbon Neutrality / ISO 14068-1)',
        termB: '淨零排放 (Net Zero)',
        difference: '碳中和可透過大量購買碳權抵換達成（可單指 CO2）；淨零強調先大幅實質減量（通常達 90% 以上），剩餘極少量才用碳移除（CDR）中和，且涵蓋所有溫室氣體。',
      },
    ],
  },
  {
    id: 'aiap',
    officialCode: 'AIAP',
    name: 'AI應用規劃師',
    shortName: 'AI 應用規劃',
    category: '跨領域',
    tagline: '人工智慧基礎、生成式 AI 導入規劃、大數據處理與機器學習應用',
    themeColor: '#4F46E5',
    themeBgSoft: 'bg-indigo-50',
    themeBorder: 'border-indigo-200',
    themeText: 'text-indigo-700',
    themeBadge: 'bg-indigo-600 text-white',
    portalUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIAP/news',
    learningResourcesUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources',
    levels: [
      {
        level: '初級',
        available: true,
        subjects: ['人工智慧基礎概論', '生成式AI應用與規劃'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
      {
        level: '中級',
        available: true,
        subjects: ['人工智慧技術應用規劃', '大數據處理分析與應用', '機器學習技術與應用'],
        passingRule: '考科1＋考科2（數據分析方向）或考科1＋考科3（機器學習方向）平均達 70 分且單科不低於 60 分。',
        targetQuestionCount: 250,
      },
    ],
    officialLinks: [
      {
        label: '115年度AI應用規劃師簡章 (初、中級)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification/AIAP/115%E5%B9%B4%E5%BA%A6AI%E6%87%89%E7%94%A8%E8%A6%8F%E5%8A%83%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E7%B0%A1%E7%AB%A0(%E5%88%9D%E3%80%81%E4%B8%AD%E7%B4%9A)_0410_20260410115646_20260901165208.pdf',
        type: 'brochure',
      },
      {
        label: '官方學習資源與歷屆試題 (115-1~4)',
        url: 'https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources',
        type: 'past-exam',
      },
      {
        label: '中級學習指引勘誤表 (115.04)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification_resource/bf93f438f7be48d295c1b40a34d79f3d/AI%E6%87%89%E7%94%A8%E8%A6%8F%E5%8A%83%E5%B8%AB(%E4%B8%AD%E7%B4%9A)_%E5%AD%B8%E7%BF%92%E6%8C%87%E5%BC%95%E5%8B%98%E8%AA%A4%E8%A1%A8_1150410_20260410150331.pdf',
        type: 'errata',
      },
    ],
    studyHighlights: [
      {
        title: '生成式 AI 與企業導入關鍵架構',
        points: [
          'Prompt Engineering（Zero-shot / Few-shot / Chain-of-Thought）適用情境',
          'RAG（檢索增強生成）vs. Fine-tuning（微調）在企業知識庫導入的成本與即時性比較',
          'AI 治理與風險：幻覺（Hallucination）、資料隱私、歐盟 AI Act 風險分級與台灣 AI 基本法原則',
        ],
      },
      {
        title: '機器學習與模型評估指標（中級必考）',
        points: [
          '監督式、非監督式與強化學習演算法選擇（決策樹、隨機森林、K-means、PCA）',
          '混淆矩陣：Precision（精確率）、Recall（召回率）、F1-Score、ROC-AUC 判讀',
          'Overfitting（過擬合）成因與解法：Regularization（L1/L2）、Dropout、Cross-Validation',
        ],
      },
    ],
    confusedPairs: [
      {
        termA: 'RAG (檢索增強生成)',
        termB: 'Fine-tuning (模型微調)',
        difference: 'RAG 不改動模型權重，透過外部向量資料庫即時補充最新知識並降低幻覺；Fine-tuning 則是重新訓練調整權重，適合改變回答風格或特定領域格式，但知識更新成本高。',
      },
      {
        termA: 'Precision (精確率)',
        termB: 'Recall (召回率)',
        difference: 'Precision 看「預測為正裡面有多少是真的正」（寧缺勿濫，如垃圾郵件過濾）；Recall 看「實際為正裡面抓到了多少」（寧錯殺不放過，如癌症篩檢／詐欺偵測）。',
      },
    ],
  },
  {
    id: 'oia',
    officialCode: 'OIA',
    name: '營運智慧分析師',
    shortName: '營運智慧 (OIA)',
    category: '資訊類',
    tagline: '營運智慧概論、商業智慧 BI 決策與經營管理數位化轉型',
    themeColor: '#0284C7',
    themeBgSoft: 'bg-sky-50',
    themeBorder: 'border-sky-200',
    themeText: 'text-sky-700',
    themeBadge: 'bg-sky-600 text-white',
    portalUrl: 'https://ipd.nat.gov.tw/ipas/certification/OIA/news',
    learningResourcesUrl: 'https://ipd.nat.gov.tw/ipas/certification/OIA/learning-resources',
    levels: [
      {
        level: '初級',
        available: true,
        subjects: ['營運智慧概論', '經營管理數位化概論'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
      {
        level: '中級',
        available: false,
        note: 'iPAS 官方目前僅設立「初級」營運智慧分析師能力鑑定，尚未開設中級。',
        subjects: [],
        passingRule: '官方尚未開設中級',
        targetQuestionCount: 0,
      },
    ],
    officialLinks: [
      {
        label: '115年度營運智慧分析師簡章 (初級)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification/OIA/115%E5%B9%B4%E5%BA%A6%E7%87%9F%E9%81%8B%E6%99%BA%E6%85%A7%E5%88%86%E6%9E%90%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E7%B0%A1%E7%AB%A0(%E5%88%9D%E7%B4%9A)_1150410_20260410115359.pdf',
        type: 'brochure',
      },
      {
        label: '官方學習資源與 115-2 公告試題',
        url: 'https://ipd.nat.gov.tw/ipas/certification/OIA/learning-resources',
        type: 'past-exam',
      },
    ],
    studyHighlights: [
      {
        title: '營運智慧與商業分析四層次',
        points: [
          '描述性分析 (Descriptive) → 診斷性分析 (Diagnostic) → 預測性分析 (Predictive) → 指示性分析 (Prescriptive)',
          '資料倉儲 (Data Warehouse) vs. 資料湖 (Data Lake) 與 ETL/ELT 流程設計',
          'KPI 指標樹、平衡計分卡 (BSC) 與營運儀表板視覺化設計原則',
        ],
      },
      {
        title: '經營管理數位化核心系統',
        points: [
          'ERP（企業資源規劃）、CRM（顧客關係管理）、SCM（供應鏈管理）、MES（製造執行系統）整合邏輯',
          '精實管理 (Lean) 與作業管理基礎：EOQ 經濟訂購量、安全存量、瓶頸站 (TOC) 分析',
        ],
      },
    ],
    confusedPairs: [
      {
        termA: 'OLTP (線上交易處理)',
        termB: 'OLAP (線上分析處理)',
        difference: 'OLTP 負責日常即時交易寫入（如 POS 結帳、ERP 訂單），強調高併發與 ACID；OLAP 負責多維度歷史資料查詢與商業智慧分析（如切片 Slice、切塊 Dice、鑽取 Drill-down）。',
      },
      {
        termA: 'ETL (擷取-轉換-載入)',
        termB: 'ELT (擷取-載入-轉換)',
        difference: 'ETL 先在中間層清洗轉換再入倉儲，適合結構化傳統 BI；ELT 先將原始資料載入雲端資料湖或高效倉儲後再依需求轉換，適合巨量非結構化資料。',
      },
    ],
  },
  {
    id: 'smartprod',
    officialCode: 'SPE',
    name: '智慧生產工程師',
    shortName: '智慧生產',
    category: '智慧機械類',
    tagline: '生產與作業管理、智慧製造產線、設備聯網與工業 4.0 實務',
    themeColor: '#EA580C',
    themeBgSoft: 'bg-orange-50',
    themeBorder: 'border-orange-200',
    themeText: 'text-orange-700',
    themeBadge: 'bg-orange-600 text-white',
    portalUrl: 'https://ipd.nat.gov.tw/ipas/certification/SPE/news',
    learningResourcesUrl: 'https://ipd.nat.gov.tw/ipas/certification/SPE/learning-resources',
    levels: [
      {
        level: '初級',
        available: true,
        subjects: ['生產與作業管理基礎', '智慧製造生產線管理基礎'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
      {
        level: '中級',
        available: true,
        subjects: ['智慧製造生產與作業管理之實務應用', '智慧製造之設備與製程管理之實務應用'],
        passingRule: '同時報考所有考科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
    ],
    officialLinks: [
      {
        label: '115年度智慧生產工程師簡章 (初、中級)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification/SPE/115%E5%B9%B4%E5%BA%A6%E6%99%BA%E6%85%A7%E7%94%9F%E7%94%A2%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E7%B0%A1%E7%AB%A0(%E5%88%9D%E3%80%81%E4%B8%AD%E7%B4%9A)_0410_20260410140735.pdf',
        type: 'brochure',
      },
      {
        label: '官方學習資源與 115 年公告試題',
        url: 'https://ipd.nat.gov.tw/ipas/certification/SPE/learning-resources',
        type: 'past-exam',
      },
    ],
    studyHighlights: [
      {
        title: '產線績效與品管計算（高頻必考）',
        points: [
          'OEE（設備綜合效率）= 時間稼動率 × 性能稼動率 × 良率',
          '製程能力指標 Cp（精密度）與 Cpk（準確度＋精密度）判讀（Cpk ≥ 1.33 為佳）',
          '產線平衡率、節拍時間 (Takt Time) 與週期時間 (Cycle Time) 計算',
        ],
      },
      {
        title: '工業 4.0 系統分層與智慧維護',
        points: [
          'ISA-95 五層架構（現場感測 Level 0/1 → SCADA Level 2 → MES Level 3 → ERP Level 4）',
          '預防保養 (PM) vs. 預測性維護 (PdM / PHM) 與數位孿生 (Digital Twin)',
        ],
      },
    ],
    confusedPairs: [
      {
        termA: 'Cp (製程能力指數)',
        termB: 'Cpk (製程能力綜合指數)',
        difference: 'Cp 只看變異寬度（精密度），不管平均值有沒有偏離規格中心；Cpk 同時考量變異寬度與中心偏移（準確度），永遠 ≤ Cp。',
      },
      {
        termA: 'MES (製造執行系統)',
        termB: 'ERP (企業資源規劃)',
        difference: 'ERP 管企業層級的財務、採購、訂單與庫存；MES 管車間現場的派工、追蹤、品質收集與設備狀態，是連接 ERP 與現場機台的橋樑。',
      },
    ],
  },
  {
    id: 'infosec',
    officialCode: 'ISE',
    name: '資訊安全工程師',
    shortName: '資訊安全',
    category: '資訊類',
    tagline: '資安管理制度 ISO 27001、網路防禦、滲透測試、密碼學與 OWASP 實務',
    themeColor: '#DC2626',
    themeBgSoft: 'bg-rose-50',
    themeBorder: 'border-rose-200',
    themeText: 'text-rose-700',
    themeBadge: 'bg-rose-600 text-white',
    portalUrl: 'https://ipd.nat.gov.tw/ipas/certification/ISE/news',
    learningResourcesUrl: 'https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources',
    levels: [
      {
        level: '初級',
        available: true,
        subjects: ['資訊安全管理概論', '資訊安全技術概論'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
      {
        level: '中級',
        available: true,
        subjects: ['資訊安全規劃實務', '資訊安全防護實務'],
        passingRule: '同時報考兩科總平均達 70 分且單科不低於 60 分；分科報考單科須達 70 分。',
        targetQuestionCount: 250,
      },
    ],
    officialLinks: [
      {
        label: '115年度資訊安全工程師簡章 (初、中級)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification/ISE/115%E5%B9%B4%E5%BA%A6%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E7%B0%A1%E7%AB%A0(%E5%88%9D%E3%80%81%E4%B8%AD%E7%B4%9A)_1150410_20260410115218.pdf',
        type: 'brochure',
      },
      {
        label: '官方學習資源與 115-2 初/中級公告試題',
        url: 'https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources',
        type: 'past-exam',
      },
    ],
    studyHighlights: [
      {
        title: '資安治理、法規與營運持續',
        points: [
          'CIA 三要素（機密性、完整性、可用性）與 AAA（身分驗證、授權、紀錄稽核）',
          'ISO/IEC 27001:2022 四大控制主題（組織、人員、實體、技術，共 93 項控制措施）',
          '營運持續計畫 (BCP)：RTO（復原時間目標）與 RPO（復原點目標）差異',
        ],
      },
      {
        title: '技術防禦與常見攻擊手法',
        points: [
          'OWASP Top 10：Broken Access Control、SQL Injection、XSS、SSRF 防護機制',
          '對稱式加密（AES）vs. 非對稱式加密（RSA/ECC）vs. 雜湊（SHA-256）與數位簽章流程',
          '零信任架構 (Zero Trust) 核心原則：永不信任、始終驗證、最小權限',
        ],
      },
    ],
    confusedPairs: [
      {
        termA: 'RTO (復原時間目標)',
        termB: 'RPO (復原點目標)',
        difference: 'RTO 是「系統中斷後最多能容忍停機多久」（時間長度）；RPO 是「發生災難時最多能容忍遺失多少資料」（備份頻率）。',
      },
      {
        termA: '非對稱加密 (傳送機密資料)',
        termB: '數位簽章 (驗證身分與不可否認性)',
        difference: '加密資料用「接收方公鑰加密、接收方私鑰解密」；數位簽章用「發送方私鑰簽章、發送方公鑰驗證」。',
      },
    ],
  },
  {
    id: 'aiot',
    officialCode: 'AIOT',
    name: 'AIoT應用工程師',
    shortName: 'AIoT 應用',
    category: '電子通訊類',
    tagline: 'AIoT 基礎概論、物聯網通訊協定、邊緣運算與感測器實務整合',
    themeColor: '#0D9488',
    themeBgSoft: 'bg-teal-50',
    themeBorder: 'border-teal-200',
    themeText: 'text-teal-700',
    themeBadge: 'bg-teal-600 text-white',
    portalUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIOT/news',
    learningResourcesUrl: 'https://ipd.nat.gov.tw/ipas/certification/AIOT/learning-resources',
    levels: [
      {
        level: '初級',
        available: true,
        subjects: ['AIoT基礎概論', '物聯網系統與應用', '機器聯網基礎應用實作(術科)', '感測器信號調節實務應用(術科)'],
        passingRule: '學科兩科平均達 70 分且單科不低於 60 分；另含術科實作評量（依簡章規定）。',
        targetQuestionCount: 250,
      },
      {
        level: '中級',
        available: false,
        note: 'iPAS 官方目前僅設立「初級」AIoT 應用工程師（整合原物聯網／工控資安／感知系統），尚未開設中級。',
        subjects: [],
        passingRule: '官方尚未開設中級',
        targetQuestionCount: 0,
      },
    ],
    officialLinks: [
      {
        label: '115年度AIoT應用工程師簡章 (初級)',
        url: 'https://www.ipas.org.tw/api/proxy/uploads/certification/AIOT/115%E5%B9%B4%E5%BA%A6AIoT%E6%87%89%E7%94%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E7%B0%A1%E7%AB%A0(%E5%88%9D%E7%B4%9A)_1150410_20260410114755.pdf',
        type: 'brochure',
      },
      {
        label: '官方學習資源與 115-2 學科公告試題',
        url: 'https://ipd.nat.gov.tw/ipas/certification/AIOT/learning-resources',
        type: 'past-exam',
      },
    ],
    studyHighlights: [
      {
        title: '物聯網三層架構與通訊協定比較',
        points: [
          '感知層（感測器、RFID、ADC）→ 網路層（MQTT、CoAP、LoRaWAN、NB-IoT、BLE）→ 應用層',
          'MQTT（基於 TCP、Publish/Subscribe、QoS 0/1/2）vs. CoAP（基於 UDP、RESTful、低功耗）',
          '工控協定：Modbus RTU/TCP、OPC UA 跨平台語意互操作',
        ],
      },
      {
        title: '邊緣運算 (Edge AI) 與信號處理',
        points: [
          '類比轉數位 (ADC)：取樣定理 (Nyquist Theorem)、量化誤差、濾波器（低通／高通）',
          'Edge AI 推論優化：模型量化 (Quantization)、剪枝 (Pruning) 降低 MCU/NPU 延遲與功耗',
        ],
      },
    ],
    confusedPairs: [
      {
        termA: 'MQTT (發布/訂閱模式)',
        termB: 'CoAP (請求/回應模式)',
        difference: 'MQTT 走 TCP、需要 Broker 中介，適合穩定連線與多對多訊息推播；CoAP 走 UDP、無須 Broker，封包極小，適合超低功耗受限裝置。',
      },
      {
        termA: 'Edge Computing (邊緣運算)',
        termB: 'Cloud Computing (雲端運算)',
        difference: '邊緣運算在靠近感測器端即時處理（低延遲、省頻寬、保隱私）；雲端運算適合大規模跨廠區歷史資料訓練與長期儲存。',
      },
    ],
  },
];

export const CERT_MAP = Object.fromEntries(CERTIFICATIONS.map((c) => [c.id, c])) as Record<
  CertificationConfig['id'],
  CertificationConfig
>;
