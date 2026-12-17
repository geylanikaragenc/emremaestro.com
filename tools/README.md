# ANAHTAR yayın adımları

1. Mevcut bölüm kaydındaki drive alanını koru. İsteğe bağlı olarak aynı alan adında sunulan video ve altyazıları aşağıdaki biçimde ekle. Yalnızca mevcut dosyalar için alan tanımla.

    `"video": "/media/1.mp4", "altyazi": {"tr": "/media/1-tr.vtt", "en": "/media/1-en.vtt"}`

2. Yakında yayımlanacak bölüm için kesin tarih biliniyorsa tarih alanına saat dilimiyle ISO 8601 değeri yaz. Geri sayım, yakinda alanı doğru olan ilk bölümde çalışır. Yayında durumuna geçmek için yakinda alanını kaldır ve dizi durumunu güncelle.
3. Proje kökünde `python3 tools/pages.py` ile bölüm ve karakter sayfalarını, RSS dosyasını ve site haritasını yenile. Bölüm sayfaları Drive oynatıcısı kullanır. Ana sayfada doğrudan video seçeneği zaman kaydı ve bölüm geçişini etkinleştirir.
4. Yayın öncesi ilk ve son bölümü, Drive bağlantısını, varsa altyazıları ve paylaşım bağlantılarını kontrol et. Paylaşıma kapalı veya lisanssız içeriği ekleme.
