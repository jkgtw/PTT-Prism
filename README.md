# PTT-Prism
PTT Prism 是一款 PTT 網頁版的閱讀增強工具箱腳本。

將 PTT 推文樓層、作者與推文辨識、ID／標題搜尋、圖片收合、imgur／X(Twitter)／meee／YouTube 媒體預覽，以及公開發文／推文 IP 的國家旗幟整合為一套 Userscript。

## 功能介紹

### 📝 推文閱讀增強

- **推文樓層顯示**：自動為每則推文標示樓層，滑鼠移至樓層時可查看推、噓、箭頭的個別累計數量。
- **原 PO 推文高亮**：自動辨識文章作者的推文，使用不同背景顏色標示，方便辨認原作者回覆。
- **相同 ID 推文高亮**：點擊推文 ID 或推文內容，即可選取並高亮該使用者的所有推文；再次點擊可取消選取。
- **動態推文支援**：自動處理新載入的推文，持續更新樓層、作者辨識與其他增強功能。

### 🔎 作者與文章快速搜尋

- **點擊作者 ID**：顯示搜尋選單，可快速查詢該使用者在目前看板、PTT 全站（ALLPOST）及 Google 的相關內容。
- **點擊推文 ID**：提供相同搜尋功能，快速查找特定使用者的歷史文章。
- **點擊文章標題**：使用 PTT 同主題搜尋功能，快速尋找相關討論串。
- **快捷操作**：支援 Ctrl／Command 搭配點擊，在新分頁開啟相關搜尋結果。

### 🖼️ 圖片與影音預覽

- **Imgur 圖片支援**：自動嵌入 Imgur 圖片，並修正部分圖片無法正常預覽的問題。
- **Imgur GIF／GIFV 優化**：支援使用 MP4 格式播放動圖，減少不必要的流量消耗。
- **Imgur 相簿預覽**：支援相簿圖片載入，可設定初次顯示數量，並按需展開剩餘圖片。
- **X（Twitter）圖片預覽**：自動辨識並嵌入 X／Twitter 圖片連結。
- **meee 圖片預覽**：支援 meee.com.tw 圖片連結的自動嵌入。
- **YouTube 影片嵌入**：直接在文章中顯示 YouTube 影片播放器，支援一般影片、Shorts 與直播連結。
- **其他媒體支援**：支援常見圖片格式，以及 MP4、WebM、Ogg 影片。
- **圖片點擊收合**：點擊圖片即可收合，並以簡潔的佔位按鈕替代；再次點擊即可展開。
- **延遲載入（Lazy Loading）**：圖片與影音預覽接近可視區域時才開始載入，降低不必要的資源使用。
- **PTT 終端機閱讀模式**：支援 `term.ptt.cc` 輕鬆閱讀模式中的部分媒體嵌入功能。

### 🌍 IP 國家旗幟與地理資訊

- **發文 IP 國旗**：自動辨識文章底部公開的發文 IP，顯示所屬國家／地區的 Emoji 國旗。
- **推文 IP 國旗**：支援顯示公開推文 IP 的國旗；未公開 IP 的推文不會額外顯示標記。
- **IPv4／IPv6 支援**：同時辨識兩種 IP 地址格式。
- **IPinfo 快速查詢**：點擊 IP 地址，即可在新分頁開啟對應的 IPinfo 詳細資訊頁面。
- **IPinfo Lite API 整合**：可自行設定免費 Token，優先使用 IPinfo Lite 查詢國家／地區資訊。
- **免 Token 查詢**：未設定 IPinfo Token 時，自動使用 Free IP API，必要時使用備援服務。
- **智慧並行查詢**：支援多筆 IP 同時查詢，並優先處理目前可視區域附近的推文。
- **查詢結果快取**：相同 IP 不重複查詢，成功結果預設快取 30 天，減少 API 請求。
- **查詢失敗手動重試**：API 查詢失敗時顯示 🌐 圖示，點擊即可重新查詢，並遵守服務端的頻率限制。
- **國旗位置自訂**：可選擇將國旗顯示於 IP 地址左側或右側。
- **國家資訊提示**：滑鼠移至國旗時，可查看國家／地區、IP 及資料來源等相關資訊。

### ⚙️ 介面與使用體驗優化

- **頂部導覽列自動淡化**：向下捲動文章時降低頂部導覽列的不透明度，滑鼠移入後恢復顯示。
- **隱藏底部導覽列**：移除文章下方的導覽操作區域，讓閱讀畫面更簡潔。
- **隱藏頁尾提示**：可選擇移除 PTT 頁面底部的提示訊息。
- **低調文字顯示**：自動解除部分低調文字的隱藏樣式，減少額外操作。
- **自動確認年齡限制**：可選擇自動通過 PTT 的 18 歲確認頁面。
- **推文自動更新**：可自行啟用文章推文輪詢功能。
- **繁體中文設定註解**：主要功能均可透過腳本開頭的 `CONFIG` 調整，並附有繁體中文說明。

