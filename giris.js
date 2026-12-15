'use strict';

// Deneme girişi: ogrenciler.csv'yi okur, şifreyi PBKDF2-SHA256 ile özetleyip listedeki özetle
// karşılaştırır. Sahte veriyle akışı göstermek içindir; gerçek giriş sunucuda (LDAP) yapılacak.

const KILIT = { deneme: 5, sureMs: 60000 };

/** Basit CSV: virgülle ayrılmış, tırnaksız alanlar; ilk satır başlık. */
function csvOku(metin) {
  const satirlar = metin.replace(/^﻿/, '').split(/\r?\n/).filter(s => s.trim());
  const basliklar = satirlar[0].split(',').map(b => b.trim());
  return satirlar.slice(1).map(s => {
    const alanlar = s.split(',');
    return Object.fromEntries(basliklar.map((b, i) => [b, (alanlar[i] || '').trim()]));
  });
}

const base64 = metin => Uint8Array.from(atob(metin), c => c.charCodeAt(0));

async function sifreUyuyor(sifre, kayitli) {
  const [tur, adim, tuz, ozet] = String(kayitli || '').split('$');
  if (tur !== 'pbkdf2-sha256' || !tuz || !ozet) return false;
  const anahtar = await crypto.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveBits']);
  const bitler = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: base64(tuz), iterations: Number(adim) }, anahtar, 256));
  const beklenen = base64(ozet);
  if (bitler.length !== beklenen.length) return false;
  let fark = 0;
  for (let i = 0; i < bitler.length; i++) fark |= bitler[i] ^ beklenen[i];
  return fark === 0;
}

const yukle = dosya => fetch(dosya, { cache: 'no-store' }).then(y => { if (!y.ok) throw new Error(dosya); return y.text(); }).then(csvOku);

const sonuc = document.getElementById('sonuc');
const dugme = document.getElementById('dugme');
let hatali = 0;
let kilitBitis = 0;

function goster(metin, tur) {
  sonuc.textContent = metin;
  sonuc.className = tur || '';
}

const listeSozu = yukle('ogrenciler.csv');

document.getElementById('form').addEventListener('submit', async olay => {
  olay.preventDefault();
  const no = document.getElementById('no').value.trim();
  const sifre = document.getElementById('sifre').value;
  if (Date.now() < kilitBitis) return goster(`Çok fazla hatalı deneme. ${Math.ceil((kilitBitis - Date.now()) / 1000)} sn sonra yeniden dene.`, 'hata');
  if (!no || !sifre) return goster('Öğrenci numarası ve şifre gerekli.', 'hata');
  dugme.disabled = true;
  goster('Denetleniyor…');
  try {
    const liste = await listeSozu;
    const ogrenci = liste.find(o => o['Öğrenci No'] === no);
    const uyuyor = ogrenci ? await sifreUyuyor(sifre, ogrenci['Şifre Özeti']) : false;
    if (!uyuyor) {
      hatali++;
      if (hatali >= KILIT.deneme) { kilitBitis = Date.now() + KILIT.sureMs; hatali = 0; }
      // Numara mı şifre mi yanlış, söylenmez.
      return goster('Öğrenci numarası ya da şifre yanlış.', 'hata');
    }
    hatali = 0;
    const basHarf = Array.from(ogrenci['Soyad'] || '')[0];
    goster(`Hoş geldin, ${ogrenci['Ad']}${basHarf ? ` ${basHarf.toLocaleUpperCase('tr')}.` : ''} (${ogrenci['Bölüm']}). Giriş başarılı.`, 'tamam');
    document.getElementById('sifre').value = '';
  } catch {
    goster('Öğrenci listesi yüklenemedi.', 'hata');
  } finally {
    dugme.disabled = false;
  }
});

yukle('deneme-hesaplari.csv').then(hesaplar => {
  const tablo = document.getElementById('hesaplar');
  tablo.replaceChildren();
  const ekle = (hucreler, etiket) => {
    const tr = tablo.insertRow();
    hucreler.forEach(h => { const td = document.createElement(etiket); td.textContent = h; tr.appendChild(td); });
  };
  ekle(['Öğrenci No', 'Şifre', 'Ad Soyad'], 'th');
  hesaplar.forEach(h => ekle([h['Öğrenci No'], h['Şifre'], h['Ad Soyad']], 'td'));
}).catch(() => { document.getElementById('hesaplar').textContent = 'Deneme hesapları yüklenemedi.'; });
