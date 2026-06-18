<?php

namespace Database\Seeders;

use App\Models\Infrastructure;
use App\Models\News;
use App\Models\Potency;
use App\Models\Region;
use App\Models\User;
use App\Models\PublicService;
use App\Models\Boundary;
use App\Models\LeaderProfile;
use App\Models\GovernmentStructure;
use App\Models\OrganizationMember;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Guard against production seeding
        if (app()->environment('production')) {
            $this->command->info('Seeding skipped in production environment.');
            return;
        }

        Region::query()->upsert([
            [
                'id' => 'kec_main',
                'name' => 'Kecamatan Cibeureum',
                'subdomain' => 'kecamatan',
                'type' => 'kecamatan',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'kel_ciakar',
                'name' => 'Kelurahan ciakar',
                'subdomain' => 'ciakar',
                'type' => 'desa',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'desa_a',
                'name' => 'Desa A',
                'subdomain' => 'desa-a',
                'type' => 'desa',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 'desa_b',
                'name' => 'Desa B',
                'subdomain' => 'desa-b',
                'type' => 'desa',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ], ['id'], ['name', 'subdomain', 'type', 'updated_at']);

        $superAdmin = User::query()->updateOrCreate(
            ['username' => 'admin.kecamatan'],
            [
                'name' => 'Super Admin Kecamatan',
                'password' => Hash::make('password123'),
                'role' => 'super_admin_kecamatan',
                'is_active' => true,
            ]
        );

        $newsSamples = [
            [
                'region_id' => 'desa_a',
                'user_id' => $superAdmin->id,
                'title' => 'Gotong Royong Perbaikan Jalan Dusun Melati',
                'content' => 'Warga Desa A bersama perangkat desa melakukan gotong royong untuk memperbaiki akses jalan dusun agar distribusi hasil panen lebih lancar.',
                'thumbnail' => 'https://picsum.photos/seed/news-desa-a-1/640/360',
                'visitor' => 35,
            ],
            [
                'region_id' => 'desa_a',
                'user_id' => $superAdmin->id,
                'title' => 'Pelatihan UMKM Olahan Singkong Desa A',
                'content' => 'Pemerintah desa mengadakan pelatihan pengolahan singkong untuk meningkatkan nilai jual produk UMKM lokal.',
                'thumbnail' => 'https://picsum.photos/seed/news-desa-a-2/640/360',
                'visitor' => 19,
            ],
            [
                'region_id' => 'desa_b',
                'user_id' => $superAdmin->id,
                'title' => 'Panen Raya Padi Sawah Desa B',
                'content' => 'Kelompok tani Desa B melaksanakan panen raya padi dengan dukungan alat pertanian dari program kecamatan.',
                'thumbnail' => 'https://picsum.photos/seed/news-desa-b-1/640/360',
                'visitor' => 28,
            ],
            [
                'region_id' => 'desa_b',
                'user_id' => $superAdmin->id,
                'title' => 'Layanan Posyandu Balita Diperluas',
                'content' => 'Jadwal layanan posyandu balita di Desa B kini ditambah menjadi dua kali dalam sebulan untuk meningkatkan cakupan kesehatan anak.',
                'thumbnail' => 'https://picsum.photos/seed/news-desa-b-2/640/360',
                'visitor' => 12,
            ],
            [
                'region_id' => 'kel_ciakar',
                'user_id' => $superAdmin->id,
                'title' => 'ciakar Luncurkan Program Kelurahan Digital',
                'content' => 'Kelurahan ciakar resmi meluncurkan program digitalisasi pelayanan guna mempermudah urusan administratif warga secara cepat dan efisien.',
                'thumbnail' => 'https://picsum.photos/seed/news-ciakar-1/640/360',
                'visitor' => 88,
            ],
            [
                'region_id' => 'kel_ciakar',
                'user_id' => $superAdmin->id,
                'title' => 'Festival Kebudayaan Kelurahan ciakar 2026',
                'content' => 'Menyambut hari jadi, Kelurahan ciakar menyelenggarakan festival kebudayaan yang menampilkan ragam kesenian tradisional khas daerah.',
                'thumbnail' => 'https://picsum.photos/seed/news-ciakar-2/640/360',
                'visitor' => 45,
            ],
        ];

        foreach ($newsSamples as $sample) {
            $slug = Str::slug($sample['title']);
            News::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'region_id' => $sample['region_id'],
                    'user_id' => $sample['user_id'],
                    'title' => $sample['title'],
                    'content' => $sample['content'],
                    'thumbnail' => $sample['thumbnail'],
                    'visitor' => $sample['visitor'],
                ]
            );
        }

        $potencySamples = [
            [
                'region_id' => 'desa_a',
                'name' => 'Sentra Keripik Singkong',
                'description' => 'Produk keripik singkong rumahan dengan kapasitas produksi 150 bungkus per hari dan pemasaran hingga tingkat kecamatan.',
                'thumbnail' => 'https://picsum.photos/seed/potency-desa-a-1/640/360',
            ],
            [
                'region_id' => 'desa_a',
                'name' => 'Budidaya Ikan Lele Kolam Terpal',
                'description' => 'Kelompok pemuda desa mengelola budidaya ikan lele berbasis kolam terpal untuk pasar lokal.',
                'thumbnail' => 'https://picsum.photos/seed/potency-desa-a-2/640/360',
            ],
            [
                'region_id' => 'desa_b',
                'name' => 'Pertanian Padi Organik',
                'description' => 'Lahan sawah organik Desa B menghasilkan beras premium yang dipasarkan melalui koperasi tani.',
                'thumbnail' => 'https://picsum.photos/seed/potency-desa-b-1/640/360',
            ],
            [
                'region_id' => 'desa_b',
                'name' => 'Kerajinan Anyaman Bambu',
                'description' => 'Pengrajin lokal memproduksi keranjang dan perlengkapan rumah tangga berbahan bambu dengan kualitas ekspor.',
                'thumbnail' => 'https://picsum.photos/seed/potency-desa-b-2/640/360',
            ],
            [
                'region_id' => 'kel_ciakar',
                'name' => 'Pertanian Padi Organik Unggul',
                'description' => 'Penerapan teknologi Smart Farming untuk optimalisasi hasil panen padi organik warga Kelurahan ciakar.',
                'thumbnail' => 'https://picsum.photos/seed/potency-ciakar-1/640/360',
            ],
            [
                'region_id' => 'kel_ciakar',
                'name' => 'Sentra Industri Anyaman Mendong',
                'description' => 'Kerajinan anyaman mendong tradisional khas ciakar yang diproduksi oleh ibu-ibu PKK dan dipasarkan secara nasional.',
                'thumbnail' => 'https://picsum.photos/seed/potency-ciakar-2/640/360',
            ],
        ];

        foreach ($potencySamples as $sample) {
            $slug = Str::slug($sample['name']);
            Potency::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'region_id' => $sample['region_id'],
                    'name' => $sample['name'],
                    'description' => $sample['description'],
                    'thumbnail' => $sample['thumbnail'],
                ]
            );
        }

        $infrastructureSamples = [
            [
                'region_id' => 'kel_ciakar', // Mekarsari / ciakar
                'name' => 'Jalan Poros Desa Mekarsari',
                'category' => 'Jalan & Jembatan',
                'address' => 'Dusun Mekarsari, Kelurahan ciakar',
                'latitude' => '-7.321001',
                'longitude' => '110.125430',
                'thumbnail' => 'https://picsum.photos/seed/infra-1/640/360',
                'description' => 'Akses jalan poros desa penghubung antar dusun di wilayah Mekarsari.',
            ],
            [
                'region_id' => 'desa_a', // Sukamaju / desa_a
                'name' => 'SDN 02 Sukamaju',
                'category' => 'Bangunan Publik',
                'address' => 'Dusun Sukamaju, Desa A',
                'latitude' => '-7.320114',
                'longitude' => '110.128987',
                'thumbnail' => 'https://picsum.photos/seed/infra-2/640/360',
                'description' => 'Fasilitas gedung sekolah dasar negeri SDN 02 Sukamaju.',
            ],
            [
                'region_id' => 'desa_b', // Cilincing / desa_b
                'name' => 'Irigasi Sekunder Blok B',
                'category' => 'Irigasi',
                'address' => 'Blok B, Desa B',
                'latitude' => '-7.329874',
                'longitude' => '110.136214',
                'thumbnail' => 'https://picsum.photos/seed/infra-3/640/360',
                'description' => 'Saluran irigasi sekunder untuk pengairan sawah di Blok B.',
            ],
            [
                'region_id' => 'kel_ciakar', // Mekarsari / ciakar
                'name' => 'Lapangan Voli Mekarsari',
                'category' => 'Sarana Olahraga',
                'address' => 'RW 04 Dusun Mekarsari, Kelurahan ciakar',
                'latitude' => '-7.331203',
                'longitude' => '110.133809',
                'thumbnail' => 'https://picsum.photos/seed/infra-4/640/360',
                'description' => 'Fasilitas sarana olahraga lapangan voli untuk warga.',
            ],
        ];

        foreach ($infrastructureSamples as $sample) {
            $slug = Str::slug($sample['name']);
            Infrastructure::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'region_id' => $sample['region_id'],
                    'name' => $sample['name'],
                    'category' => $sample['category'],
                    'address' => $sample['address'],
                    'latitude' => $sample['latitude'],
                    'longitude' => $sample['longitude'],
                    'thumbnail' => $sample['thumbnail'],
                    'description' => $sample['description'],
                ]
            );
        }

        $serviceSamples = [
            [
                'title' => 'Pembuatan Kartu Tanda Penduduk (KTP-el)',
                'description' => 'Pelayanan administrasi kependudukan untuk pembuatan KTP elektronik baru (berusia 17 tahun atau sudah menikah) maupun pelayanan pencetakan ulang KTP-el karena rusak, hilang, atau ada perubahan data elemen kependudukan.',
                'duration' => '1 Hari Kerja (setelah berkas lengkap & perekaman selesai)',
                'cost' => 'Gratis (Rp 0,-)',
                'location' => 'Kantor Kelurahan / Kecamatan Setempat',
                'requirements' => [
                    'Berusia minimal 17 tahun atau sudah/pernah kawin.',
                    'Fotokopi Kartu Keluarga (KK) terbaru yang mencantumkan nama pemohon.',
                    'Fotokopi Akta Kelahiran atau Surat Kenal Lahir.',
                    'KTP-el asli yang rusak (untuk kasus pengajuan penggantian KTP-el rusak).',
                    'Surat Keterangan Kehilangan dari Kepolisian (untuk kasus pengajuan KTP-el hilang).',
                ],
                'procedures' => [
                    'Pemohon membawa berkas persyaratan lengkap ke Seksi Pelayanan Publik di Kantor Kecamatan.',
                    'Petugas melakukan verifikasi berkas dan mencocokkan kesesuaian data pada database kependudukan.',
                    'Pemohon menuju ruang rekam untuk melakukan perekaman biometrik (pas foto wajah, tanda tangan digital, retina mata, dan 10 sidik jari) jika belum pernah merekam.',
                    'Setelah status data tunggal disetujui, KTP-el dicetak oleh petugas operator.',
                    'KTP-el diserahkan kepada pemohon secara langsung tanpa dipungut biaya.',
                ],
                'tips' => 'Perekaman data KTP-el disarankan memakai pakaian berkerah (bukan kaos oblong putih polos) untuk kualitas foto latar belakang yang maksimal.',
                'form_name' => 'Formulir Permohonan KTP Baru (F-1.21)',
                'icon' => 'CreditCard',
            ],
            [
                'title' => 'Penerbitan Kartu Keluarga (KK)',
                'description' => 'Pelayanan pembuatan Kartu Keluarga (KK) baru bagi pasangan pengantin baru, pemecahan KK anggota keluarga, perubahan biodata anggota keluarga (tambah gelar, ubah status pekerjaan/pendidikan), serta penggantian KK karena rusak atau hilang.',
                'duration' => '2 - 3 Hari Kerja',
                'cost' => 'Gratis (Rp 0,-)',
                'location' => 'Kantor Kelurahan / Kecamatan Setempat',
                'requirements' => [
                    'Kartu Keluarga (KK) asli yang lama (jika pecah KK / perubahan data).',
                    'Surat Keterangan Pindah Datang (bagi penduduk pendatang).',
                    'Fotokopi Buku Nikah / Kutipan Akta Perkawinan (bagi pasangan baru atau penambahan status kawin).',
                    'Fotokopi Akta Kelahiran / Surat Kenal Lahir anggota keluarga yang akan ditambahkan.',
                    'Surat Keterangan Kematian (jika pengurangan anggota karena meninggal dunia).',
                    'Surat Keterangan Kehilangan dari Kepolisian (jika KK lama hilang).',
                ],
                'procedures' => [
                    'Pemohon meminta formulir permohonan Kartu Keluarga (F-1.01) ke RT/RW setempat.',
                    'Pemohon mengisi formulir dengan lengkap dan meminta tanda tangan Ketua RT/RW.',
                    'Pemohon membawa formulir beserta dokumen persyaratan pendukung ke Kantor Kelurahan untuk divalidasi dan dibuatkan surat pengantar.',
                    'Membawa berkas kelurahan ke Kantor Kecamatan untuk dientri data kependudukannya ke sistem SIAK terpusat.',
                    'Pencetakan Kartu Keluarga baru menggunakan kertas putih khusus ber-QR code dan penyerahan KK kepada pemohon.',
                ],
                'tips' => 'Sejak peraturan terbaru, Kartu Keluarga dicetak menggunakan kertas HVS 80 gram berukuran A4 berwarna putih dengan kode QR, sehingga Anda dapat mencetaknya sendiri di rumah.',
                'form_name' => 'Formulir Permohonan KK Baru (F-1.01)',
                'icon' => 'Users',
            ],
            [
                'title' => 'Pencatatan Akta Kelahiran',
                'description' => 'Pelayanan penerbitan kutipan Akta Kelahiran sebagai bukti otentik identitas diri anak yang diakui secara hukum, menjamin perlindungan anak, dan mempermudah pengurusan hak sekolah serta bantuan sosial.',
                'duration' => '3 - 5 Hari Kerja',
                'cost' => 'Gratis (Rp 0,-)',
                'location' => 'Kantor Kelurahan / Kecamatan Setempat',
                'requirements' => [
                    'Surat Keterangan Kelahiran asli dari Rumah Sakit / Klinik / Bidan / Penolong Kelahiran.',
                    'Fotokopi Buku Nikah / Akta Perkawinan orang tua.',
                    'Fotokopi Kartu Keluarga (KK) tempat anak akan dimasukkan.',
                    'Fotokopi KTP-el kedua orang tua kandung.',
                    'Fotokopi KTP-el 2 (dua) orang saksi pencatatan kelahiran.',
                ],
                'procedures' => [
                    'Pemohon menyerahkan seluruh berkas persyaratan kelahiran anak ke loket pelayanan di Kecamatan.',
                    'Petugas melakukan pencocokan data orang tua dan saksi-saksi pada database kependudukan.',
                    'Petugas mengunggah dokumen persyaratan ke sistem pencatatan sipil terintegrasi.',
                    'Proses penerbitan Kutipan Akta Kelahiran disetujui secara elektronik oleh pejabat berwenang Disdukcapil.',
                    'Pencetakan Akta Kelahiran baru beserta pembaruan dokumen Kartu Keluarga (KK) orang tua.',
                ],
                'tips' => 'Pencatatan kelahiran anak yang baru lahir sebaiknya dilakukan selambat-lambatnya 60 (enam puluh) hari sejak tanggal kelahiran.',
                'form_name' => 'Surat Pernyataan Tanggung Jawab Mutlak (SPTJM) Kebenaran Data Kelahiran',
                'icon' => 'Baby',
            ],
            [
                'title' => 'Pencatatan Akta Kematian',
                'description' => 'Pelayanan penerbitan akta kematian bagi warga yang meninggal dunia untuk memberikan kepastian hukum status kependudukan, pengurusan santunan kematian, pencairan asuransi, pembagian waris, dan pembaruan data keluarga.',
                'duration' => '2 - 3 Hari Kerja',
                'cost' => 'Gratis (Rp 0,-)',
                'location' => 'Kantor Kelurahan / Kecamatan Setempat',
                'requirements' => [
                    'Surat Kematian asli dari Rumah Sakit / Puskesmas / Dokter (jika meninggal di faskes) ATAU Surat Keterangan Kematian dari Kantor Kelurahan.',
                    'Kartu Keluarga (KK) asli orang yang meninggal dunia.',
                    'KTP-el asli orang yang meninggal dunia (untuk ditarik/dinonaktifkan).',
                    'Fotokopi KTP-el pelapor (ahli waris / ketua RT setempat).',
                    'Fotokopi KTP-el 2 (dua) orang saksi peristiwa kematian.',
                ],
                'procedures' => [
                    'Pelapor meminta Surat Keterangan Kematian di kantor Kelurahan setempat.',
                    'Membawa berkas persyaratan lengkap ke loket pelayanan administrasi kependudukan di Kantor Kecamatan.',
                    'Petugas melakukan proses verifikasi berkas dan menghapus nama almarhum/almarhumah dari KK keluarga.',
                    'Data peristiwa kematian diinput ke dalam sistem kependudukan terintegrasi (SIAK).',
                    'Pencetakan Kutipan Akta Kematian digital ber-QR Code beserta KK baru keluarga.',
                ],
                'tips' => 'Pengurusan Akta Kematian sangat penting bagi tertib administrasi nasional agar alokasi bantuan sosial pemerintah tidak salah sasaran.',
                'form_name' => 'Formulir Pelaporan Kematian (F-2.01)',
                'icon' => 'FileMinus',
            ],
            [
                'title' => 'Surat Keterangan Pindah WNI (SKPWNI)',
                'description' => 'Pelayanan pembuatan surat keterangan perpindahan domisili atau tempat tinggal warga negara Indonesia antar kelurahan, kecamatan, kabupaten/kota, maupun antar provinsi.',
                'duration' => '1 - 2 Hari Kerja',
                'cost' => 'Gratis (Rp 0,-)',
                'location' => 'Kantor Kelurahan Asal & Kecamatan Setempat',
                'requirements' => [
                    'Kartu Keluarga (KK) asli yang bersangkutan.',
                    'KTP-el asli semua anggota keluarga yang ikut pindah.',
                    'Mengisi Formulir Permohonan Pindah (F-1.03) yang disediakan di kelurahan.',
                    'Alamat lengkap tujuan kepindahan (mencantumkan RT, RW, Kelurahan, Kecamatan, Kabupaten/Kota, dan Provinsi).',
                ],
                'procedures' => [
                    'Pemohon datang ke Kantor Kelurahan asal untuk mendapatkan formulir F-1.03 dan ditandatangani Lurah.',
                    'Pemohon membawa dokumen pengantar kelurahan beserta KK dan KTP asli ke loket pelayanan Kantor Kecamatan.',
                    'Petugas melakukan penonaktifan data kependudukan pemohon dari database kecamatan asal.',
                    'Pencetakan lembar Surat Keterangan Pindah Warga Negara Indonesia (SKPWNI) ditandatangani camat/pejabat berwenang.',
                    'KTP asli pemohon ditarik dan lembar SKPWNI diserahkan kepada pemohon untuk didaftarkan ke daerah tujuan.',
                ],
                'tips' => 'Masa berlaku Surat Keterangan Pindah (SKPWNI) adalah 30 hari sejak tanggal diterbitkan.',
                'form_name' => 'Formulir Permohonan Pindah WNI (F-1.03)',
                'icon' => 'ArrowRightLeft',
            ],
            [
                'title' => 'Surat Pengantar Nikah (Model N1 - N4)',
                'description' => 'Pelayanan administrasi kependudukan untuk menerbitkan surat pengantar rekomendasi pernikahan bagi warga yang akan melangsungkan akad pernikahan, sebagai syarat berkas pendaftaran di Kantor Urusan Agama (KUA).',
                'duration' => '1 Hari Kerja',
                'cost' => 'Gratis (Rp 0,-)',
                'location' => 'Kantor Kelurahan Domisili Calon Pengantin',
                'requirements' => [
                    'Surat Pengantar RT/RW setempat.',
                    'Fotokopi Kartu Keluarga (KK) dan KTP-el calon mempelai.',
                    'Fotokopi Akta Kelahiran / Ijazah terakhir calon mempelai.',
                    'Fotokopi KTP-el kedua orang tua calon mempelai.',
                    'Pas foto terbaru latar belakang biru: ukuran 2x3 (4 lembar) dan ukuran 4x6 (2 lembar).',
                    'Surat pernyataan belum pernah menikah ber-meterai (bagi lajang) ATAU Akta Cerai asli / Akta Kematian pasangan (bagi duda/janda).',
                ],
                'procedures' => [
                    'Pemohon datang ke Ketua RT dan RW untuk mendapatkan surat pengantar pernikahan.',
                    'Membawa berkas ke Kantor Kelurahan asal untuk mengisi Formulir N1, N2, dan N4.',
                    'Petugas Kelurahan memverifikasi kesesuaian data kependudukan pemohon di sistem.',
                    'Lurah/Kepala Desa menandatangani berkas formulir pengantar nikah (N1-N4).',
                    'Berkas yang sudah ditandatangani diserahkan kembali kepada pemohon untuk diserahkan ke KUA.',
                ],
                'tips' => 'Pengurusan pengantar nikah di kelurahan sebaiknya diajukan minimal 2-4 minggu sebelum rencana tanggal akad nikah.',
                'form_name' => 'Formulir Surat Pengantar Nikah (Model N1, N2, N4)',
                'icon' => 'Heart',
            ],
        ];

        $regions = ['kec_main', 'kel_ciakar', 'desa_a', 'desa_b'];

        foreach ($regions as $regionId) {
            foreach ($serviceSamples as $sample) {
                $slug = Str::slug($sample['title']);
                PublicService::query()->updateOrCreate(
                    [
                        'region_id' => $regionId,
                        'slug' => $slug,
                    ],
                    [
                        'title' => $sample['title'],
                        'description' => $sample['description'],
                        'duration' => $sample['duration'],
                        'cost' => $sample['cost'],
                        'location' => $sample['location'],
                        'requirements' => $sample['requirements'],
                        'procedures' => $sample['procedures'],
                        'tips' => $sample['tips'],
                        'form_name' => $sample['form_name'],
                        'form_pdf_path' => null, // seeded as null, can be uploaded by admin
                        'icon' => $sample['icon'],
                    ]
                );
            }
        }

        $boundarySamples = [
            'kec_main' => [
                'northern' => 'Kel. Sukamaju Kidul dan Kel. Sirnagalih Kec. Indihiang',
                'southern' => 'Kel. Panyingkiran Kec. Indihiang dan Kel. Sukarindik Kec. Bungursari',
                'eastern' => 'Kel. Sirnagalih dan Kel. Parakanyasag Kec. Indihiang',
                'western' => 'Kel. Sukarindik Kec. Bungursari dan Kel. Sukamaju Kidul Kec. Indihiang',
                'range_to_district_capital' => '0 Km (Pusat Kecamatan)',
                'range_to_city_capital' => '5 Km',
            ],
            'kel_ciakar' => [
                'northern' => 'Kel. Sukamaju Kidul dan Kel. Sirnagalih Kec. Indihiang',
                'southern' => 'Kel. Panyingkiran Kec. Indihiang dan Kel. Sukarindik Kec. Bungursari',
                'eastern' => 'Kel. Sirnagalih dan Kel. Parakanyasag Kec. Indihiang',
                'western' => 'Kel. Sukarindik Kec. Bungursari dan Kel. Sukamaju Kidul Kec. Indihiang',
                'range_to_district_capital' => '2.5 Km',
                'range_to_city_capital' => '7.5 Km',
            ],
            'desa_a' => [
                'northern' => 'Kecamatan Tetangga Utara',
                'southern' => 'Desa B',
                'eastern' => 'Kecamatan Tetangga Timur',
                'western' => 'Hutan Lindung',
                'range_to_district_capital' => '4.2 Km',
                'range_to_city_capital' => '9.2 Km',
            ],
            'desa_b' => [
                'northern' => 'Desa A',
                'southern' => 'Sungai Citarum',
                'eastern' => 'Perkebunan Karet',
                'western' => 'Desa Tetangga Barat',
                'range_to_district_capital' => '6.0 Km',
                'range_to_city_capital' => '11.0 Km',
            ],
        ];

        foreach ($boundarySamples as $regionId => $bounds) {
            Boundary::query()->updateOrCreate(
                ['region_id' => $regionId],
                array_merge($bounds, ['region_id' => $regionId])
            );
        }

        // Seeder Default: Sambutan Pimpinan (Leader Profile)
        $leaderSamples = [
            'kec_main' => [
                'camat_name' => 'Drs. H. Ahmad Fauzi, M.Si',
                'camat_role' => 'Camat Kecamatan Cibeureum',
                'camat_nip' => '197304121998031002',
                'camat_image' => 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300&h=400',
                'greeting_text' => 'Selamat datang di portal resmi Kecamatan Cibeureum. Kami berkomitmen untuk terus meningkatkan kualitas pelayanan publik yang transparan, akuntabel, dan berbasis teknologi guna mewujudkan masyarakat yang sejahtera dan harmonis.',
                'vision' => 'Terwujudnya Kecamatan Cibeureum sebagai pusat pelayanan prima yang unggul, berdaya saing, dan religius di Kabupaten Tasikmalaya.',
                'mission' => "1. Meningkatkan kualitas pelayanan publik berbasis digital yang cepat dan ramah.\n2. Mendorong pertumbuhan ekonomi kreatif, UMKM lokal, dan ketahanan pangan.\n3. Menguatkan sinergi kelembagaan masyarakat dan pembangunan sarana fisik wilayah.\n4. Memelihara keharmonisan sosial serta kelestarian budaya religi setempat.",
                'year_of_service_start' => 2024,
                'year_of_service_end' => 2029,
            ],
            'kel_ciakar' => [
                'camat_name' => 'Budi Raharja, S.IP',
                'camat_role' => 'Lurah Kelurahan ciakar',
                'camat_nip' => '198108152005021003',
                'camat_image' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300&h=400',
                'greeting_text' => 'Selamat datang di website resmi Kelurahan ciakar. Portal ini hadir sebagai wadah informasi digital bagi warga kelurahan guna mempermudah akses ke berbagai layanan kependudukan dan kegiatan wilayah secara efisien.',
                'vision' => 'Mewujudkan Kelurahan ciakar yang mandiri, berbudaya, bersih, dan berakhlak mulia melalui pelayanan prima terpadu.',
                'mission' => "1. Melayani masyarakat ciakar secara profesional tanpa membeda-bedakan.\n2. Mengoptimalkan program pemberdayaan masyarakat dan kesejahteraan keluarga.\n3. Menyelenggarakan tata kelola kelurahan yang bersih, tertib, dan bebas pungli.",
                'year_of_service_start' => 2023,
                'year_of_service_end' => 2028,
            ],
            'desa_a' => [
                'camat_name' => 'H. Mulyana, S.Sos',
                'camat_role' => 'Kepala Desa Desa A',
                'camat_nip' => '',
                'camat_image' => '',
                'greeting_text' => 'Bismillahirahmanirahim. Selamat datang di portal digital Desa A. Kami berkomitmen untuk terus berinovasi dalam mengelola potensi pertanian dan mempercepat digitalisasi layanan administrasi bagi seluruh warga.',
                'vision' => 'Terwujudnya Desa A yang makmur, agraris, mandiri pangan, dan unggul dalam inovasi pelayanan.',
                'mission' => "1. Membangun infrastruktur irigasi dan jalan usaha tani penunjang produktivitas.\n2. Memberikan layanan administrasi desa satu atap secara gratis dan cepat.\n3. Mengaktifkan peran koperasi dan BUMDes untuk pemasaran hasil tani warga.",
                'year_of_service_start' => 2022,
                'year_of_service_end' => 2028,
            ],
            'desa_b' => [
                'camat_name' => 'Sudrajat',
                'camat_role' => 'Kepala Desa Desa B',
                'camat_nip' => '',
                'camat_image' => '',
                'greeting_text' => 'Salam sejahtera untuk kita semua. Website Desa B hadir untuk menyebarkan keterbukaan informasi publik dan mempererat silaturahmi antar warga serta mengenalkan produk UMKM unggulan desa ke kancah nasional.',
                'vision' => 'Desa B yang mandiri, kreatif, harmonis, dan unggul dalam pemberdayaan UMKM lokal.',
                'mission' => "1. Memfasilitasi pelatihan keterampilan UMKM dan digital marketing bagi warga.\n2. Meningkatkan kerukunan hidup beragama dan keamanan kamtibmas wilayah.\n3. Mewujudkan aparatur desa yang sigap, tanggap, dan ikhlas melayani.",
                'year_of_service_start' => 2022,
                'year_of_service_end' => 2028,
            ],
        ];

        foreach ($leaderSamples as $regionId => $leader) {
            LeaderProfile::query()->updateOrCreate(
                ['region_id' => $regionId],
                array_merge($leader, ['region_id' => $regionId])
            );
        }

        // Seeder Default: Struktur Pemerintahan (Government Structure)
        foreach (['kec_main', 'kel_ciakar', 'desa_a', 'desa_b'] as $regionId) {
            $lead = $leaderSamples[$regionId];
            
            // 1. Pimpinan
            GovernmentStructure::query()->updateOrCreate(
                [
                    'region_id' => $regionId,
                    'level' => 'head',
                ],
                [
                    'name' => $lead['camat_name'],
                    'title' => $regionId === 'kec_main' ? 'Camat' : ($regionId === 'kel_ciakar' ? 'Lurah' : 'Kepala Desa'),
                    'nip' => $lead['camat_nip'],
                    'order' => 1,
                ]
            );

            if ($regionId === 'kec_main') {
                // Mockup employees for Kecamatan
                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => 'kec_main',
                        'level' => 'secretary',
                    ],
                    [
                        'name' => 'Drs. Wahyudi, M.Si',
                        'title' => 'Sekretaris Kecamatan',
                        'nip' => '197402122000031001',
                        'order' => 2,
                    ]
                );

                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => 'kec_main',
                        'title' => 'Kasi Pemerintahan',
                    ],
                    [
                        'name' => 'Siti Aminah, S.Sos',
                        'level' => 'kasi',
                        'nip' => '198205102008012005',
                        'order' => 3,
                    ]
                );

                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => 'kec_main',
                        'title' => 'Staf Umum',
                    ],
                    [
                        'name' => 'Rudi Hartono, A.Md',
                        'level' => 'functional',
                        'nip' => '8812039-THL',
                        'order' => 4,
                    ]
                );

                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => 'kec_main',
                        'title' => 'Bendahara Pengeluaran',
                    ],
                    [
                        'name' => 'Maya Puspa, SE',
                        'level' => 'subag',
                        'nip' => '198511202010012012',
                        'order' => 5,
                    ]
                );
            } else {
                // 2. Sekretaris
                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => $regionId,
                        'level' => 'secretary',
                    ],
                    [
                        'name' => 'Sri Wahyuni, S.E',
                        'title' => 'Sekretaris Desa / Kelurahan',
                        'nip' => '198412032009022005',
                        'order' => 2,
                    ]
                );

                // 3. Kepala Seksi (Kasi) Pelayanan
                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => $regionId,
                        'title' => 'Kasi Pelayanan',
                    ],
                    [
                        'name' => 'Bambang Susilo, S.H',
                        'level' => 'kasi',
                        'nip' => '198511202010011002',
                        'order' => 3,
                    ]
                );

                // 4. Kepala Seksi (Kasi) Pemerintahan
                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => $regionId,
                        'title' => 'Kasi Pemerintahan',
                    ],
                    [
                        'name' => 'Diana Lestari, A.Md',
                        'level' => 'kasi',
                        'nip' => '199004152014022004',
                        'order' => 4,
                    ]
                );

                // 5. Staff Fungsional
                GovernmentStructure::query()->updateOrCreate(
                    [
                        'region_id' => $regionId,
                        'title' => 'Staff Administrasi',
                    ],
                    [
                        'name' => 'Hendra Wijaya',
                        'level' => 'functional',
                        'nip' => '',
                        'order' => 5,
                    ]
                );
            }
        }

        // Seeder Default: Anggota Lembaga (Organization Member)
        foreach (['kec_main', 'kel_ciakar', 'desa_a', 'desa_b'] as $regionId) {
            // 1. Pemerintah: PKK
            OrganizationMember::query()->updateOrCreate(
                [
                    'region_id' => $regionId,
                    'position' => 'Ketua Tim Penggerak PKK',
                ],
                [
                    'name' => 'Ibu Hj. Siti Aminah, S.Pd',
                    'organization_type' => 'pemerintah',
                    'gender' => 'female',
                    'photo' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80',
                    'order' => 1,
                ]
            );

            // 2. Masyarakat: Karang Taruna
            OrganizationMember::query()->updateOrCreate(
                [
                    'region_id' => $regionId,
                    'position' => 'Ketua Karang Taruna',
                ],
                [
                    'name' => 'Aditya Pratama',
                    'organization_type' => 'masyarakat',
                    'gender' => 'male',
                    'photo' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80',
                    'order' => 2,
                ]
            );

            // 3. Masyarakat: LPM
            OrganizationMember::query()->updateOrCreate(
                [
                    'region_id' => $regionId,
                    'position' => 'Ketua Lembaga Pemberdayaan Masyarakat (LPM)',
                ],
                [
                    'name' => 'H. Maman Abdurrahman',
                    'organization_type' => 'masyarakat',
                    'gender' => 'male',
                    'photo' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80',
                    'order' => 3,
                ]
            );
        }
    }
}
