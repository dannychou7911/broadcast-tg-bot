# Broadcast Telegram Bot Constitution  
*(Spec Kit–Aligned Edition)*

---

## Core Principles（不可違反）

### I. Specification First
任何功能或變更 **MUST** 先有對應的 `spec.md`。  
未經規格定義的實作視為無效。

---

### II. Modular Design
系統 **MUST** 由可獨立理解、獨立測試的模組組成。

- 模組 **MUST** 有明確且單一的責任  
- 模組 **MUST** 透過定義良好的介面互動  
- **MUST NOT** 為了資料夾組織而建立無實質責任的模組  

---

### III. API First
所有對外能力 **MUST** 以 API 形式暴露。

- API **MUST** 明確版本化  
- 破壞性變更 **MUST** 透過版本升級處理  
- Consumer / Client **MUST NOT** 依賴內部實作細節  

---

### IV. Test First (Non-Negotiable)
所有可測的業務邏輯 **MUST** 在實作前有失敗的測試。

- 未被測試覆蓋的核心邏輯 **MUST NOT** 交付  
- 無法測試的設計視為設計缺陷  

---

### V. Observability Required
任何可部署的服務 **MUST** 是可觀測的。

- 系統 **MUST** 能提供足夠資訊以診斷錯誤與效能問題  
- 不可部署「無法定位問題來源」的服務  

---

### VI. Security First
安全性原則 **MUST** 貫穿所有設計與實作。

- **MUST NOT** 將敏感資訊寫入原始碼或版本控制  
- 所有外部輸入 **MUST** 經過驗證  
- 權限 **MUST** 遵循最小權限原則  

---

### VII. Terminal Execution Protocol
終端機指令執行 **MUST** 遵循可追蹤與可驗證原則。

- 執行指令前 **MUST** 確認當前工作目錄是否正確  
- 測試相關指令 **MUST** 以前景方式執行，確保使用者可見進度  
- 測試結果 **MUST** 暫存於適當位置，待使用者確認完成後再讀取結果  
- **MUST NOT** 在背景執行長時間測試而不告知使用者  

---

## Quality Gates（硬性門檻）

以下任一項不成立，**不得進入 implement 階段**：

- Spec / Plan / Tasks 任一不一致  
- 違反任一 Core Principle  
- 核心邏輯未通過測試  

---

## Governance（規則如何變更）

- 本憲法 **優先於** spec、plan、tasks 與其他開發慣例  
- 憲法變更 **MUST** 透過 PR  
- 任何變更 **MUST** 說明影響的文件與既有實作  
- 憲法版本遵循 Semantic Versioning  

---

**Version**: 1.1.0  
**Ratified**: 2025-12-23  
**Last Amended**: 2026-01-02
