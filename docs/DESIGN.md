# Focus — Tasarım Dokümanı

> Ürün kararları `docs/PLAN.md` içinde. Bu doküman nasıl **görüneceğini** ve **hissettireceğini** anlatır.
> Burada olmayan bir renk, boyut ya da animasyon kullanılmaz. Gerekirse önce buraya eklenir.

---

## 1. Tasarım ilkeleri

1. **Siyah sessizlik:** Ekranın %90'ı boş ve siyah. Göz sadece sayaca gider.
2. **Üç vurgu:** Yeşil: çalışıyor. Sarı: duraklatıldı. Kırmızı: durdur / ihlal. Geri kalan her şey gri tonları.
3. **Yorumsuz:** Arayüz konuşmaz. Etiketler, rakamlar, gerektiğinde kısa talimat. Ünlem, emoji, övgü ya da eleştiri yok (tek istisna: seri için 🔥).
4. **Sakin hareket:** Animasyonlar sadece bir durumun değiştiğini anlatmak için var. Süs yok.
5. **Dokunmadan anlaşılsın:** Kullanıcı sekme başlığına bakarak bile durumu bilmeli.

---

## 2. Dil ve metin kuralları

- Kısa. Etiketler 1–3 kelime, talimatlar tek cümle.
- **Arayüz dili İngilizce** (K36). Aşağıdaki tablonun sadece **English** sütunu kullanılır. Türkçe sütun ve çizimlerdeki Türkçe etiketler sadece anlaşılsın diye var.
- Süre biçimi: 1 saatten azsa `42m`, fazlaysa `3h 40m`. Sayaçta `42:17` ya da `1:42:17`.
- Tarih biçimi: `Dec 17, 2026`, kısa hali `Dec 17`. Ay başlığı `December 2026`. Saat 24 saatlik: `14:05`. Hafta pazartesi başlar.
- Cümle düzeni (sentence case): Sadece ilk kelime büyük harfle (`Today's sessions`, `Close tab`). BÜYÜK HARFLE YAZILMIŞ başlık yok.
- Bütün metinler `apps/web/src/strings.ts` içinde toplanır, bileşenlere gömülmez.

**Temel metinler**

| Yer | Türkçe | English |
|---|---|---|
| Ana buton | Başlat | Start |
| Çalışırken | Durdur | Stop |
| Çalışırken (duraklat) | Duraklat | Pause |
| Duraklatılmışken | Devam | Resume |
| Durum: çalışıyor | ● Odakta | ● Focusing |
| Durum: duraklatıldı | ⏸ Duraklatıldı | ⏸ Paused |
| Mola | Mola | Break |
| Molayı geç | Atla | Skip |
| Bugün | Bugün | Today |
| Seri | 🔥 12 | 🔥 12 |
| Eklenti yok | Koruma kapalı · Eklentiyi kur | Protection off · Install extension |
| Eklenti koptu | Eklenti bağlantısı yok | Extension disconnected |
| Ders seçilmemiş | Genel | General |
| Uyarı perdesi başlık | Dikkat dağıtıcı site | Distracting site |
| Uyarı perdesi talimat | Turun devam etmesi için sekmeyi kapat. | Close this tab to keep your session. |
| Uyarı perdesi buton | Sekmeyi kapat | Close tab |
| İhlal sonrası | Tur durdu · 25 dk silindi | Session stopped · 25 min removed |
| Boş ısı haritası | Henüz kayıt yok | No sessions yet |
| Başka sekmede | Sayaç başka bir sekmede açık | Timer is open in another tab |
| Buraya al | Bu sekmeye al | Use this tab |
| Bugünün turları | Bugünün turları | Today's sessions |
| Ayar kilidi | Çalışırken değiştirilemez | Locked while a session is running |
| Gezinme | Ana sayfa · Geçmiş · Ayarlar | Home · History · Settings |
| Eklenti bağlı | bağlı | connected |
| Bu yıl | Bu yıl 412 sa · 187 aktif gün | This year 412h · 187 active days |
| En uzun seri | En uzun 34 | Longest 34 |
| Aylar | Aylar | Months |
| Ay satırı | Aralık 2026 · 62 sa 10 dk · 24 gün · ort. 2 sa 00 dk | December 2026 · 62h 10m · 24 days · 2h 00m/day |
| Isı haritası açıklaması | Az ▪▪▪▪▪ Çok | Less ▪▪▪▪▪ More |
| Isı haritası ipucu | 17 Aralık 2026 · 3 sa 40 dk · 6 tur | Dec 17, 2026 · 3h 40m · 6 sessions |
| Son 12 hafta | Son 12 hafta · Tümü → | Last 12 weeks · View all → |
| Durdur onayı | Durdurmak için tekrar bas | Press again to stop |
| Dikkat dağıtıcılar ayarı | Dikkat dağıtıcılar | Distracting sites |
| Site ekle | Site ekle | Add site |
| Varsayılanlara dön | Varsayılanlara dön | Reset to defaults |
| Dışa aktar | Dışa aktar (JSON) | Export (JSON) |
| Kaydedildi | Kaydedildi | Saved |
| Sıkılık profilleri | Hafif · Dengeli · Sert | Light · Balanced · Strict |
| Sıkılık ayarı | Sıkılık | Strictness |
| Profil açıklaması | Uyarı 20 sn · Ceza son 25 dk | 20s warning · last 25 min removed |
| Modlar | Serbest · Pomodoro | Free · Pomodoro |