> **注意事項**
>
> - PTT Prism 主要針對 `www.ptt.cc` 網頁版設計；`term.ptt.cc` 僅支援部分媒體預覽功能。
> - IP 國旗依第三方地理位置資料庫判定，不代表使用者的真實位置或國籍。
> - 部分媒體預覽可能受來源網站的存取限制、跨網域政策或 API 變動影響。
> - 所有功能均可依腳本內的設定參數調整，部分功能預設為停用。


## 設定 IPinfo Lite（建議）

1. 到 [IPinfo Lite 官方頁](https://ipinfo.io/lite) 免費註冊，至 [IPinfo Lite 控制台](https://ipinfo.io/dashboard/lite) 取得 Token。
2. **方法 A（推薦）**：在 Tampermonkey／Violentmonkey 的 PTT Prism 腳本選單中選取「設定／清除 IPinfo Lite Token」，貼上 Token，確定後重新整理。Token 存在本機腳本管理器，不須改原始碼。
3. **方法 B**：在腳本開頭的 `CONFIG` 設定填入 `ipInfoToken: '你的Token'` 並儲存。**切勿把已填 Token 的原始碼上傳 GitHub 或分享他人。**
4. **沒有 Token**：保持空白即可，腳本自動沿用 Free IP API。若兩種方式都有設定，選單儲存的非空 Token 優先於程式碼中的值。要切回 Free IP API，請清除選單中的 Token，並確認 `CONFIG.ipInfoToken` 為空字串。

> IPinfo Lite 免費版僅包含**國家／地區、洲別與 ASN**，不提供城市、精確座標等進階資訊。IP 超連結開啟的是 IPinfo 查詢網站，不等同於 Lite API 的資料欄位。Lite 公開使用需要標示資料來源；為避免影響 PTT 閱讀，腳本不會在文章右下角另行顯示署名文字。使用 IPinfo Lite 的查詢結果會在國旗提示資訊中標示來源與官方網站，且本 README 的「原作、資料來源與授權注意事項」保留正式署名連結。

## 設定參數（主要 IP 功能）

所有參數均位於腳本開頭 `const CONFIG = Object.freeze({ ... })`，每一項均有註解。

| 設定項目                        | 預設值    | 說明                                              |
| ------------------------------- | --------- | ------------------------------------------------- |
| `showIPFlags`                   | `true`    | 是否啟用 IP 國旗／IP 連結模組                     |
| `ipFlagLinkEnabled`             | `true`    | IP 文字可否點擊開啟 IPinfo                        |
| `ipInfoToken`                   | `''`      | IPinfo Lite Token（亦可用腳本選單保存）           |
| `ipInfoRequestIntervalMs`       | `70`      | IPinfo Lite 兩次請求的最短啟動間隔，毫秒          |
| `ipFlagPosition`                | `'after'` | 國旗放在 IP 右側（`after`）或左側（`before`）     |
| `ipFlagCacheDays`               | `30`      | 成功查詢資料保留天數                              |
| `ipFlagMaxCacheEntries`         | `3000`    | 最多保存幾筆成功查詢結果                          |
| `ipFlagRequestIntervalMs`       | `150`     | Free IP API 最短請求啟動間隔，毫秒                |
| `ipFlagMaxConcurrent`           | `4`       | 最多同時進行的查詢數（兩種服務皆適用）            |
| `ipFlagMaxRequestsPer10Seconds` | `8`       | Free IP API 每 10 秒上限                          |
| `ipFlagMaxRequestsPerMinute`    | `48`      | Free IP API 每分鐘上限                            |
| `ipFlagPrefetchDistancePx`      | `2200`    | 可視區域前後預先查詢距離，像素                    |
| `ipFlagPrefetchAll`             | `false`   | 是否提前查詢文章內所有公開 IP                     |
| `ipFlagFallback`                | `true`    | Free IP API 失敗時是否使用備援（不繞過 403／429） |
| `ipFlagRetryOnClick`            | `true`    | 是否允許點擊失敗 🌐 重試                           |

## 隱私與安全

- 只處理 PTT 網頁上**已公開顯示的 IP**。不會推測被隱藏的推文 IP，也不會取得帳號密碼。
- 查詢地理位置時會將 IP 傳送至第三方 API：有 Token 用 IPinfo Lite，沒有則用 Free IP API（可依情況使用 ipwho.is 備援）。
- 提供給 IPinfo 的 Token 使用 HTTPS Bearer Header，不會被加入查詢 URL；Token 仍可在**本機瀏覽器／Userscript 管理器**中存取，因此只應安裝自己信任的程式碼，不應將 Token 貼進公開儲存庫。
- IPinfo 詳細頁開在新分頁，使用 `noopener noreferrer` 與 `no-referrer`。
- IP 國旗代表 **IP 地理資料庫結果**，不等於發文者的國籍、身分或真實位置；VPN、Proxy、共享網路與動態 IP 均可能影響判定。
- 媒體預覽會依文章連結向 Imgur、X/Twitter、meee、YouTube 或圖片網站發出請求。

## 原作、資料來源

- **PTT Long Change**：Lalong — https://greasyfork.org/zh-TW/scripts/33714-ptt-long-change
- **PTT Imgur Fix**：eight04 — https://github.com/eight04/ptt-imgur-fix
- **IPinfo Lite**：IP data powered by [IPinfo](https://ipinfo.io/)
- **Free IP API**：https://freeipapi.com/
