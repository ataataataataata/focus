# Focus — Ders Çalışma ve Odak Uygulaması: Ürün ve Teknik Plan

> Uygulamanın adı **"Focus"**. Arayüz tamamen **İngilizce** (K36). Bu doküman ürünün **tek doğru kaynağıdır**.
> Tasarım ayrıntıları `docs/DESIGN.md` dosyasındadır.
> Bir karar değişirse önce **Karar Kaydı** (bölüm 2) güncellenir, sonra kod.

---

## 1. Vizyon ve ilkeler

Üniversite öğrencileri için dikkat dağıtıcıları yakalayan ama **çalışmayı asla engellemeyen**, ücretsiz, siyah temalı bir odak uygulaması. Kullanıcı ne kadar ve ne kadar dikkatli çalıştığını **dürüstçe** görür.

1. **Sade:** Her özellik yerini hak etmeli. Şüphedeysen ekleme.
2. **Dürüst:** Kayıtlar değiştirilemez. Uygulama yorum yapmaz, sadece gerçeği gösterir.
3. **Dengeli:** Kazara hatayı affeder (uyarı süresi), bilerek kaçmayı cezalandırır (süre silinir).
4. **Çalışmaya dokunma:** PDF, YouTube videoları, yapay zekâ araçları, dokümanlar her zaman serbest. Sadece listedeki dikkat dağıtıcılar yakalanır.
5. **Ücretsiz ve gizli:** v1'de sunucu yok, hesap yok. Analitik hiçbir zaman yok. Veri kullanıcının tarayıcısında kalır. (Senkron ikinci aşamada, K31.)
6. **Güvenilir sayaç:** Yenileme, sekme kapatma, bilgisayar uyku modu süreyi bozmaz.

---

## 2. Karar Kaydı

Kullanıcıyla birlikte verilen kararlar. Kod bunlarla çelişemez.