---

## 3. Tasarım tokenları

### Renkler
| Token | Değer | Kullanım |
|---|---|---|
| `--bg` | `#000000` | Sayfa arka planı |
| `--surface` | `#0a0a0a` | Kartlar, ayar grupları |
| `--surface-2` | `#141414` | Hover, girdi alanları |
| `--border` | `#1f1f1f` | Çizgiler ve kenarlıklar |
| `--border-strong` | `#2e2e2e` | Odaklanmış girdi, ayırıcılar |
| `--text` | `#ededed` | Ana yazı, sayaç |
| `--text-2` | `#a1a1a1` | İkincil yazı |
| `--muted` | `#808080` | Etiketler, ipuçları |
| `--accent` | `#39d353` | Çalışıyor durumu, aktif öğe, birincil buton kenarı |
| `--danger` | `#ff4d4f` | İhlal, silinen süre, tehlikeli işlem |
| `--warn` | `#f5a524` | Uyarı geri sayımı, "koruma kapalı" |
| `--pause` | `#e0a000` | Duraklatıldı: Duraklat butonu, durum göstergesi, favicon (sayaç rengi değişmez) |
| `--heat-0` | `#161b22` | Isı haritası: 0 |
| `--heat-1` | `#0e4429` | 1 saatten az |
| `--heat-2` | `#006d32` | 1–2 sa |
| `--heat-3` | `#26a641` | 2–4 sa |
| `--heat-4` | `#39d353` | 4 saatten fazla |

Kontrast: Bütün yazı renkleri siyah üzerinde en az 4.5:1 (`--muted` ≈ 5.3:1, `--text-2` ≈ 8:1, `--pause` ≈ 9.2:1, `--danger` ≈ 6.4:1). Bunlar testle de korunur. Yeni renk eklenirse araçla kontrol edilir.

