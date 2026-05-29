# Proje Raporu: Turing Makinesi ile Araç Plaka Formatı Tanıyıcı

## 1. Problem Tanımı
Bu projede, belirli bir dilin (formatın) araç plaka tanıma kurallarına uygunluğunu doğrulayan Tek Bantlı Deterministik bir Turing Makinesi (TM) modeli tasarlanmış ve Python diliyle simüle edilmiştir. 

Gerçek dünya sistemlerinde otopark otomasyonları, EDS (Elektronik Denetleme Sistemi) ve trafik kameraları araç plakalarının doğruluğunu ve format uyumluluğunu kontrol eder. Bu proje, bu kontrol sürecini yazılım kütüphaneleriyle dize analiz etmek yerine en temel hesaplama modeli olan Turing Makinesi durum geçişleri ve bant hareketleri ile gerçekleştirmeyi amaçlamaktadır.

---

## 2. Tanınan Dilin Açıklaması
Makinenin tanıyacağı dil, Türkiye'deki yaygın plaka standartlarından birini temsil eden `NNLLNNN` formatıdır.
Burada:
- `N` $\in \{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\}$ (Rakam)
- `L` $\in \{A, B, C, ..., Z\}$ (Büyük Harf)

### Dilin Matematiksel İfadesi:
$$L = \{ d_1 d_2 c_1 c_2 d_3 d_4 d_5 \mid d_i \in \{0..9\}, c_i \in \{A..Z\} \}$$

### Format Kuralları (Kritik Tasarım Gereksinimleri):
1. Girdi uzunluğu tam olarak **7 karakter** olmalıdır.
2. İlk iki karakter rakam (`N`) olmalıdır.
3. Üçüncü ve dördüncü karakter büyük harf (`L`) olmalıdır.
4. Son üç karakter rakam (`N`) olmalıdır.
5. Küçük harfler (`a-z`) kabul edilmemelidir.
6. Karakterlerin sırasında herhangi bir sapma veya eksik/fazla karakter olması durumunda girdi reddedilmelidir.

---

## 3. Turing Makinesi Modeli
Tasarlanan Turing Makinesi biçimsel tanımı şu şekildedir:

$$M = (Q, \Sigma, \Gamma, \text{q}_0, \delta, \text{halt\_accept}, \text{halt\_reject})$$

- **Durumlar Kümesi ($Q$):** $\{q_0, q_1, q_2, q_3, q_4, q_5, q_6, q_7, \text{halt\_accept}, \text{halt\_reject}\}$
- **Giriş Alfabesi ($\Sigma$):** $\{0..9\} \cup \{A..Z\}$
- **Bant Alfabesi ($\Gamma$):** $\{0..9\} \cup \{A..Z\} \cup \{\_\}$ (burada `_` boşluk karakteridir)
- **Başlangıç Durumu:** $q_0$
- **Kabul Durumu ($q_{accept}$):** `halt_accept`
- **Red Durumu ($q_{reject}$):** `halt_reject`

---

## 4. Durumların (States) Açıklaması

- **`q0` (Başlangıç Durumu):** 1. karakterin rakam olmasını kontrol eder. Eğer girdi rakamsa durum `q1`'e geçer ve kafa sağa (R) hareket eder. Aksi halde `halt_reject` durumuna düşer.
- **`q1`:** 2. karakterin rakam olmasını kontrol eder. Rakam ise durum `q2`'ye geçer, kafa sağa gider. Aksi halde `halt_reject`.
- **`q2`:** 3. karakterin büyük harf olmasını kontrol eder. Harf ise `q3` durumuna geçer, kafa sağa gider. Aksi halde `halt_reject`.
- **`q3`:** 4. karakterin büyük harf olmasını kontrol eder. Harf ise `q4` durumuna geçer, kafa sağa gider. Aksi halde `halt_reject`.
- **`q4`:** 5. karakterin rakam olmasını kontrol eder (üçlü rakam grubunun ilki). Rakam ise `q5`'e geçer, kafa sağa gider. Aksi halde `halt_reject`.
- **`q5`:** 6. karakterin rakam olmasını kontrol eder (üçlü rakam grubunun ikincisi). Rakam ise `q6`'ya geçer, kafa sağa gider. Aksi halde `halt_reject`.
- **`q6`:** 7. karakterin rakam olmasını kontrol eder (üçlü rakam grubunun üçüncüsü). Rakam ise `q7`'ye geçer, kafa sağa gider. Aksi halde `halt_reject`.
- **`q7`:** Girdi sonu kontrolünü yapar. Plakanın tam olarak 7 karakter olmasını garantilemek için bu durumdayken kafanın boşluk (`_`) okuması gerekir. Boşluk okunursa `halt_accept` durumuna geçer ve plaka kabul edilir. Eğer boşluk yerine başka bir karakter okunursa (fazladan karakter durumu), `halt_reject` durumuna düşer.

---

## 5. Geçiş Mantığı ve Geçiş Tablosu (Transition Table)

