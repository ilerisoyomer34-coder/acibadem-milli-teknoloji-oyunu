// Profil resimleri: milli teknoloji temalı yuvarlak resimler (public/avatar/<id>.jpg). Hem tarayıcıda hem sunucuda kullanılır.
// Yeni resim eklemek için public/avatar/ klasörüne 288x288 boyutunda <id>.jpg koyun ve listeye {id, ad, renk} satırı ekleyin.
// "renk", resim yüklenene kadar dairenin arkasında görünen renktir (resmin kenar rengi).
(function (kok) {
  const liste = [
    { id: 'jet',        ad: 'Savaş uçağı',         renk: '#01285A' },
    { id: 'helikopter', ad: 'Helikopter',          renk: '#C9821B' },
    { id: 'uydu',       ad: 'Uydu',                renk: '#005EE2' },
    { id: 'roket',      ad: 'Roket',               renk: '#6328A1' },
    { id: 'otomobil',   ad: 'Elektrikli otomobil', renk: '#02894D' },
    { id: 'gemi',       ad: 'Gemi',                renk: '#003060' },
    { id: 'robot',      ad: 'Robot',               renk: '#FB7005' },
    { id: 'ucak',       ad: 'Yolcu uçağı',         renk: '#028C95' }
  ];
  const bul = id => liste.find(a => a.id === id);
  const api = {
    liste,
    gecerli: id => !!bul(id),
    // id tanımsızsa boş metin döner; böylece resim seçmeyen oyuncuda hiçbir şey çizilmez.
    html(id, px) {
      const a = bul(id); if (!a) return '';
      return `<img class="av" src="/avatar/${a.id}.jpg" width="${px}" height="${px}" alt="${a.ad}" draggable="false" style="background:${a.renk}">`;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else kok.AVATAR = api;
})(this);
