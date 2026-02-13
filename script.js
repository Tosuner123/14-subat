document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. GİRİŞ EKRANI VE INTRO SESİ ---
    const overlay = document.getElementById('overlay');
    const startButton = document.getElementById('startButton');
    const introAudio = document.getElementById('introAudio');

    if (startButton) {
        startButton.addEventListener('click', function() {
            if (introAudio) {
                introAudio.volume = 0.5;
                introAudio.play().catch(function(error) {
                    console.log("Ses çalma hatası:", error);
                });
            }
            overlay.style.opacity = '0';
            setTimeout(function() {
                overlay.style.display = 'none';
            }, 1000);
        });
    }

    // --- 2. GELİŞMİŞ MÜZİK ÇALAR ---
    
    // Şarkı Listesi
    const sarkiListesi = [
        {
            baslik: "Kurşun Adres Sormaz Ki",
            sanatci: "Yıldız Tilbe",
            dosya: "assets/sarki1.mp3",
            kapak: "assets/cover1.jpg"
        },
        {
            baslik: "Sensiz Olmaz",
            sanatci: "Yalın",
            dosya: "assets/sarki2.mp3",
            kapak: "assets/cover2.jpg"
        },
        {
            baslik: "İşim Olmaz",
            sanatci: "Tarkan",
            dosya: "assets/sarki3.mp3",
            kapak: "assets/cover3.jpg"
        },
        {
            baslik: "Bırakmam Doğru Mu?",
            sanatci: "Anıl Piyanci",
            dosya: "assets/sarki4.mp3",
            kapak: "assets/cover4.jpg"
        }
    ];

    let siradakiSarki = 0; 
    let isPlaying = false;

    // HTML Elemanları
    const playerBox = document.getElementById('musicPlayer');
    const openPlayerBtn = document.getElementById('openPlayerBtn');
    const closePlayerBtn = document.getElementById('closePlayerBtn');
    const mainAudio = document.getElementById('mainAudio');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const playlistUl = document.getElementById('playlist');
    
    const currentTitle = document.getElementById('currentTitle');
    const currentArtist = document.getElementById('currentArtist');
    const currentCover = document.getElementById('currentCover');

    // YENİ: Progress Bar Elemanları
    const progressBar = document.getElementById('progressBar');
    const currentTimeEl = document.getElementById('currentTime');
    const durationEl = document.getElementById('duration');

    // 1. Oynatıcıyı Aç/Kapa
    openPlayerBtn.addEventListener('click', () => {
        playerBox.classList.toggle('hidden');
    });

    closePlayerBtn.addEventListener('click', () => {
        playerBox.classList.add('hidden');
    });

    // 2. Şarkıyı Yükle
    function loadSong(index) {
        const sarki = sarkiListesi[index];
        mainAudio.src = sarki.dosya;
        currentTitle.textContent = sarki.baslik;
        currentArtist.textContent = sarki.sanatci;
        currentCover.src = sarki.kapak;
        
        // Şarkı değişince barı sıfırla
        progressBar.value = 0;
        currentTimeEl.textContent = "0:00";
        durationEl.textContent = "0:00"; // Yüklenince güncellenecek

        updatePlaylistUI(index);
    }

    // 3. Oynat / Durdur
    function togglePlay() {
        if (introAudio && !introAudio.paused) {
            introAudio.pause();
        }

        if (mainAudio.paused) {
            mainAudio.play();
            playPauseBtn.textContent = "⏸";
            isPlaying = true;
        } else {
            mainAudio.pause();
            playPauseBtn.textContent = "▶";
            isPlaying = false;
        }
    }

    playPauseBtn.addEventListener('click', togglePlay);

    // 4. İleri / Geri Butonları
    nextBtn.addEventListener('click', () => {
        siradakiSarki = (siradakiSarki + 1) % sarkiListesi.length;
        loadSong(siradakiSarki);
        mainAudio.play();
        playPauseBtn.textContent = "⏸";
    });

    prevBtn.addEventListener('click', () => {
        siradakiSarki = (siradakiSarki - 1 + sarkiListesi.length) % sarkiListesi.length;
        loadSong(siradakiSarki);
        mainAudio.play();
        playPauseBtn.textContent = "⏸";
    });

    // --- YENİ: PROGRESS BAR MANTIĞI ---

    // Şarkı ilerledikçe çalışır
    mainAudio.addEventListener('timeupdate', () => {
        // Şarkının toplam süresi ve o anki süresi
        const duration = mainAudio.duration;
        const currentTime = mainAudio.currentTime;

        if (!isNaN(duration)) {
            // Barın maksimum değerini şarkı süresi yap
            progressBar.max = duration;
            // Barın o anki değerini güncelle
            progressBar.value = currentTime;

            // Yazıları güncelle (Dakika:Saniye formatı)
            currentTimeEl.textContent = formatTime(currentTime);
            durationEl.textContent = formatTime(duration);
        }
    });

    // Kullanıcı barı elle kaydırırsa
    progressBar.addEventListener('input', () => {
        mainAudio.currentTime = progressBar.value;
    });

    // Şarkı bitince otomatik sonrakine geç
    mainAudio.addEventListener('ended', () => {
        nextBtn.click();
    });

    // Süreyi 00:00 formatına çeviren fonksiyon
    function formatTime(seconds) {
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    }

    // 5. Listeyi Oluştur
    function createPlaylist() {
        playlistUl.innerHTML = "";
        sarkiListesi.forEach((sarki, index) => {
            const li = document.createElement('li');
            li.textContent = `${index + 1}. ${sarki.baslik}`;
            
            li.addEventListener('click', () => {
                siradakiSarki = index;
                loadSong(siradakiSarki);
                mainAudio.play();
                playPauseBtn.textContent = "⏸";
                
                if (introAudio) introAudio.pause();
            });

            playlistUl.appendChild(li);
        });
    }

    function updatePlaylistUI(activeIndex) {
        const items = playlistUl.querySelectorAll('li');
        items.forEach((item, index) => {
            if (index === activeIndex) {
                item.classList.add('active-song');
            } else {
                item.classList.remove('active-song');
            }
        });
    }

    // Başlangıç
    loadSong(siradakiSarki);
    createPlaylist();
   // --- 3. SENİNLE GEÇEN SÜRE SAYACI ---

   
    const baslangicTarihi = new Date(2024, 7, 28, 2, 55); 

    function sureyiGuncelle() {
        const simdi = new Date();
        const fark = simdi - baslangicTarihi;

        // Fark negatifse (gelecek tarihse) 0 göster
        if (fark < 0) {
             const sayacElementi = document.getElementById('counter');
             if(sayacElementi) sayacElementi.innerHTML = "Zamanın Başlamasına Az Kaldı...";
             return;
        }

        // Hesaplamalar
        const gun = Math.floor(fark / (1000 * 60 * 60 * 24));
        const saat = Math.floor((fark % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const dakika = Math.floor((fark % (1000 * 60 * 60)) / (1000 * 60));
        const saniye = Math.floor((fark % (1000 * 60)) / 1000);

        // Ekrana Yazdır
        const sayacElementi = document.getElementById('counter');
        if (sayacElementi) {
            sayacElementi.innerHTML = `${gun} Gün, ${saat} Saat, ${dakika} Dakika, ${saniye} Saniye`;
        }
    }

    // Her saniye güncelle
    setInterval(sureyiGuncelle, 1000);
    sureyiGuncelle(); // Sayfa açılır açılmaz hemen göster
});