Geçiş fonksiyonları $\delta(q, \sigma) \rightarrow (q', \sigma', D)$ şeklinde tanımlanmıştır. Karakterler değiştirilmeden bant üzerinde bırakılır ($\sigma' = \sigma$).

| Durum | Okunan Sembol ($\sigma$) | Yeni Durum ($q'$) | Yazılan Sembol ($\sigma'$) | Hareket ($D$) | Koşul / Açıklama |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **`q0`** | `0`–`9` | `q1` | Aynısı | R | İlk karakter rakam olmalıdır. |
| **`q1`** | `0`–`9` | `q2` | Aynısı | R | İkinci karakter rakam olmalıdır. |
| **`q2`** | `A`–`Z` | `q3` | Aynısı | R | Üçüncü karakter büyük harf olmalıdır. |
| **`q3`** | `A`–`Z` | `q4` | Aynısı | R | Dördüncü karakter büyük harf olmalıdır. |
| **`q4`** | `0`–`9` | `q5` | Aynısı | R | Beşinci karakter rakam olmalıdır. |
| **`q5`** | `0`–`9` | `q6` | Aynısı | R | Altıncı karakter rakam olmalıdır. |
| **`q6`** | `0`–`9` | `q7` | Aynısı | R | Yedinci karakter rakam olmalıdır. |
| **`q7`** | `_` (Boşluk) | `halt_accept` | `_` | R | Girdi sonu. Plaka tam 7 karakterdir. |
| *Diğer*| *Tanımsız* | `halt_reject` | - | - | Herhangi bir kural dışı okumada durur. |

---

## 6. Durum Geçiş Diyagramı
Aşağıdaki diyagram plaka doğrulama akışını göstermektedir:

```mermaid
stateDiagram-v2
    [*] --> q0 : Plaka Bandı Yüklenir
    q0 --> q1 : Rakam (0-9) okunursa / R
    q0 --> halt_reject : Rakam dışı / RED
    
    q1 --> q2 : Rakam (0-9) okunursa / R
    q1 --> halt_reject : Rakam dışı / RED
    
    q2 --> q3 : Büyük Harf (A-Z) okunursa / R
    q2 --> halt_reject : Harf dışı / RED
    
    q3 --> q4 : Büyük Harf (A-Z) okunursa / R
    q3 --> halt_reject : Harf dışı / RED
    
    q4 --> q5 : Rakam (0-9) okunursa / R
    q4 --> halt_reject : Rakam dışı / RED
    
    q5 --> q6 : Rakam (0-9) okunursa / R
    q5 --> halt_reject : Rakam dışı / RED
    
    q6 --> q7 : Rakam (0-9) okunursa / R
    q6 --> halt_reject : Rakam dışı / RED
    
    q7 --> halt_accept : Boşluk (_) okunursa / R (KABUL)
    q7 --> halt_reject : Boşluk dışı (Fazla Karakter) / RED
```

---

## 7. Girdi-Çıktı Örnekleri (Test Cases)

Sistem hem 5 geçerli hem de 7 farklı geçersiz (farklı hata türlerini içeren) plaka girdisiyle test edilmiştir. Sonuçlar şu şekildedir:

### A. Geçerli Plakalar (KABUL)
1. **`55AB123`**: 9 adımda `halt_accept` durumuna ulaşmıştır. (Doğru format)
2. **`34TR456`**: 9 adımda `halt_accept` durumuna ulaşmıştır. (Doğru format)
3. **`06AA789`**: 9 adımda `halt_accept` durumuna ulaşmıştır. (Doğru format)
4. **`35IZ350`**: 9 adımda `halt_accept` durumuna ulaşmıştır. (Doğru format)
5. **`01AD999`**: 9 adımda `halt_accept` durumuna ulaşmıştır. (Doğru format)

### B. Geçersiz Plakalar (RED)
1. **`5AB123`**: 2. adımda `q1` durumundayken harf okunduğu için reddedilmiştir. (Eksik rakam, uzunluk 6)
2. **`555AB12`**: 3. adımda `q2` durumundayken rakam okunduğu için reddedilmiştir. (Harf yerinde rakam var)
3. **`34A1234`**: 4. adımda `q3` durumundayken rakam okunduğu için reddedilmiştir. (Eksik harf)
4. **`AB34123`**: 1. adımda `q0` durumundayken harf okunduğu için hemen reddedilmiştir. (Yanlış sıra)
5. **`34AB12X`**: 7. adımda `q6` durumundayken harf (`X`) okunduğu için reddedilmiştir. (Son karakter harf)
6. **`55ab123`**: 3. adımda `q2` durumundayken küçük harf (`a`) okunduğu için reddedilmiştir. (Küçük harf kabul edilmez)
7. **`06AA7890`**: 8. adımda `q7` durumundayken boşluk yerine `0` okunduğu için reddedilmiştir. (Fazla karakter, uzunluk 8)

---

## 8. Çalıştırma Kılavuzu

Proje harici kütüphane bağımlılığı olmaksızın çalışır.

### Web Sunucu Modu:
Terminalden proje dizininde şu komut çalıştırılır:
```bash
python main.py
```
Otomatik olarak açılan `http://localhost:8000` arayüzünden test butonlarına tıklayarak veya kendi girdilerinizi yazarak ANPR tarama animasyonunu, taranan plaka harfini ve bariyer açılma/kapanma durumunu izleyebilirsiniz.

### Terminal (CLI) Modu:
Terminal üzerinden doğrulamayı adım adım izlemek için:
```bash
python main.py --cli --plate 34TR456
```

---

## 9. Sonuç ve Değerlendirme
Tasarlanan Turing Makinesi, araç plaka tanıyıcı dilini eksiksiz ve kararlı bir şekilde tanımaktadır. Durum geçişleri (q0 - q7) plakanın her bir karakterinin semantik ve sözdizimsel doğruluğunu kontrol etmekte, girdinin eksik, fazla veya yanlış sırada olması durumlarını if-else kullanmadan, tamamen Turing kuralları çerçevesinde reddetmektedir. Uygulamanın web arayüzü sayesinde ANPR (plaka okuma kamerası) simülasyonu görsel bir bütünlükle doğrulanmıştır.
