const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'components/BeritaAgenda.jsx',
  'components/SeputarKecamatan.jsx',
  'components/Artikel.jsx',
  'components/LinkTerkaitSosmed.jsx',
  'components/HeroSection.jsx',
  'components/CTABanner.jsx',
  'components/TopNav.jsx',
  'pages/PublicProfilePage.jsx',
  'index.css'
];

function processFile(filePath) {
  const fullPath = path.join(__dirname, filePath);
  if (!fs.existsSync(fullPath)) {
    console.log(`Skipping ${fullPath} - not found`);
    return;
  }
  
  let content = fs.readFileSync(fullPath, 'utf8');
  let changed = false;

  // Add region prop to components if not present
  if (filePath.startsWith('components/') && !content.includes('({ region })') && !content.includes('({ region')) {
    content = content.replace(/const (\w+) = \(\) => {/, 'const $1 = ({ region }) => {');
    changed = true;
  }
  
  // Add isDesa
  if (filePath.startsWith('components/') && !content.includes('const isDesa')) {
    content = content.replace(/const (\w+) = \(\{? ?region ?\}?\) => {/, 'const $1 = ({ region }) => {\n  const isDesa = region?.type === \'desa\';');
    changed = true;
  }

  // Handle specific text replacements (Lorem ipsum)
  if (filePath === 'components/BeritaAgenda.jsx') {
    content = content.replace(/Agenda Kota Tasikmalaya/g, 'Lorem Ipsum Dolor');
    content = content.replace(/Dapatkan informasi terkait semua kegiatan yang dilakukan di Kota Tasikmalaya/g, 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor');
    content = content.replace(/Musrenbang Tingkat Kelurahan Indihiang/g, 'Lorem Ipsum Dolor Sit Amet');
    content = content.replace(/Rabu, 08 Januari 2025 Pelaksanaan Musrenbang Tingkat Kelurahan Indihiang bertempat di Gor Kelurahan, dengan tema "Percepatan Pertumbuhan Ekonomi dan Peningkatan Pelayanan Dasar\.\.\./g, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...');
    content = content.replace(/Nama Agenda/g, 'Lorem Ipsum');
    changed = true;
  } else if (filePath === 'components/SeputarKecamatan.jsx') {
    content = content.replace(/Seputar Kecamatan/g, 'Lorem Ipsum Dolor');
    content = content.replace(/Cari tahu apa saja yang ada di Kecamatan Cibeureum mulai dari Sejarah, Geografis, hingga Demografis\./g, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.');
    content = content.replace(/Terdapat 9 Kelurahan dari Kecamatan Cibeureum/g, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.');
    changed = true;
  } else if (filePath === 'components/Artikel.jsx') {
    content = content.replace(/Artikel Terbaru/g, 'Lorem Ipsum Terbaru');
    content = content.replace(/Artikel terbaru di Kecamatan Cibeureum/g, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.');
    content = content.replace(/Kecamatan Cibeureum Gelar Pasukan Pengamanan Pemilu 2024/g, 'Lorem Ipsum Dolor Sit Amet Consectetur');
    content = content.replace(/Peringatan Hari Kemerdekaan RI ke-78 Tingkat Kecamatan/g, 'Lorem Ipsum Dolor Sit Amet Consectetur');
    content = content.replace(/Sosialisasi Pencegahan Stunting di Posyandu Melati/g, 'Lorem Ipsum Dolor Sit Amet Consectetur');
    content = content.replace(/Kunjungan Kerja Walikota ke Kampung Madu/g, 'Lorem Ipsum Dolor Sit Amet Consectetur');
    changed = true;
  } else if (filePath === 'components/HeroSection.jsx') {
    content = content.replace(/Temukan Informasi Publik dari Pemerintah Daerah dengan Mudah, Cepat, dan Transparan\./g, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.');
    content = content.replace(/Selamat Datang di Portal Resmi/g, 'Lorem Ipsum Dolor Sit Amet');
    content = content.replace(/Layanan Publik/g, 'Lorem Ipsum');
    content = content.replace(/Statistik/g, 'Lorem Ipsum');
  }

  // Replace colors
  if (filePath.endsWith('.jsx')) {
    // For standard #1e8ff1
    content = content.replace(/bg-\[#1e8ff1\]/g, '`${isDesa ? \'bg-[#1FB767]\' : \'bg-[#1e8ff1]\'}`');
    content = content.replace(/text-\[#1e8ff1\]/g, '`${isDesa ? \'text-[#1FB767]\' : \'text-[#1e8ff1]\'}`');
    content = content.replace(/border-\[#1e8ff1\]/g, '`${isDesa ? \'border-[#1FB767]\' : \'border-[#1e8ff1]\'}`');
    
    // Convert className="... " to className={`... `} if we injected interpolation
    content = content.replace(/className="([^"]*\$\{isDesa[^"]*)"/g, 'className={`$1`}');
    
    // Deal with existing interpolated strings that had #1e8ff1
    // (This regex is basic, might need manual check, but let's try)
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  }
}

filesToProcess.forEach(processFile);
