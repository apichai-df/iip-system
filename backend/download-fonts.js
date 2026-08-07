/**
 * รันสคริปต์นี้ 1 ครั้งเพื่อดาวน์โหลดฟอนต์ภาษาไทย
 * คำสั่ง: node download-fonts.js
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const fontsDir = path.join(__dirname, 'fonts');
if (!fs.existsSync(fontsDir)) fs.mkdirSync(fontsDir);

const fonts = [
  {
    name: 'Sarabun-Regular.ttf',
    // Sarabun Regular จาก Google Fonts CDN
    url: 'https://fonts.gstatic.com/s/sarabun/v15/DtVmJx26TKEr37c9YK5sulwm6gDXvwE.ttf'
  },
  {
    name: 'Sarabun-Bold.ttf',
    url: 'https://fonts.gstatic.com/s/sarabun/v15/DtVnJx26TKEr37c9aBBJn1ohxiE.ttf'
  }
];

fonts.forEach(({ name, url }) => {
  const dest = path.join(fontsDir, name);
  const file = fs.createWriteStream(dest);
  https.get(url, res => {
    res.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log(`✅ Downloaded: ${name}`);
    });
  }).on('error', err => {
    fs.unlink(dest, () => {});
    console.error(`❌ Error downloading ${name}:`, err.message);
  });
});