### Tipografi
- **Bütün arayüz ve rakamlar: Geist** (Vercel'in resmi `geist` npm paketi, değişken font, ağırlıklar 200 sayaç, 400 / 500 / 600 diğer). Google Fonts sürümü kullanılmaz (özellikleri eksik).
- Rakamlarda her zaman `font-variant-numeric: tabular-nums`. Geist'in varsayılan rakamları orantılıdır (1 dardır), bu yüzden bu ayar şarttır: sayaç işlerken rakamlar kaymaz. Sıfır düzdür (noktasız, çizgisiz).
- Font siteyle birlikte sunulur (woff2), dış istek yok.

| Token | Boyut / satır | Kullanım |
|---|---|---|
| `--fs-timer` | `clamp(80px, 14vw, 224px)` / 1, ağırlık 300, harf aralığı −0.04em | Sayaç (boşta ve çalışırken aynı boyut, ekranla orantılı) |
| `--fs-xl` | 28 / 34, 600 | Sayfa başlıkları |
| `--fs-lg` | 20 / 28, 500 | Kart başlıkları, büyük rakamlar |
| `--fs-md` | 15 / 22, 400 | Gövde |
| `--fs-sm` | 13 / 18, 400 | Etiketler, ipuçları |
| `--fs-xs` | 11 / 14, 500, harf aralığı 0.02em | Grafik eksenleri |

### Boşluk, köşe, çizgi
- Boşluk ölçeği (4 px tabanlı): `4, 8, 12, 16, 24, 32, 48, 64, 96`
- Köşe yarıçapı: Kart 12 px, buton ve girdi 10 px, hap/rozet 999 px, ısı haritası hücresi 2 px
- Çizgi: Her yerde 1 px `--border`
- **Gölge yok.** Derinlik sadece `--surface` tonlarıyla verilir.

### Hareket
| Token | Değer | Kullanım |
|---|---|---|
| `--ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Her şey |
| `--t-fast` | 120 ms | Hover, basma |
| `--t-base` | 220 ms | Panel açılma, sekme geçişi |
| `--t-slow` | 600 ms | Tam ekranda kontrollerin kaybolması |

`prefers-reduced-motion: reduce` olunca bütün geçişler 0 ms'ye iner, solma efektleri kalkar.

---

## 4. Yerleşim

- Masaüstü içerik genişliği en fazla **960 px**, ortalı.
- Kırılma noktaları: `< 640` mobil (tek sütun), `640–1024` tablet, `> 1024` masaüstü.
- Üst çubuk (her sayfada, çalışırken de görünür): solda logo/isim, ortada `Ana sayfa · Geçmiş · Ayarlar`, sağda sırayla durum göstergesi (sadece tur açıkken), `Bugün 2 sa 15 dk` ve eklenti durumu. Yükseklik 56 px, alt çizgi `--border`. Mobilde eklenti durumu sadece nokta olur.
- Mobilde gezinme altta 3 ikonlu çubuk olur.
- Ana sayfanın sağında v1.2'deki Çalışma Masası için **yer ayrılmaz**, ama yerleşim tek sütundan iki sütuna kolayca geçebilecek şekilde kurulur (CSS grid).

---

## 5. Ekranlar

> Çizimlerdeki etiketler anlaşılsın diye Türkçe. Gerçek metinler bölüm 2'deki tablonun **English** sütunundan gelir.

### 5.1 Ana sayfa (boşta)

> Başlat'a basınca ekran **değişmez**: ayrı odak ekranı, kararma ya da solma yok. Aynı ekranda sayaç işlemeye başlar (bölüm 5.2).

```
┌──────────────────────────────────────────────────────────────┐
│ Focus      Home · History · Settings      Bugün 2 sa 15 dk ● bağlı│
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                                                              │
│                                                              │
│                         0:00:00                              │
│                                                              │
│                      ┌──────────────┐                        │
│                      │    Başlat    │                        │
│                      └──────────────┘                        │
│                                                              │
│                                                              │
│                                                          ⛶   │
└──────────────────────────────────────────────────────────────┘
   (aşağı kaydırınca: Bugünün turları, Son 12 hafta)
```
- **Ortada, dikey ve yatay ortalanmış** sadece sayaç ve altındaki butonlar. Sayaç `--fs-timer` (ekranla orantılı dev, Geist 300, `tabular-nums`, harf aralığı −0.04em, iki nokta `--muted` ile soluk), boşta `0:00:00`. Sayaç ve butonlardan oluşan grup, pencerenin dikey ortasında durur (masaüstünde üst çubuğun yarısı kadar yukarı kaydırılarak gerçek ekran ortasına hizalanır).
- **Bugün** toplamı üst çubukta, menünün sağında ve eklenti durumunun solunda: etiket `--fs-sm --muted`, süre `--fs-md` `--text`. Çalışan turun o ana kadarki süresi de dahildir.
- 🔥 seri, bugünün turları ve mini ısı haritası ilk ekranın **altında**, sayfa kaydırılınca görünür (ilk ekran sadece sayaçtır).
- **Butonlar (hiyerarşi var, hepsi aynı değil):** yükseklik 48 px, yatay boşluk 24 px, `--fs-md` 500, köşe `--radius-control`, aralarında 12 px. Ana eylem (Başlat, Devam) dolu `--accent` zemin, `--bg` yazı. Duraklat sakin ikincil: `--surface` zemin, `--border-strong` kenar, `--text` yazı. Durdur sessiz: zemin ve kenar yok, `--text-2` yazı, üstüne gelince `--danger`. Klavye ipucu (`Space`, `Esc`) çalışırken butonun içinde küçük etiket olarak görünür (mobilde gizli). Renk rol anlatır: yeşil ilerletir, kırmızı sadece oturumu bitirmek üzereyken görünür. Klavye: `Enter` ya da `Space`.
- **Sağ altta küçük ⛶ düğmesi** (tam ekran, Fullscreen API). Mobilde alt gezinmenin üstünde durur.
- (v1) Sayacın altında mod seçici (iki parçalı hap: seçili parça `--surface-2` zemin ve `--text`) ve ders seçici (açılır menü, en altta "Dersleri düzenle").
- Eklenti yoksa "● bağlı" yerine `--warn` renkli "Koruma kapalı · Eklentiyi kur" yazar.
- **Bugünün turları** (kaydırınca): Başlık `--fs-sm --muted`. Satırlar `--fs-sm`, saatler ve süreler Geist `tabular-nums`, ders adının solunda 6 px ders rengi noktası. Sıfırlanan satırda alan adı ve `−25 dk` `--danger`. Satırlar arası 8 px, çizgi yok. 8'den fazla tur varsa ilk 8 gösterilir, altında `+3 tur daha` (`--muted`, tıklanınca liste açılır). Liste tıklanamaz.

### 5.2 Çalışırken ve duraklatılmışken (aynı ekran)

```
┌──────────────────────────────────────────────────────────────┐
│ Focus   Home · History · Settings  ● Odakta  Bugün 3 sa 57 dk ● bağlı│
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                         1:42:17                              │
│                                                              │
│                [ Duraklat ]   [ Durdur ]                     │
│                                                          ⛶   │
└──────────────────────────────────────────────────────────────┘
```
- Ekran, boştaki ekranla aynıdır. Sayaç aynı yerde işler, üst çubuk görünür kalır, geçiş animasyonu yoktur.
- **Butonlar:** boşta `[Başlat]`, çalışırken `[Duraklat] [Durdur]`, duraklatılmışken `[Devam] [Durdur]`. Birincil buton aynı yerde durur, Durdur yanında çıkar. Görünüm yukarıdaki maddede. "Durdurmak için tekrar bas" onayında Durdur `--danger` kenar ve yazı, hafif kırmızı zemin (`--danger` %10) alır.
- **Durum göstergesi** (üst çubuk, Bugün'ün solunda): çalışırken `--accent` renkte `● Focusing`, duraklatılmışken `--pause` renkte `⏸ Paused`, boştayken hiçbir şey. `--fs-sm`.
- **Duraklatılmışken** (K2) sayaç donar, **rengi değişmez** (`--text` kalır), sekme başlığı `⏸ 1:42:17 · Focus`. Koruma kapalıdır (mola gibi): uyarı ve ihlal yok.
- **Durdur iki basışlıdır.** İlk basışta buton "Durdurmak için tekrar bas" olur, 3 saniye içinde ikinci basış durdurur.
- **Klavye:** `Space` → Duraklat / Devam. `Esc` → Durdur (ilk basış onay ister, ikincisi durdurur).
- **Tam ekran (⛶):** Sadece tam ekrandayken, **fare 3 saniye hareketsiz kalırsa** butonlar, ⛶ ve imleç `--t-slow` sürede kaybolur. Fare kıpırdayınca `--t-base` sürede geri gelir. Tam ekran dışında hiçbir şey gizlenmez.
- Pomodoro'da (v1) sayaç **geri** sayar ve ekranın en altında 2 px yüksekliğinde `--accent` ilerleme çizgisi olur. Serbest modda çizgi yoktur.
- İki nokta yanıp sönmez.

### 5.3 Mola ekranı (Pomodoro)

```
                         Mola
                         4:12
                     Tur 2 / 4 tamam
                         Atla
```
- Çalışırken ekranıyla (5.2) aynı yerleşim. Sayaç `--text-2` (biraz sönük), "Mola" etiketi üstte `--fs-sm`.
- Mola bitince ekran ana sayfaya döner. Başlat butonu **ince bir nabız** (kenar opaklığı 0.4 ↔ 1, 2 saniye döngü) ile beklediğini belli eder. Reduced-motion'da nabız yok.

### 5.4 Uyarı perdesi (eklenti, dikkat dağıtıcı sitenin üstünde)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                   Dikkat dağıtıcı site                       │
│                     instagram.com                            │
│                                                              │
│                          17                                  │
│                                                              │
│          Turun devam etmesi için sekmeyi kapat.              │
│                                                              │
│                  ┌──────────────────┐                        │
│                  │  Sekmeyi kapat   │                        │
│                  └──────────────────┘                        │
│                                                              │
│  ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔ (azalan çizgi) │
└──────────────────────────────────────────────────────────────┘
```
- Tam ekran, `--bg` %96 opak. Arkadaki site hafifçe seçilir ama kullanılamaz: tıklama, kaydırma ve klavye engellenir.
- Geri sayım rakamı `--warn`, Geist 200 `tabular-nums`, 120 px.
- En altta ekran genişliğinde 2 px `--warn` çizgi, süre boyunca sağdan sola kısalır.
- "Sekmeyi kapat" sekmeyi kapatır (`chrome.tabs.remove`).
- **İhlal olunca:** Rakam ve çizgi `--danger` olur, içerik `--t-base` sürede değişir:
  ```
                         Tur durdu
                       25 dk silindi
                       [ Sekmeyi kapat ]
  ```
  Perde açık kalır, sayfa kullanılamaz. Kullanıcı sekmeyi kapatır.
- **Teknik:** Perde `closed` modda bir **Shadow DOM** içinde çizilir. Kendi fontu ve stilleri vardır, sitenin CSS'inden etkilenmez. `z-index: 2147483647`. Site perdeyi DOM'dan silerse eklenti yeniden ekler (`MutationObserver`).

### 5.5 İhlal sonrası site (odak sitesinde)

Kullanıcı odak sitesine döndüğünde ana sayfa normal görünür. Bugünün süresinin altında bir kerelik, `--danger` renkli küçük bir satır olur: `Tur durdu · instagram.com · 25 dk silindi`. Satır sağdaki `×` ile kapatılır. Sayfanın kenarlarında 900 ms süren hafif bir kırmızı iç parlama görünür (inset kenar, opaklık 0 → 0.35 → 0). Reduced-motion'da parlama yok.

### 5.6 Geçmiş

```
Geçmiş
─────────────────────────────────────────────────────────────
 Bu yıl 412 sa · 187 aktif gün · 🔥 12 · En uzun 34
 [ 53 × 7 ısı haritası ............................... ]
  Az ▪▪▪▪▪ Çok

 Aylar
 Aralık 2026   62 sa 10 dk   24 gün   ort. 2 sa 00 dk
 Kasım 2026    48 sa 30 dk   21 gün   ort. 1 sa 37 dk
 Ekim 2026     31 sa 05 dk   15 gün   ort. 1 sa 00 dk

 Haftalık                          En verimli saatler
 Bu hafta  14 sa 20 dk             Pzt ░░▒▓▓░░░░▒▒░ ...
 Geçen     11 sa 05 dk             Sal ░░▒▓█▓░░░▒▒░ ...
 Ortalama   2 sa 03 dk             ...  (7 × 24 ızgara)
 En çok    Salı                     00   06   12   18
 [ son 8 hafta çubuk grafik ]

 Dikkat dağıtıcılar · son 30 gün   Dersler   [Bu hafta ▾]
 instagram.com     12 uyarı · 2 ihlal · 50 dk   Matematik ██████ 6 sa
 youtube.com/shorts 5 uyarı · 0 ihlal           Fizik     ████   4 sa
 x.com              3 uyarı · 1 ihlal · 25 dk   Genel     ██     2 sa
```
- Masaüstünde iki sütunlu ızgara, mobilde tek sütun. Her bölüm bir `--surface` kart.
- **Isı haritası hücresi:** 11 × 11 px, 3 px boşluk, köşe 2 px. Ay adları üstte, `Pzt / Çar / Cum` solda (`--fs-xs --muted`). Hover'da hücrede 1 px `--text-2` kenar ve ipucu kutusu. Klavyeyle ok tuşlarıyla gezilebilir.
- **Aylar (v0'da var):** Isı haritasının hemen altında, tam genişlik `--surface` kart. Her satır `--fs-md`, rakamlar Geist `tabular-nums` ve sağa hizalı sütunlar, ay adı `--text`, diğerleri `--text-2`. İçinde bulunulan ayın satırında ay adının yanında küçük `--accent` nokta. 12'den fazla ay varsa ilk 12 gösterilir, altında `Tümünü göster`.
- **En verimli saatler** aynı yeşil seviyeleri kullanır (göreceli: en yüksek hücre = `--heat-4`).
- **Çubuk grafikler:** `--heat-3` dolgu, köşe 2 px, eksen çizgisi yok, sadece taban çizgisi `--border`. Değer etiketleri çubuğun üstünde `--fs-xs`.
- **Dikkat dağıtıcılarda** ihlal sayısı ve silinen süre `--danger`, diğerleri `--text-2`.
- **Ders renkleri:** 8 renklik sabit palet (sönük tonlar, yeşille karışmayacak): `#7aa2f7 #bb9af7 #e0af68 #f7768e #7dcfff #9ece6a #ff9e64 #c0caf5`
- **Boş durum:** Isı haritası `--heat-0` hücrelerle çizilir, ortasında `Henüz kayıt yok` (`--muted`). Diğer kartlarda tek satır `—`.

### 5.7 Ayarlar

- Tek sütun, en fazla 640 px. Her bölüm bir başlık (`--fs-lg`) ve altında `--surface` kart.
- **Sıkılık** üç seçenekli kart grubu olarak gösterilir. Her kartta: isim, "Uyarı 20 sn · Ceza son 25 dk". Seçili kartta 1 px `--accent` kenar.
- **Dikkat dağıtıcılar:** Satır listesi (alan adı + sağda `×`), altta "Site ekle" girdisi. Geçersiz girdi `--danger` kenar ve tek satır açıklama gösterir.
- **Tehlikeli işlemler** (tümünü sil) en altta, `--danger` metinli buton. Onay penceresinde "SİL" yazdırılır.
- **Kilitli bölüm (çalışırken):** Kart %40 opaklık, başlığın yanında küçük kilit ikonu ve `Çalışırken değiştirilemez` (`--fs-sm --muted`). Girdiler `disabled`.
- Değişiklikler anında kaydedilir. "Kaydet" butonu yok. Kaydedildiğinde sağ altta 1.5 saniyelik küçük bir `Kaydedildi` göstergesi çıkar.

### 5.8 Eklenti açılır penceresi

320 × 200 px, aynı tokenlar:
```
Focus                        v1.0.0
● Siteye bağlı
Durum: Çalışıyor · 1:42:17
Gizli pencere izni: Yok  (Nasıl açılır?)
```

---

## 6. Sekme başlığı ve favicon

| Durum | Başlık | Favicon |
|---|---|---|
| Boşta | `Focus` | Gri halka |
| Çalışıyor | `1:42:17 · Focus` | Yeşil dolu daire |
| Duraklatıldı | `⏸ 1:42:17 · Focus` | Sarı (`--pause`) dolu daire |
| Mola | `Break 4:12 · Focus` | Gri dolu daire |
| Mola bitti (bekliyor) | `● Start · Focus` | Yeşil halka |

- Başlık her saniye güncellenir (arka planda tarayıcı yavaşlatsa da zaman damgasından doğru hesaplanır).
- Favicon 32 × 32 canvas ile çizilir, sadece durum değişince güncellenir.

---

## 7. Bileşen durumları

Her etkileşimli bileşen için: normal, hover, basılı, klavye odağı, devre dışı.
- **Klavye odağı:** 2 px `--accent` dış çizgi, 2 px boşluk (`outline-offset`). Hiçbir yerde `outline: none` bırakılmaz.
- **Devre dışı:** %40 opaklık, `cursor: not-allowed`.
- **Başka sekmede lider varken:** Butonlar devre dışı, üstte `Sayaç başka bir sekmede açık · Bu sekmeye al`.

---

## 8. Erişilebilirlik
- Bütün işlemler klavyeyle yapılabilir. Tab sırası görsel sırayla aynıdır.
- Sayaç ekran okuyucuya her saniye değil, **dakikada bir** okunur (`aria-live="polite"`, ayrı gizli öğe).
- Isı haritası hücrelerinde `aria-label="December 17, 2026, 3 hours 40 minutes"`.
- Uyarı perdesi `role="alertdialog"`, açılınca odak "Sekmeyi kapat" butonuna gider.
- Dokunma hedefleri en az 44 × 44 px.

---

## 9. Logo ve ikon (taslak)
Basit bir halka ve içinde dolu bir nokta: "odak noktası". Tek renk (`--text` ya da `--accent`). Favicon ile aynı dil. Kalıcı isim seçilince son hali verilir.
