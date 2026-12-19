# CLAUDE.md — Focus

Üniversite öğrencileri için odak uygulaması: siyah temalı web sitesi + dikkat dağıtıcı siteleri yakalayan tarayıcı eklentisi.

**Kaynak dokümanlar (işe başlamadan önce ilgili bölümü oku):**
- `docs/PLAN.md`: Ürün ve teknik plan. **Bölüm 2 "Karar Kaydı" kesindir.**
- `docs/DESIGN.md`: Görünüm, tokenlar, ekranlar, metinler
- `docs/PROGRESS.md`: Ne yapıldı, ne kaldı (her aşama sonunda güncelle)

Plan, tasarım ve kod çelişirse dur ve sor. Karar Kaydı'nda "yok" denen bir şeyi ekleme. **K30'daki özellikleri asla önerme.**
Amaç odaklanmak, ürün büyütmek ya da para kazanmak değil. Basit olan her zaman tercih edilir.

## Şu anki hedef: v0
`docs/PLAN.md` bölüm 9. Sadece v0 Milestone'ları (M0–M3) üzerinde çalış. v0'da olmayanları (Pomodoro, dersler, Hafif/Sert profiller, istatistikler, Firefox, İngilizce, PWA) **yapma**, ama kodu onları sonradan eklemeyi zorlaştırmayacak şekilde yaz.

## Çalışma şekli (K34): kullanıcı ders çalışıyor, seni molalarda kontrol ediyor
Kullanıcı sen çalışırken ders çalışıyor ve sadece molalarda (yaklaşık 50 dakikada bir) bakıyor. Onu gereksiz yere bölme.

1. **İş başında tek onay:** Kullanıcı "Issue #N'yi yap" deyince Issue'yu oku ve **kısa bir plan** sun: ne yapacaksın, hangi dosyalar, nasıl test edeceksin (en fazla 10 madde). Onay bekle.
2. **Onaydan sonra sormadan bitir:** Kodu yaz, testleri yaz ve çalıştır, commit at, PR aç, CI'nin yeşil olmasını bekle. Bu sürede soru sorma.
3. **Takılırsan durma:** Planda ya da dokümanlarda cevabı olmayan küçük kararlarda en basit ve en kolay geri alınabilir seçeneği yap, PR açıklamasındaki **"Verdiğim kararlar"** bölümüne yaz. Sadece Karar Kaydı'yla çelişen ya da geri alınması zor bir durumda dur ve sor.
4. **Molada incelenecek PR bırak.** PR açıklaması 2 dakikada okunacak şekilde:
   - **Ne yapıldı** (3–5 madde)
   - **Nasıl denerim:** `pnpm dev` sonrası tıklanacak adımlar, ne görmem gerektiği
   - **Verdiğim kararlar** (varsa)
   - **Bilinen eksikler** (varsa)
   - `Closes #N`
5. Bitince tek satırlık mesaj: "PR #X hazır: [link]". Başka açıklama gerekmez.
6. Bir Issue bitmeden diğerine geçme. Kapsamı genişletme, "bu da olsa iyi olur" diye özellik ekleme. Yeni fikirleri `gh issue create` ile not al.
7. Aşama (Milestone) bitince `docs/PROGRESS.md` dosyasını güncelleyen ayrı küçük bir PR aç.

## Git ve GitHub (`gh` CLI ile)
Ayrıntılar `docs/PLAN.md` bölüm 10'da. Kısaca:
1. İşe başlamadan: `git checkout main && git pull`, ilgili Issue'yu oku (`gh issue view N`).
2. Dal aç: `git checkout -b m1/kisa-aciklama`
3. Küçük commit'ler at (İngilizce, conventional commits). Her commit'ten önce `pnpm lint && pnpm typecheck && pnpm test`.
4. Push et ve PR aç: `gh pr create --fill` ya da açıklamalı. Gövdede: ne yapıldı, nasıl test edildi, `Closes #N`.
5. CI'yi bekle: `gh pr checks --watch`. Kırmızıysa düzelt, yeşil olmadan bitti deme.
6. **PR'ı sadece kullanıcı o mesajda açıkça "birleştir" / "merge" dediğinde birleştir. Birleştirdikten sonra `main`'e geç, pull et, dalı sil ve sıradaki Issue'nun planını sun.** Aksi halde PR'ı birleştirme, kullanıcı molada inceler.
7. `main`'e asla doğrudan push etme. `git push --force` kullanma.
8. Yeni bir hata ya da fikir çıkarsa koda gömme. `gh issue create` ile not al ve PR açıklamasında belirt.

## Komutlar
- `pnpm install` · `pnpm dev` (site) · `pnpm --filter extension dev` (eklenti)
- `pnpm test` · `pnpm lint` · `pnpm typecheck` · `pnpm build`

## Değişmez kurallar
- TypeScript strict, `any` yok.
- **Sayaç süre biriktirmez.** Zaman damgası saklanır, süre `Date.now()` ile hesaplanır.
- **Kayıtlar sadece eklenir.** `Round` ve `DistractionEvent` için güncelleme ya da silme kodu yazılmaz ("tümünü sil" hariç).
- `packages/core` saf TypeScript'tir: DOM, tarayıcı API'si, React yok. Her fonksiyonun testi olur. Durum makinesi, ceza hesabı, kural motoru, protokol, gün/seri/istatistik hesapları burada yaşar.
- Site ↔ eklenti mesajları sadece `packages/core/protocol.ts` tiplerini kullanır. Ceza hesabını **site** yapar, eklenti sadece olay bildirir.
- v1'de sunucu, analitik, dış istek yok (fontlar dahil).
- **Veriye sadece `packages/core/storage.ts` içindeki `Storage` arayüzü üzerinden eriş.** Bileşenler ve store'lar Dexie'yi doğrudan import etmez (K31).
- **Hiçbir şeyi yayınlama.** Yayın (deploy) iş akışı M7'ye kadar yok. CI sadece test eder (K32).
- **Ses yok, tarayıcı bildirimi yok, motivasyon cümlesi yok** (Karar Kaydı K15, K21, K22).
- **Arayüz tamamen İngilizce** (K36). Bütün metinler `apps/web/src/strings.ts` içinde toplanır, bileşenlere gömülmez. Metinler `docs/DESIGN.md` bölüm 2'deki tablonun English sütunundan gelir. Dokümanlar Türkçe olsa da kod, yorumlar, commit'ler, PR'lar ve Issue'lar İngilizce yazılır.
- Renk, boyut, boşluk ve animasyon sadece `docs/DESIGN.md` bölüm 3'teki tokenlardan gelir. Gölge yok.
- Erişilebilirlik: Klavyeyle tam kullanım, görünür odak çerçevesi, `prefers-reduced-motion` desteği.
- Eklenti: Sadece odak sitesinin origin'inden (ve geliştirmede `localhost`'tan) mesaj kabul et. Ziyaret edilen adresleri kaydetme ya da gönderme. Sadece eşleşen dikkat dağıtıcı alan adını ilet.

## Kod stili
- Küçük, tek işi yapan bileşenler ve fonksiyonlar
- Kod içi isimler İngilizce, kullanıcı metinleri `strings.ts` içinde
- Yorumlar "neden"i açıklar
