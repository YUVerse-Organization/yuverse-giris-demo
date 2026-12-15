'use strict';

// SAHTE öğrenci listesini üretir. Gerçek kişi yoktur; 99… numaraları okulun biçimi değildir.
//   ogrenciler.csv          Öğrenci No, Ad, Soyad, Bölüm, Şifre Özeti (şifre yok, yalnız özet)
//   deneme-hesaplari.csv    Öğrenci No, Şifre, Ad Soyad (deneyenler için; sahte olduğundan açık)
//
//   node uret.js
//
// Şifre Özeti: "pbkdf2-sha256$<tur>$<tuz base64>$<özet base64>". Tarayıcı aynı hesabı
// WebCrypto ile yapar (ek kütüphane yok). Her çalıştırmada yeni şifreler üretilir.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TUR = 100000;

const kisiler = [
  ['Ayşe', 'Yılmaz', 'Mimarlık'], ['Mehmet', 'Kaya', 'Bilgisayar Mühendisliği'], ['Zeynep', 'Demir', 'İç Mimarlık'],
  ['Emre', 'Çelik', 'Yazılım Mühendisliği'], ['Elif', 'Şahin', 'Görsel İletişim Tasarımı'], ['Can', 'Öztürk', 'Mimarlık'],
  ['Selin', 'Aydın', 'Endüstriyel Tasarım'], ['Burak', 'Arslan', 'Bilgisayar Mühendisliği'], ['Deniz', 'Koç', 'Tarih'],
  ['İrem', 'Güneş', 'Yeni Medya ve İletişim']
];

function sifreOzeti(sifre) {
  const tuz = crypto.randomBytes(16);
  const ozet = crypto.pbkdf2Sync(sifre, tuz, TUR, 32, 'sha256');
  return `pbkdf2-sha256$${TUR}$${tuz.toString('base64')}$${ozet.toString('base64')}`;
}

const ogrenciler = kisiler.map(([ad, soyad, bolum], i) => ({
  no: String(99000001 + i), ad, soyad, bolum, sifre: `Deneme-${crypto.randomInt(1000, 10000)}`
}));

const satir = alanlar => alanlar.join(',');
const dir = __dirname;
fs.writeFileSync(path.join(dir, 'ogrenciler.csv'), [
  satir(['Öğrenci No', 'Ad', 'Soyad', 'Bölüm', 'Şifre Özeti']),
  ...ogrenciler.map(o => satir([o.no, o.ad, o.soyad, o.bolum, sifreOzeti(o.sifre)]))
].join('\n') + '\n', 'utf8');
fs.writeFileSync(path.join(dir, 'deneme-hesaplari.csv'), [
  satir(['Öğrenci No', 'Şifre', 'Ad Soyad']),
  ...ogrenciler.map(o => satir([o.no, o.sifre, `${o.ad} ${o.soyad}`]))
].join('\n') + '\n', 'utf8');
console.log(`${ogrenciler.length} sahte öğrenci yazıldı: ogrenciler.csv, deneme-hesaplari.csv`);