| # | Konu | Karar |
|---|---|---|
| K1 | Varsayılan mod | **Serbest** (kronometre: Başlat / Durdur). Pomodoro ikinci seçenek. |
| K2 | Duraklatma | **Var, mola gibi** (19 Ara 2026'da değişti, eskiden "yok"tu). Çalışırken **Duraklat / Devam**. Duraklatılan süre sayılmaz, duraklatılmışken koruma kapalıdır (ihlal yok, siteler serbest). "Durdur" turu bitirir ve geçen süreyi kaydeder (duraklatılmışken de). Şimdilik Serbest modda. Pomodoro'da duraklatma M4'te kararlaştırılır. |
| K3 | Sıkılık | **3 profil:** Hafif / **Dengeli (varsayılan)** / Sert. Profil dışında ayrı sıkılık ayarı yok. |
| K4 | Uyarı süresi | Hafif 30 sn · **Dengeli 20 sn** · Sert 10 sn |
| K5 | İhlal cezası | Hafif: son 10 dk silinir · **Dengeli: son 25 dk** · Sert: turun tamamı |
| K6 | Hareketsizlik kontrolü | **Yok.** Açık unutulan sayaç olduğu gibi sayılır. |
| K7 | Elle süre ekleme | **Yok.** |
| K8 | Kayıt düzenleme / silme | **Yok.** Kayıtlar değiştirilemez. (Sadece "tüm verileri sil" var.) |
| K9 | Seri | Var. Günde **en az 25 dk** çalışınca devam eder. **Küçük** gösterilir (🔥 12). |
| K10 | Seri dondurma | **Yok.** |
| K11 | Günlük hedef | **Yok.** |
| K12 | Odak oranı (%) | **Gösterilmez.** |
| K13 | İstatistikler | Geçmiş sayfasında 4 bölüm: haftalık özet, en verimli saatler, dikkat dağıtıcılar, ders dağılımı. |
| K14 | Ders seçimi | **İsteğe bağlı.** Seçilmezse "Genel". Son seçilen hatırlanır. |
| K15 | Ton | **Yorumsuz.** Motivasyon ya da yargı cümlesi yok. Sadece rakamlar, etiketler ve gerekli talimatlar. |
| K16 | Eklentisiz kullanım | Serbest. Köşede "Koruma kapalı · Eklentiyi kur" görünür. |
| K17 | YouTube | Videolar serbest. **Sadece Shorts** dikkat dağıtıcı. Ana sayfa için ayrı kural yok. |
| K18 | Sınav modu (sadece izinli siteler) | **Yok.** |
| K19 | Başlarken açık dikkat dağıtıcı sekmeler | **Hiçbir şey sorulmaz.** O sekmeye geçilince normal uyarı çıkar. |
| K20 | Karşılama ekranları | **Yok.** Eklenti yoksa sadece kurulum linki. |
| K21 | Ses | **Hiç ses yok.** |
| K22 | Bildirimler | **Yok.** Durum sekme başlığı ve favicon'dan anlaşılır. |
| K23 | Isı haritası rengi | **GitHub yeşili** |
| K24 | Sayaç görünümü | **Geist, ince** (200), dev rakamlar. Bütün arayüz de Geist. Rakamlar sabit genişlikli (`tabular-nums`). |
| K25 | Çalışma listesi | **Yok.** Sadece "dikkat dağıtıcılar" listesi var. Listede olmayan her şey serbest. |
| K26 | Gün sınırı | **04:00** (ayar değil, sabit) |
| K27 | Kapsam sırası | v1: site + eklenti → v1.1: hesap + senkron → v1.2: Çalışma Masası → v2: Linux uygulaması |
| K28 | Bugünün turları | Ana sayfada bugünün turlarının sade listesi (saat, ders, süre, sıfırlananlar sebebiyle). |
| K29 | Ayar kilidi | Tur sırasında (odak ya da mola) dikkat dağıtıcı listesi ve sıkılık profili **değiştirilemez**. |
| K30 | Asla eklenmeyecekler | Müzik/lofi/arka plan sesleri, yapılacaklar listesi, rozet/başarım/puan, arkadaşlar/sıralama/paylaşım, yapay zekâ koçu, renk temaları (açık tema dahil), ücretli sürüm, reklam, takip/analitik. Bunlar önerilmez, eklenmez. |
| K31 | Senkron | **İkinci aşamada (v1.1).** v1'de veri sadece tarayıcıda. Ama bütün veri erişimi baştan tek bir `Storage` arayüzünün arkasında yazılır, böylece buluta geçiş kodun geri kalanını değiştirmez ve mevcut geçmiş taşınabilir. |
| K32 | Test ve yayın | Her şey **yerelde** test edilir. GitHub Actions sadece testleri çalıştırır, **hiçbir şey yayınlamaz**. İlk yayın M7'nin sonunda, elle tetiklenerek yapılır. |
| K33 | Önce v0 | Önce sadece geliştiricinin kullanacağı küçük v0 (bölüm 9). 2 hafta gerçek kullanım ve değerlendirmeden sonra v1. |
| K34 | Çalışma düzeni | Claude Code Issue başına bir kez plan onayı alır, sonra sormadan bitirip PR bırakır. Kullanıcı ders molalarında inceler. PR'ı sadece kullanıcı o mesajda açıkça "birleştir" / "merge" derse Claude Code birleştirir (bölüm 10). |
| K35 | Aylık toplamlar | Geçmiş sayfasında aylık toplam, çalışılan gün sayısı ve günlük ortalama listesi. v0'da var. |
| K36 | Dil ve isim | Uygulamanın adı **Focus**. Arayüz **sadece İngilizce**, dil ayarı yok. Saat 24 saatlik (`14:05`), tarih `Dec 17, 2026`, süre `3h 40m`, hafta pazartesi başlar. |

---

## 3. Kapsam

| Sürüm | İçerik |
|---|---|
| **v0** | Sadece kendim için en küçük sürüm: Serbest mod, bugünün turları, ısı haritası, Chrome eklentisi (Dengeli). 2 hafta denenir. |
| **v1** | Herkes için: Pomodoro, dersler, profiller, istatistikler, Firefox, İngilizce, PWA, ilk yayın |
| **v1.1** | Hesap + cihazlar arası senkron (yöntem ve girişin zorunlu olup olmayacağı v1 bitince kararlaştırılacak; aday: Google girişi + Firebase) |
| **v1.2** | Çalışma Masası: site içi PDF okuyucu, dikkat dağıtıcısız YouTube oynatıcı, notlar |
| **v2** | Linux masaüstü uygulaması (Tauri): Discord/Telegram gibi uygulamaları ve eklentisiz tarayıcıları yakalar |
| **Belki** | Telefon kilidi modu |

**v1'de kesinlikle olmayacaklar:** Hesap, sunucu, bildirim, ses, hedef, odak puanı, elle kayıt, kayıt düzenleme, sınav modu, karşılama ekranları. **Hiçbir sürümde olmayacaklar:** K30. Karar Kaydı'na bakın.

**Yeni özellik önerisi gelirse sorulacak tek soru:** "Bu, kullanıcının daha az dikkati dağılarak çalışmasına ya da ne kadar çalıştığını dürüstçe görmesine doğrudan yardım ediyor mu?" Cevap net bir "evet" değilse eklenmez.

---

## 4. Kavramlar

- **Tur:** "Başlat" ile "Durdur" (ya da Pomodoro süresinin dolması, ya da ihlal) arasındaki süre.
- **Duraklatma:** Turun içinde sayacı durdurmak (K2). Tur açık kalır, duraklatılan süre sayılmaz, duraklatılmışken mola gibi her site serbesttir.
- **Mola (sadece Pomodoro):** İki tur arası dinlenme. Molada her site serbesttir.
- **Dikkat dağıtıcı:** Listedeki bir site (varsayılan liste bölüm 5.4'te).
- **Uyarı:** Tur sırasında dikkat dağıtıcı bir sekme öne geldiğinde başlayan geri sayım.
- **İhlal:** Uyarı süresi içinde sekmeden çıkılmaması.
- **Ceza:** İhlalde turun son X dakikasının silinmesi (profile göre). Tur o anda biter.
- **Gün:** 04:00'te başlar, ertesi gün 03:59'da biter. Tur, **başladığı** güne yazılır.
- **Seri:** Üst üste en az 25 dakika çalışılan gün sayısı. Bugün henüz 25 dakikaya ulaşılmadıysa seri dünden devam ediyor sayılır (gün bitene kadar bozulmaz).

---

## 5. Özellikler (v1)

### 5.1 Sayaç

**Serbest mod (varsayılan)**
- **Başlat:** Süre saymaya başlar, eklenti koruması devreye girer.
- **Duraklat / Devam (K2):** Çalışırken **Duraklat** sayacı dondurur ve korumayı kapatır (mola gibi). **Devam** kaldığı yerden sürdürür. Duraklatılan süre sayılmaz.
- **Durdur:** Tur biter, geçen süre kaydedilir (duraklatılmışken de). Durdurulmuşken her site serbesttir.
- Tekrar **Başlat** yeni bir tur açar. Günün toplamı, turların toplamıdır.
- Üst süre sınırı yoktur (K6).

**Pomodoro modu**
- Odak (varsayılan 25 dk) → kısa mola (5 dk). Her 4 turda bir uzun mola (15 dk). Süreler ayarlanabilir.
- Odak süresi dolunca tur "tamamlandı" olarak kaydedilir ve mola **otomatik başlar**.
- Mola bitince sayaç **bekler**. Ekranda "Başlat" görünür. Mola aşımı kaydedilmez, sadece bekleme durumudur.
- Odak sırasında **Durdur:** Geçen süre kaydedilir (`stopped_early`), mola başlamaz, sayaç boşta kalır. Tur sırası (1/4) sıfırlanmaz.
- Mola sırasında **Durdur / Atla:** Mola biter, sayaç boşta kalır.

**Durum makinesi** (`packages/core`, saf TypeScript, %100 testli)

```
idle ──start──► focus ──stop──► idle                          (kaydedilir)
                  │  ▲
               pause  resume
                  ▼  │
                paused ──stop──► idle                         (kaydedilir)

focus ──pomodoro süresi doldu──► break ──bitti/atla──► idle   (M4)
focus ──violation──► idle                                     (ceza uygulanır, kalan kaydedilir)
paused durumunda violation yok sayılır (koruma kapalı)
```

**Kurallar**
- Süre `setInterval` ile biriktirilmez. `startedAt` saklanır, geçen süre `Date.now() - startedAt - pausedMs` ile hesaplanır.
- Duraklatma da zaman damgasıyla: Duraklat `pauseStartedAt` yazar, Devam `pausedMs += şimdi − pauseStartedAt` yapar. Duraklatılmışken sayılan süre `pauseStartedAt − startedAt − pausedMs` değerinde donar. Durdur duraklatılmışken de turu kaydeder (`pausedSec` duraklatılan toplam süredir).
- Aktif durum her değişimde IndexedDB'ye yazılır. Sayfa yenilenince ya da tarayıcı yeniden açılınca kaldığı yerden devam eder.
- Pomodoro'da sayfa kapalıyken süre dolduysa, açılınca durum geriye dönük hesaplanır (tur tamamlandı, mola bitti mi bitmedi mi).
- Bilgisayar uyku modundan uyanınca da aynı hesap yapılır. Serbest modda uykuda geçen süre de sayılır (K6).

### 5.2 İhlal ve ceza

1. Tur sırasında dikkat dağıtıcı bir sekme öne gelir (yeni açılır, sekmeye geçilir ya da aynı sekmede adres değişir).
2. Eklenti o sayfanın üstüne **uyarı perdesi** çizer ve profilin uyarı süresi kadar geri sayar.
3. Süre içinde sekme kapatılır, başka sekmeye geçilir ya da adres serbest bir siteye değişirse uyarı biter. Sonuç `closed` olarak kaydedilir, ceza yoktur.
4. Süre dolarsa **ihlal** olur:
   - Turda geçen süre `E` (duraklatılan süre **dahil değil**), profil cezası `P` (10 dk / 25 dk / ∞) ise silinen süre `L = min(E, P)`, kaydedilen süre `E − L`.
   - Tur `reset` durumuyla kaydedilir, `lostSec = L` ve `reason = alan adı` tutulur.
   - Sayaç boşta kalır. Perde "Tur durdu · 25:00 silindi" bilgisini gösterir, sayfayı kapatmaz.
- Pomodoro'da ihlal olunca mola başlamaz ve tur sırası (1/4) ilerlemez.
- Molada, duraklatılmışken ve boştayken uyarı yoktur.
- Aynı turda birden fazla uyarı olabilir. Her biri ayrı kaydedilir.

### 5.3 Geçmiş ve istatistikler

Hepsi **Geçmiş** sayfasında. Ana sayfada sadece bugünün süresi, seri, **bugünün turları** ve son 12 haftanın mini ısı haritası bulunur.

0. **Bugünün turları (ana sayfa, K28):** Bugün (04:00'ten beri) yapılan turlar, en yenisi üstte. Her satırda başlangıç–bitiş saati, ders, sayılan süre. Sıfırlanan turlarda ayrıca alan adı ve silinen süre görünür. Mola satırları gösterilmez. Hiç tur yoksa liste gizlenir. Tıklanamaz, düzenlenemez.

1. **Aylık toplamlar (K35, v0'da var):** Isı haritasının altında, en yeni ay üstte, kayıt olan her ay için bir satır: `December 2026 · 62h 10m · 24 days · 2h 00m/day`. Gün sayısı = o ay çalışılan gün. Günlük ortalama = ay toplamı ÷ ayın takvim günü sayısı (içinde bulunulan ay için bugüne kadar geçen gün). Ay, 04:00 gün sınırına göre belirlenir. Sadece rakam, yorum yok.
1. **Isı haritası:** Son 365 gün, 53 sütun × 7 satır. Kaydedilen süreyi (`durationSec`) sayar.
   - Seviyeler: 0 · 1 saatten az · 1–2 sa · 2–4 sa · 4 saatten fazla
   - Üzerine gelince: "Dec 17, 2026 · 3h 40m · 6 sessions"
   - Üstte: toplam süre (yıl), aktif gün sayısı, mevcut seri, en uzun seri
2. **Haftalık özet:** Bu hafta, geçen hafta, günlük ortalama, en çok çalışılan gün. Pazartesi–Pazar, son 8 hafta çubuk grafikte.
3. **En verimli saatler:** 7 gün × 24 saat ızgara. Her hücre o gün ve saatte toplam ne kadar çalışıldığını gösterir (son 8 hafta).
4. **Dikkat dağıtıcılar:** Son 30 gün. Site başına: uyarı sayısı, ihlal sayısı, toplam silinen süre. En sık olandan en aza sıralı. Altında saat dağılımı (hangi saatlerde daha çok).
5. **Ders dağılımı:** Seçilebilir aralık (bu hafta / bu ay / tümü). Ders başına toplam süre ve oran, yatay çubuk.

Ton yorumsuzdur (K15): "En iyi saatin sabah" gibi cümleler yok, sadece veri.

### 5.4 Dikkat dağıtıcı listesi ve kural motoru (`packages/core`)

`isDistraction(url, list) → { match: boolean, domain?: string }` saf fonksiyonu.

**Varsayılan liste:** `instagram.com`, `tiktok.com`, `x.com`, `twitter.com`, `facebook.com`, `reddit.com`, `web.whatsapp.com`, `netflix.com`, `twitch.tv`, `youtube.com/shorts`

**Eşleşme**
- Alan adı kuralı alt alan adlarını kapsar (`instagram.com` → `www.`, `m.`, `l.instagram.com`).
- Yol içeren kural sadece o yol ve altını kapsar (`youtube.com/shorts` → `/shorts/abc`).
- `http(s)` dışındaki adresler (yeni sekme, `chrome://`, `about:`, `file://`, eklenti sayfaları) asla dikkat dağıtıcı değildir.
- Odak sitesinin kendisi asla dikkat dağıtıcı değildir.

**Kullanıcı düzenlemesi:** Ayarlarda liste. Satır ekle (alan adı ya da alan adı/yol), satır sil. Varsayılanlar silinebilir. "Varsayılanlara dön" butonu.

### 5.5 Tarayıcı eklentisi

**Görevleri**
1. Tur sırasında öndeki sekmeyi izlemek: `tabs.onActivated`, `tabs.onUpdated` (adres değişimi), `windows.onFocusChanged`, `webNavigation.onHistoryStateUpdated` (YouTube gibi tek sayfa uygulamaları).
2. Dikkat dağıtıcı sayfaya uyarı perdesi çizmek (`scripting.executeScript`, Shadow DOM).
3. Uyarı sonucunu ve ihlali siteye bildirmek.
4. Açılır pencere: bağlantı durumu, aktif tur, sürüm. **Başka bir özellik yok.**

**Site ↔ eklenti iletişimi**
- Eklenti, odak sitesinin adresinde bir **içerik betiği** çalıştırır. Site ile betik `window.postMessage`, betik ile arka plan `runtime.connect` (port) üzerinden konuşur. Chrome ve Firefox'ta aynı çalışır.
- Mesajlar `packages/core/protocol.ts` içinde tiplenir ve sürümlenir:

```ts
// Site → Eklenti
type SiteMsg =
  | { t: "HELLO"; v: 1 }
  | { t: "STATE"; phase: "idle" | "focus" | "break"; roundId?: string; warnSec: number; list: string[] } // duraklatılmışken site "break" gibi (koruma yok) bildirir, ayrıntısı #16'da
  | { t: "PING" };

// Eklenti → Site
type ExtMsg =
  | { t: "HELLO_ACK"; v: 1; version: string; incognitoAllowed: boolean }
  | { t: "PONG" }
  | { t: "WARN_START"; roundId: string; domain: string; at: number }
  | { t: "WARN_END"; roundId: string; domain: string; at: number; outcome: "closed" }
  | { t: "VIOLATION"; roundId: string; domain: string; at: number };
```

- Mesajlar yalnızca odak sitesinin adresinden (ve geliştirmede `localhost`'tan) kabul edilir. `roundId` eşleşmeyen mesajlar yok sayılır.
- **Dikkat:** GitHub Pages'te bütün depolar aynı origin'i paylaşır (`https://KULLANICI.github.io`). Bu yüzden kontrol origin + **yol öneki** ile yapılır (`https://KULLANICI.github.io/focus/`). İçerik betiğinin `matches` deseni de bu yolla sınırlandırılır. Site adresi tek bir sabitte (`core/config.ts`) tutulur. Özel alan adına geçilirse sadece orası değişir.
- MV3 servis çalışanı uyuyabilir. Aktif tur bilgisi `chrome.storage.session` içinde tutulur. Port açık kaldığı sürece çalışan uyanık kalır.
- **Kaynak gerçeği site.** Eklenti sadece olay bildirir, cezayı site hesaplar.

**Kandırmaya karşı (görünmez, ek özellik değil)**
- **Kalp atışı:** Site 5 saniyede bir `PING` gönderir. Tur eklenti bağlıyken başladıysa ve **gönderilen bir `PING`'e 15 saniye içinde `PONG` gelmezse** ihlal sayılır (`domain: "extension"`). Ölçü "son PONG'dan beri geçen süre" **değildir**, çünkü tarayıcı arka plandaki sekmelerin zamanlayıcılarını dakikada bire kadar yavaşlatır ve bilgisayar uyku modundan uyanınca da büyük bir boşluk oluşur. Bu durumlar ihlal sayılmamalı. Eklenti hiç bağlı değilken başlayan turlarda uygulanmaz.
- **Site sekmesi kapatılırsa:** Eklenti aktif turu hatırlar ve izlemeye devam eder. Site yeniden açılınca bekleyen olayları gönderir. Hiç açılmazsa olaylar bir sonraki açılışta işlenir.
- **Gizli pencere:** İzin yoksa açılır pencerede ve sitenin eklenti durumunda belirtilir. Ek uyarı yok.
- **Diğer tarayıcılar:** v1'de yakalanamaz. Bilinen sınır, v2 kapatır.

**İzinler:** `tabs`, `storage`, `scripting`, `webNavigation`, `host_permissions: <all_urls>`. Ziyaret edilen adresler kaydedilmez ve hiçbir yere gönderilmez. Sadece listede eşleşen alan adı siteye iletilir.

### 5.6 Çoklu sekme ve veri güvenliği
- Site birden fazla sekmede açıksa **Web Locks API** ile tek bir sekme "lider" olur. Sayacı ve eklenti bağlantısını o yönetir. Diğer sekmeler aynı durumu `BroadcastChannel` ile gösterir ve düğmeleri lidere iletir.
- İlk turda `navigator.storage.persist()` istenir, böylece tarayıcı verileri kendiliğinden silmez.
- **Dışa aktar:** JSON (tam yedek) ve CSV (turlar).
- **İçe aktar:** Sadece **veri yokken** (yeni kurulum ya da "tümünü sil" sonrası) JSON yedeği geri yüklenir. Mevcut veriye ekleme ya da birleştirme yok (K8).
- **Tümünü sil:** İki adımlı onay.

### 5.7 Ayarlar
Tek sayfa, bölümlere ayrılmış, başka ayar yok.

**Ayar kilidi (K29):** Faz `focus` ya da `break` iken "Sıkılık" ve "Dikkat dağıtıcılar" bölümleri devre dışıdır. Üstlerinde `Çalışırken değiştirilemez` yazar. Kilit `core` içinde uygulanır (ayar kaydetme fonksiyonu faz boştayken çalışır), sadece arayüzde değil. Diğer ayarlar (dil, dersler, Pomodoro süreleri) serbesttir. Pomodoro süre değişikliği bir sonraki turda geçerli olur.

1. **Sayaç:** Varsayılan mod (Serbest / Pomodoro). Pomodoro süreleri: odak, kısa mola, uzun mola, kaç turda bir.
2. **Sıkılık:** Hafif / Dengeli / Sert (tablo halinde ne yaptıkları gösterilir).
3. **Dikkat dağıtıcılar:** Liste düzenleme.
4. **Dersler:** Ekle, yeniden adlandır, arşivle. Arşivlenen ders seçimde görünmez ama geçmişte kalır. Silme yok (K8).
5. **Eklenti:** Durum, sürüm, gizli pencere izni, kurulum linki
6. **Veri:** Dışa aktar, içe aktar, tümünü sil
7. **Hakkında:** Gizlilik açıklaması, kaynak kod linki, hata bildirme (GitHub Issues)

---

## 6. Veri modeli (IndexedDB / Dexie)

```ts
interface Round {
  id: string;                 // uuid
  createdAt: number;
  mode: "free" | "pomodoro";
  startedAt: number;          // ms epoch
  endedAt: number;
  durationSec: number;        // sayılan süre (ceza sonrası, duraklatılan süre hariç)
  pausedSec: number;          // duraklatılan toplam süre, yoksa 0
  lostSec: number;            // ihlalde silinen, yoksa 0
  status: "completed" | "stopped_early" | "reset";
  resetDomain?: string;       // "instagram.com" | "extension"
  subjectId?: string;         // yoksa "Genel"
  profile: "light" | "balanced" | "strict";
  protected: boolean;         // tur başlarken eklenti bağlı mıydı
  day: string;                // "2026-12-18", 04:00 sınırına göre, yerel saat
}

interface DistractionEvent {
  id: string;
  createdAt: number;
  roundId: string;
  domain: string;
  at: number;
  outcome: "closed" | "violation";
}

interface ActiveState {       // tek kayıt
  phase: "idle" | "focus" | "paused" | "break";
  mode: "free" | "pomodoro";
  roundId?: string;
  startedAt?: number;
  pauseStartedAt?: number;    // sadece paused iken
  pausedMs: number;           // tamamlanmış duraklatmaların toplamı (ms)
  plannedSec?: number;        // pomodoro odak ya da mola süresi
  breakKind?: "short" | "long";
  pomodoroIndex: number;      // 0..3, uzun mola için
  subjectId?: string;
  protected?: boolean;
}

interface Subject { id: string; name: string; color: string; archived: boolean; createdAt: number; }

interface Settings {
  schemaVersion: 1;
  defaultMode: "free" | "pomodoro";
  pomodoro: { focusMin: number; shortMin: number; longMin: number; longEvery: number };
  profile: "light" | "balanced" | "strict";
  distractions: string[];
  lastSubjectId?: string;
}
```

- **Depolama katmanı (K31):** Uygulama veriye sadece `packages/core/storage.ts` içindeki `Storage` arayüzü üzerinden erişir (`appendRound`, `appendEvent`, `listRounds(from,to)`, `getActive`, `setActive`, `getSettings`, `setSettings`, `exportAll`, `importAll`, `wipe`). v1'de tek uygulaması `apps/web` içindeki `DexieStorage` (core saf kalır, sadece arayüzü tanımlar). Bileşenler Dexie'yi doğrudan import etmez. Her kayıt `id` (uuid) ve `createdAt` taşır, böylece ileride birleştirme çakışmasız olur.
- Kayıtlar **sadece eklenir**. `Round` ve `DistractionEvent` için güncelleme ya da silme API'si yazılmaz ("tümünü sil" hariç).
- Profil değerleri kodda sabittir (`core/profiles.ts`): `{ light: {warnSec:30, penaltyMin:10}, balanced: {warnSec:20, penaltyMin:25}, strict: {warnSec:10, penaltyMin:Infinity} }`
- İstatistikler kayıtlardan hesaplanır. Yavaşlık olursa önbellek tablosu eklenir.
- Yedek: `{ app: "focus", schemaVersion, exportedAt, rounds, events, subjects, settings }`

---

## 7. Mimari ve teknoloji

```
focus/
├─ apps/
│  ├─ web/          # React site (PWA)
│  ├─ extension/    # WXT: Chrome + Firefox, MV3
│  └─ desktop/      # (v2) Tauri
├─ packages/
│  └─ core/         # Durum makinesi, ceza, kural motoru, protokol, gün/seri/istatistik hesapları (saf TS)
├─ docs/
│  ├─ PLAN.md
│  ├─ DESIGN.md
│  ├─ PROGRESS.md
│  └─ TESTING.md    # eklenti elle test senaryoları
├─ CLAUDE.md
└─ .github/workflows/
```

- TypeScript (strict), React, Vite, Tailwind CSS (tokenlar CSS değişkeni)
- Zustand, Dexie. Çeviri kütüphanesi yok: bütün arayüz metinleri tek dosyada (`apps/web/src/strings.ts`, İngilizce), bileşenlere gömülmez (K36)
- vite-plugin-pwa (kurulabilir, çevrimdışı)
- WXT (eklenti)
- Grafikler: Kütüphane yerine elle SVG. Isı haritaları ve çubuklar basit, kütüphane gereksiz ağırlık.
- Vitest, Playwright, ESLint, Prettier
- GitHub Actions (**sadece test**, K32): Her PR'da ve push'ta lint, typecheck, test ve derleme. Hiçbir şey yayınlanmaz. Yayın iş akışı M7'de eklenir ve sadece elle tetiklenir (`workflow_dispatch`).

---

## 8. Test stratejisi
- **core:** Durum geçişleri, ceza hesabı (üç profil, `E < P` ve `E > P` durumları), 04:00 gün sınırı, gece yarısını geçen tur, seri (bugün 25 dakikaya ulaşılmadı durumu dahil), kural eşleşmesi (alt alan adları, yol, http olmayan adresler), istatistik hesapları.
- Sahte zaman: "Sayfa kapalıyken Pomodoro bitti", "uyku modundan 2 saat sonra uyandı".
- **Playwright:** Başlat → yenile → devam ediyor. Durdur → kayıt oluştu. Pomodoro → mola → bekleme. Dışa aktar → tümünü sil → içe aktar. İki sekme → tek lider.
- **Eklenti (`docs/TESTING.md`, elle):** Instagram'ı aç → perde → 20 sn → ihlal → 25 dk silindi. Perde açıkken sekmeyi kapat → ceza yok. YouTube video → serbest. Shorts → perde. Eklentiyi devre dışı bırak → 15 sn → ihlal. Site sekmesini kapat, Instagram'a gir → siteyi açınca ihlal işlenmiş. Chrome ve Firefox'ta.

---

## 9. Yol haritası ve kabul kriterleri

Önce **v0**: sadece kullanıcının (geliştiricinin) kendisi için en küçük çalışan sürüm. İki hafta gerçek kullanımla denenir, sonra v1'e geçilir (K33). Plandaki hiçbir şey çöpe gitmez, sadece sıra değişir.

Her aşama ayrı Milestone, içindeki her iş ayrı Issue ve PR'dır. Aşama bitince `docs/PROGRESS.md` güncellenir.

### v0: Kendim için (yerel, sadece Chrome)

v0'da **olmayanlar:** Pomodoro, ders seçimi, Hafif/Sert profiller (sadece Dengeli), Geçmiş istatistikleri (haftalık, saatler, dikkat dağıtıcılar, dersler), Firefox, PWA, içe aktarma. Yine de metinler baştan `strings.ts` içinde toplanır, tasarım tokenları ve temel erişilebilirlik baştan uygulanır, durum makinesi Pomodoro eklenebilecek şekilde kurulur.

**M0: Kurulum**
Monorepo, TypeScript, lint, Prettier, Vitest, CI (sadece test), boş site iskeleti, tasarım tokenları ve fontlar, `core/storage` arayüzü (K31), `strings.ts`. Boş `docs/PROGRESS.md`, `docs/TESTING.md`, `CHANGELOG.md`. GitHub'da **v0 Milestone'ları (M0–M3)** ve Issue'ları.
✅ `pnpm dev` yerelde çalışır, `pnpm test` geçer, PR'da GitHub testleri yeşil. **Hiçbir şey yayınlanmaz.**

**M1: Sayaç (Serbest mod)**
`core`: Durum makinesi (idle/focus, ihlal geçişi dahil), testler. `web`: Ana sayfa, odak ekranı, Duraklat/Devam, iki basışlı Durdur, sekme başlığı ve favicon, aktif durumun kalıcılığı, çoklu sekme liderliği.
✅ Başlat/Durdur uçtan uca çalışır, her tur kaydedilir. Yenileme, tarayıcıyı kapatıp açma ve uyku sonrası süre doğru.

**M2: Bugün ve geçmiş**
Bugünün turları listesi, ana sayfada mini ısı haritası, Geçmiş sayfasında tam ısı haritası, seri ve **aylık toplamlar** (K35), JSON dışa aktarma (yedek).
✅ Bir yıllık sahte veriyle ısı haritası ve aylık toplamlar doğru, 04:00 gün sınırı, ay sınırı ve seri testleri geçiyor.

**M3: Eklenti ve ceza (Chrome)**
`isDistraction`, Dengeli profil (20 sn, son 25 dk), ceza hesabı, `DistractionEvent`. Ayarlarda sadece dikkat dağıtıcı listesi ve ayar kilidi (K29). Eklenti (WXT, sadece Chrome): köprü, protokol, sekme izleme, uyarı perdesi, ihlal, kalp atışı, site kapalıyken olay kuyruğu, açılır pencere, "Koruma kapalı" rozeti.
✅ `docs/TESTING.md` senaryoları Chrome'da geçiyor.

### Değerlendirme: 2 hafta

v0 her gün gerçekten kullanılır. Sonunda `docs/EVALUATION.md` dosyasına cevaplar yazılır:
1. Dikkatim gerçekten daha az dağıldı mı?
2. Uyarı ve ceza beni durdurdu mu, yoksa eklentiyi kapatmak mı istedim?
3. Isı haritasına ve bugünün turlarına bakıyor muydum?
4. Beni en çok rahatsız eden ya da eksik hissettiren 3 şey ne?

Cevaplara göre v1 kapsamı ve Karar Kaydı gözden geçirilir. Olumsuzsa v1'e geçilmeden tasarım düzeltilir.

### v1: Herkes için

**M4: Pomodoro ve dersler**
Pomodoro modu (mola dahil), mod seçici, Pomodoro süre ayarları, ders seçimi ve Dersler ayarı.
✅ Pomodoro uçtan uca çalışıyor, sayfa kapalıyken biten tur ve mola doğru hesaplanıyor.

**M5: Profiller ve ayarlar**
Hafif ve Sert profiller, sıkılık ayarı, Ayarlar sayfasının tamamı (bölüm 5.7), içe aktarma, tümünü sil.
✅ Üç profilin ceza testleri geçiyor, kilit odak ve molada çalışıyor.

**M6: İstatistikler**
Geçmiş sayfası: haftalık özet, en verimli saatler, dikkat dağıtıcılar, ders dağılımı.
✅ Sahte veriyle bütün bölümler doğru.

**M7: Cila ve v1 yayını**
Firefox desteği, PWA, erişilebilirlik denetimi, boş ve hata durumları, Hakkında/Gizlilik, eklenti kurulum sayfası, Lighthouse ≥ 95. **Yayın:** Elle tetiklenen GitHub Pages iş akışı, ilk yayın, `v1.0.0` etiketi ve eklenti zip'iyle GitHub Release.
✅ Yeni biri siteyi açıp eklentiyi kurarak 5 dakikada kullanmaya başlayabiliyor.

**Sonra:** v1.1 Hesap + senkron · v1.2 Çalışma Masası · v2 Linux uygulaması (bölüm 3)

---

## 10. Git ve GitHub düzeni

- Depo **herkese açık** (GitHub Pages ve dal koruması ücretsiz kalsın diye; kaynak kodu açık olması güven de verir).
- `main` korumalı: doğrudan push yok, sadece Pull Request ile, CI geçmeden birleştirme yok.
- Her aşama (M0–M7) bir **GitHub Milestone**, içindeki her iş bir **Issue**. Issue'lar kabul kriterlerinden oluşturulur. v1 Milestone'ları (M4–M7) değerlendirmeden sonra açılır.
- Dal adı: `m1/timer-state-machine` gibi (`aşama/kısa-açıklama`).
- Commit: İngilizce, conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`), küçük ve tek amaçlı.
- PR: Açıklamada ne yapıldığı, nasıl test edildiği, `Closes #12`. CI yeşil olmadan incelemeye sunulmaz.
- **PR'ı sadece kullanıcı o mesajda açıkça "birleştir" / "merge" dediğinde birleştir. Birleştirdikten sonra `main`'e geç, pull et, dalı sil ve sıradaki Issue'nun planını sun.** Aksi halde PR'ı kullanıcı inceler ve birleştirir.
- Sürümler: v0 sonunda `v0.1.0` etiketi (yayın yok), v1'de `v1.0.0` etiketi, GitHub Release'e eklenti zip'i eklenir. `CHANGELOG.md` tutulur.

## 11. Açık sorular
- [ ] Kalıcı uygulama adı ve alan adı
- [ ] Eklenti mağazaya yüklenecek mi, yoksa manuel kurulumla mı dağıtılacak? (Chrome mağazası küçük bir kayıt ücreti istiyor, Firefox ücretsiz.)
- [ ] Logo
- [ ] Senkron yöntemi (Firebase / Supabase / Google Drive) ve girişin zorunlu olup olmayacağı (v1 bitince)
- [x] Depo adı: **`focus`** (site adresi `https://KULLANICI.github.io/focus/`). Kullanıcı adı `core/config.ts` içinde tek yerde tanımlanır.
