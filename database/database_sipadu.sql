-- ============================================================
-- DATABASE SIPADU SULSEL
-- PostgreSQL
--
-- Akun demo menggunakan password: User123!
-- Hash dibuat dengan bcrypt cost 12.
-- Jalankan file ini pada database kosong.
-- ============================================================

BEGIN;

-- ============================================================
-- 1. TABEL WILAYAH
-- Hierarki: Provinsi -> Kabupaten/Kota -> Kecamatan -> Kelurahan/Desa
-- ============================================================

CREATE TABLE wilayah (
    id_wilayah INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    tingkat VARCHAR(50) NOT NULL
        CHECK (tingkat IN ('Provinsi', 'Kabupaten/Kota', 'Kecamatan', 'Kelurahan/Desa')),
    id_wilayah_induk INTEGER,
    CONSTRAINT fk_wilayah_induk
        FOREIGN KEY (id_wilayah_induk)
        REFERENCES wilayah(id_wilayah)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT uq_wilayah_induk_nama
        UNIQUE (id_wilayah_induk, nama)
);

-- ============================================================
-- 2. TABEL INSTANSI
-- ============================================================

CREATE TABLE instansi (
    id_instansi INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(150) NOT NULL UNIQUE,
    singkatan VARCHAR(30) UNIQUE,
    deskripsi TEXT,
    alamat TEXT,
    email VARCHAR(100),
    telepon VARCHAR(20),
    id_wilayah INTEGER,
    status_aktif BOOLEAN NOT NULL DEFAULT TRUE,
    dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_instansi_wilayah
        FOREIGN KEY (id_wilayah)
        REFERENCES wilayah(id_wilayah)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

-- ============================================================
-- 3. TABEL PENGGUNA
-- Lima role: Masyarakat, Admin Provinsi, Admin Instansi,
-- Petugas, Pimpinan.
-- id_instansi wajib untuk Admin Instansi dan Petugas.
-- ============================================================

CREATE TABLE pengguna (
    id_pengguna INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    nik CHAR(16) UNIQUE CHECK (nik ~ '^[0-9]{16}$'),
    telepon VARCHAR(20),
    kata_sandi_hash TEXT NOT NULL,
    peran VARCHAR(30) NOT NULL
        CHECK (peran IN (
            'Masyarakat',
            'Admin Provinsi',
            'Admin Instansi',
            'Petugas',
            'Pimpinan'
        )),
    id_instansi INTEGER,
    status_aktif BOOLEAN NOT NULL DEFAULT TRUE,
    dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diperbarui_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pengguna_instansi
        FOREIGN KEY (id_instansi)
        REFERENCES instansi(id_instansi)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT cek_instansi_pengguna
        CHECK (
            (peran IN ('Admin Instansi', 'Petugas') AND id_instansi IS NOT NULL)
            OR
            (peran IN ('Masyarakat', 'Admin Provinsi') AND id_instansi IS NULL)
            OR
            (peran = 'Pimpinan')
        )
);

-- ============================================================
-- 4. TABEL KATEGORI
-- ============================================================

CREATE TABLE kategori (
    id_kategori INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nama VARCHAR(100) NOT NULL UNIQUE,
    deskripsi TEXT,
    status_aktif BOOLEAN NOT NULL DEFAULT TRUE
);

-- ============================================================
-- 5. TABEL KATEGORI_INSTANSI
-- Relasi many-to-many kategori dan instansi.
-- ============================================================

CREATE TABLE kategori_instansi (
    id_kategori INTEGER NOT NULL,
    id_instansi INTEGER NOT NULL,
    PRIMARY KEY (id_kategori, id_instansi),
    CONSTRAINT fk_ki_kategori
        FOREIGN KEY (id_kategori)
        REFERENCES kategori(id_kategori)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_ki_instansi
        FOREIGN KEY (id_instansi)
        REFERENCES instansi(id_instansi)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- ============================================================
-- 6. TABEL PENGADUAN
-- ============================================================

CREATE TABLE pengaduan (
    id_pengaduan INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nomor_tiket VARCHAR(50) NOT NULL UNIQUE,
    judul VARCHAR(200) NOT NULL,
    uraian TEXT NOT NULL,
    lintang DECIMAL(10,7),
    bujur DECIMAL(10,7),
    alamat_lokasi VARCHAR(255),
    status VARCHAR(30) NOT NULL DEFAULT 'Diajukan'
        CHECK (status IN (
            'Diajukan',
            'Menunggu Verifikasi',
            'Perlu Perbaikan',
            'Diverifikasi',
            'Didistribusikan',
            'Diproses',
            'Menunggu Konfirmasi',
            'Selesai',
            'Ditolak',
            'Dibatalkan'
        )),
    prioritas VARCHAR(20) NOT NULL DEFAULT 'Sedang'
        CHECK (prioritas IN ('Rendah', 'Sedang', 'Tinggi')),
    tanggal_pengajuan TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tanggal_diperbarui TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tenggat DATE,
    id_pelapor INTEGER NOT NULL,
    id_kategori INTEGER NOT NULL,
    id_wilayah INTEGER NOT NULL,
    id_instansi INTEGER,
    CONSTRAINT fk_pengaduan_pelapor
        FOREIGN KEY (id_pelapor)
        REFERENCES pengguna(id_pengguna),
    CONSTRAINT fk_pengaduan_kategori
        FOREIGN KEY (id_kategori)
        REFERENCES kategori(id_kategori),
    CONSTRAINT fk_pengaduan_wilayah
        FOREIGN KEY (id_wilayah)
        REFERENCES wilayah(id_wilayah),
    CONSTRAINT fk_pengaduan_instansi
        FOREIGN KEY (id_instansi)
        REFERENCES instansi(id_instansi)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT cek_koordinat_pengaduan
        CHECK (
            (lintang IS NULL AND bujur IS NULL)
            OR
            (lintang BETWEEN -90 AND 90 AND bujur BETWEEN -180 AND 180)
        )
);

-- ============================================================
-- 7. TABEL TANGGAPAN
-- Publik: dapat dilihat pelapor.
-- Internal: hanya pihak berwenang sesuai hak akses.
-- ============================================================

CREATE TABLE tanggapan (
    id_tanggapan INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengaduan INTEGER NOT NULL,
    id_penulis INTEGER NOT NULL,
    isi TEXT NOT NULL,
    jenis VARCHAR(20) NOT NULL
        CHECK (jenis IN ('Publik', 'Internal')),
    waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tanggapan_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE CASCADE,
    CONSTRAINT fk_tanggapan_penulis
        FOREIGN KEY (id_penulis)
        REFERENCES pengguna(id_pengguna)
);

-- ============================================================
-- 8. TABEL KEBERATAN
-- Satu pengaduan dapat memiliki lebih dari satu catatan keberatan
-- jika proses dan kebijakan aplikasi mengizinkannya.
-- ============================================================

CREATE TABLE keberatan (
    id_keberatan INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengaduan INTEGER NOT NULL,
    id_pelapor INTEGER NOT NULL,
    alasan TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Diajukan'
        CHECK (status IN (
            'Diajukan',
            'Sedang Ditinjau',
            'Diterima',
            'Ditolak',
            'Selesai'
        )),
    tanggapan TEXT,
    id_peninjau INTEGER,
    waktu_pengajuan TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    waktu_pembaruan TIMESTAMP,
    CONSTRAINT fk_keberatan_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE CASCADE,
    CONSTRAINT fk_keberatan_pelapor
        FOREIGN KEY (id_pelapor)
        REFERENCES pengguna(id_pengguna),
    CONSTRAINT fk_keberatan_peninjau
        FOREIGN KEY (id_peninjau)
        REFERENCES pengguna(id_pengguna)
        ON DELETE SET NULL
);

-- ============================================================
-- 9. TABEL LAMPIRAN
-- Setiap lampiran dimiliki tepat oleh salah satu:
-- pengaduan, tanggapan, atau keberatan.
-- ============================================================

CREATE TABLE lampiran (
    id_lampiran INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengaduan INTEGER,
    id_tanggapan INTEGER,
    id_keberatan INTEGER,
    nama_berkas VARCHAR(255) NOT NULL,
    jalur_penyimpanan TEXT NOT NULL,
    tipe VARCHAR(100),
    ukuran BIGINT,
    diunggah_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lampiran_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE CASCADE,
    CONSTRAINT fk_lampiran_tanggapan
        FOREIGN KEY (id_tanggapan)
        REFERENCES tanggapan(id_tanggapan)
        ON DELETE CASCADE,
    CONSTRAINT fk_lampiran_keberatan
        FOREIGN KEY (id_keberatan)
        REFERENCES keberatan(id_keberatan)
        ON DELETE CASCADE,
    CONSTRAINT cek_lampiran_pemilik
        CHECK (
            (id_pengaduan IS NOT NULL AND id_tanggapan IS NULL AND id_keberatan IS NULL)
            OR
            (id_pengaduan IS NULL AND id_tanggapan IS NOT NULL AND id_keberatan IS NULL)
            OR
            (id_pengaduan IS NULL AND id_tanggapan IS NULL AND id_keberatan IS NOT NULL)
        ),
    CONSTRAINT cek_ukuran_lampiran
        CHECK (ukuran IS NULL OR ukuran >= 0)
);

-- ============================================================
-- 10. TABEL PENUGASAN
-- Riwayat penugasan disimpan; hanya satu penugasan aktif
-- untuk satu pengaduan pada satu waktu.
-- ============================================================

CREATE TABLE penugasan (
    id_penugasan INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengaduan INTEGER NOT NULL,
    id_petugas INTEGER NOT NULL,
    id_penugas INTEGER NOT NULL,
    waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    alasan TEXT,
    status_aktif BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_penugasan_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE CASCADE,
    CONSTRAINT fk_penugasan_petugas
        FOREIGN KEY (id_petugas)
        REFERENCES pengguna(id_pengguna),
    CONSTRAINT fk_penugasan_penugas
        FOREIGN KEY (id_penugas)
        REFERENCES pengguna(id_pengguna)
);

CREATE UNIQUE INDEX satu_penugasan_aktif
ON penugasan(id_pengaduan)
WHERE status_aktif = TRUE;

-- ============================================================
-- 11. TABEL RIWAYAT_STATUS
-- ============================================================

CREATE TABLE riwayat_status (
    id_riwayat INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengaduan INTEGER NOT NULL,
    status_lama VARCHAR(30),
    status_baru VARCHAR(30) NOT NULL
        CHECK (status_baru IN (
            'Diajukan',
            'Menunggu Verifikasi',
            'Perlu Perbaikan',
            'Diverifikasi',
            'Didistribusikan',
            'Diproses',
            'Menunggu Konfirmasi',
            'Selesai',
            'Ditolak',
            'Dibatalkan'
        )),
    id_pelaku INTEGER NOT NULL,
    waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    catatan TEXT,
    CONSTRAINT fk_riwayat_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE CASCADE,
    CONSTRAINT fk_riwayat_pelaku
        FOREIGN KEY (id_pelaku)
        REFERENCES pengguna(id_pengguna),
    CONSTRAINT cek_status_lama
        CHECK (
            status_lama IS NULL OR status_lama IN (
                'Diajukan',
                'Menunggu Verifikasi',
                'Perlu Perbaikan',
                'Diverifikasi',
                'Didistribusikan',
                'Diproses',
                'Menunggu Konfirmasi',
                'Selesai',
                'Ditolak',
                'Dibatalkan'
            )
        )
);

-- ============================================================
-- 12. TABEL NOTIFIKASI
-- ============================================================

CREATE TABLE notifikasi (
    id_notifikasi INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_penerima INTEGER NOT NULL,
    id_pengaduan INTEGER,
    pesan TEXT NOT NULL,
    sudah_dibaca BOOLEAN NOT NULL DEFAULT FALSE,
    waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifikasi_penerima
        FOREIGN KEY (id_penerima)
        REFERENCES pengguna(id_pengguna)
        ON DELETE CASCADE,
    CONSTRAINT fk_notifikasi_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE SET NULL
);

-- ============================================================
-- 13. TABEL UMPAN_BALIK
-- Satu umpan balik per pengaduan.
-- ============================================================

CREATE TABLE umpan_balik (
    id_umpan_balik INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengaduan INTEGER NOT NULL UNIQUE,
    nilai INTEGER NOT NULL CHECK (nilai BETWEEN 1 AND 5),
    komentar TEXT,
    waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_umpan_balik_pengaduan
        FOREIGN KEY (id_pengaduan)
        REFERENCES pengaduan(id_pengaduan)
        ON DELETE CASCADE
);

-- ============================================================
-- 14. TABEL LOG_AKTIVITAS
-- ============================================================

CREATE TABLE log_aktivitas (
    id_log INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_pengguna INTEGER,
    aksi VARCHAR(100) NOT NULL,
    objek VARCHAR(100) NOT NULL,
    waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    alamat_ip VARCHAR(45),
    CONSTRAINT fk_log_pengguna
        FOREIGN KEY (id_pengguna)
        REFERENCES pengguna(id_pengguna)
        ON DELETE SET NULL
);

-- ============================================================
-- INDEX
-- ============================================================

CREATE INDEX idx_pengaduan_status ON pengaduan(status);
CREATE INDEX idx_pengaduan_pelapor ON pengaduan(id_pelapor);
CREATE INDEX idx_pengaduan_kategori ON pengaduan(id_kategori);
CREATE INDEX idx_pengaduan_wilayah ON pengaduan(id_wilayah);
CREATE INDEX idx_pengaduan_instansi ON pengaduan(id_instansi);
CREATE INDEX idx_riwayat_pengaduan ON riwayat_status(id_pengaduan);
CREATE INDEX idx_penugasan_petugas ON penugasan(id_petugas);
CREATE INDEX idx_notifikasi_penerima ON notifikasi(id_penerima);
CREATE INDEX idx_keberatan_pengaduan ON keberatan(id_pengaduan);
CREATE INDEX idx_keberatan_status ON keberatan(status);
CREATE INDEX idx_pengguna_instansi ON pengguna(id_instansi);
CREATE INDEX idx_kategori_instansi_instansi ON kategori_instansi(id_instansi);

-- ============================================================
-- DATA AWAL / SEED
-- Seluruh akun demo memiliki password: User123!
-- Hash bcrypt cost 12. Saat membuat akun sungguhan, hash
-- password harus dibuat di backend, bukan oleh SQL frontend.
-- ============================================================

-- Wilayah provinsi
INSERT INTO wilayah (nama, tingkat, id_wilayah_induk)
VALUES ('Sulawesi Selatan', 'Provinsi', NULL);

-- Contoh wilayah kabupaten/kota
INSERT INTO wilayah (nama, tingkat, id_wilayah_induk)
SELECT v.nama, 'Kabupaten/Kota', prov.id_wilayah
FROM (VALUES
    ('Kota Makassar'),
    ('Kota Parepare'),
    ('Kota Palopo'),
    ('Kabupaten Gowa'),
    ('Kabupaten Maros'),
    ('Kabupaten Bone'),
    ('Kabupaten Bulukumba'),
    ('Kabupaten Pinrang'),
    ('Kabupaten Wajo'),
    ('Kabupaten Sinjai')
) AS v(nama)
CROSS JOIN wilayah prov
WHERE prov.nama = 'Sulawesi Selatan'
  AND prov.tingkat = 'Provinsi';

-- Instansi contoh
INSERT INTO instansi (nama, singkatan, deskripsi, email, telepon, id_wilayah)
SELECT
    data.nama,
    data.singkatan,
    data.deskripsi,
    data.email,
    data.telepon,
    prov.id_wilayah
FROM (VALUES
    ('Dinas Kesehatan Provinsi Sulawesi Selatan', 'DINKES',
     'Instansi bidang kesehatan.', 'dinkes@example.com', '0411-000001'),
    ('Dinas Pendidikan Provinsi Sulawesi Selatan', 'DISDIK',
     'Instansi bidang pendidikan.', 'disdik@example.com', '0411-000002'),
    ('Dinas Pekerjaan Umum dan Tata Ruang Provinsi Sulawesi Selatan', 'PUTR',
     'Instansi bidang pekerjaan umum dan tata ruang.', 'putr@example.com', '0411-000003'),
    ('Dinas Perhubungan Provinsi Sulawesi Selatan', 'DISHUB',
     'Instansi bidang perhubungan.', 'dishub@example.com', '0411-000004')
) AS data(nama, singkatan, deskripsi, email, telepon)
CROSS JOIN wilayah prov
WHERE prov.nama = 'Sulawesi Selatan'
  AND prov.tingkat = 'Provinsi';

-- Kategori
INSERT INTO kategori (nama, deskripsi)
VALUES
('Kesehatan', 'Pengaduan terkait pelayanan dan fasilitas kesehatan.'),
('Pendidikan', 'Pengaduan terkait pelayanan dan fasilitas pendidikan.'),
('Infrastruktur', 'Pengaduan terkait jalan, jembatan, dan fasilitas umum.'),
('Transportasi', 'Pengaduan terkait pelayanan dan fasilitas transportasi.'),
('Pelayanan Publik', 'Pengaduan terkait pelayanan administrasi dan layanan publik.'),
('Lingkungan', 'Pengaduan terkait kebersihan dan permasalahan lingkungan.');

-- Relasi kategori dengan instansi contoh
INSERT INTO kategori_instansi (id_kategori, id_instansi)
SELECT k.id_kategori, i.id_instansi
FROM kategori k
JOIN instansi i ON
    (k.nama = 'Kesehatan' AND i.singkatan = 'DINKES')
    OR (k.nama = 'Pendidikan' AND i.singkatan = 'DISDIK')
    OR (k.nama = 'Infrastruktur' AND i.singkatan = 'PUTR')
    OR (k.nama = 'Transportasi' AND i.singkatan = 'DISHUB');

-- Pengguna demo
-- Hash bcrypt untuk password User123!:
-- $2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC
INSERT INTO pengguna (nama, email, telepon, kata_sandi_hash, peran, id_instansi)
VALUES
(
    'Masyarakat Contoh',
    'masyarakat@example.com',
    '081234567890',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Masyarakat',
    NULL
),
(
    'Admin Provinsi',
    'admin.provinsi@example.com',
    '081234567891',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Admin Provinsi',
    NULL
),
(
    'Admin Dinas Kesehatan',
    'admin.dinkes@example.com',
    '081234567892',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Admin Instansi',
    (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES')
),
(
    'Petugas Dinas Kesehatan',
    'petugas.dinkes@example.com',
    '081234567893',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Petugas',
    (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES')
),
(
    'Pimpinan Provinsi',
    'pimpinan@example.com',
    '081234567894',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Pimpinan',
    NULL
);

-- Pengaduan contoh
INSERT INTO pengaduan (
    nomor_tiket, judul, uraian, lintang, bujur, alamat_lokasi,
    status, prioritas, id_pelapor, id_kategori, id_wilayah, id_instansi
)
VALUES
(
    'SIP-2026-0001',
    'Keluhan Pelayanan Fasilitas Kesehatan',
    'Masyarakat melaporkan pelayanan fasilitas kesehatan yang perlu ditindaklanjuti.',
    -5.1476650, 119.4327320,
    'Kota Makassar, Sulawesi Selatan',
    'Diproses', 'Tinggi',
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    (SELECT id_kategori FROM kategori WHERE nama = 'Kesehatan'),
    (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'),
    (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES')
),
(
    'SIP-2026-0002',
    'Laporan Kerusakan Infrastruktur Jalan',
    'Terdapat kerusakan jalan yang memerlukan pemeriksaan instansi terkait.',
    -5.1353990, 119.4237900,
    'Kota Makassar, Sulawesi Selatan',
    'Menunggu Verifikasi', 'Sedang',
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    (SELECT id_kategori FROM kategori WHERE nama = 'Infrastruktur'),
    (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'),
    (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR')
);

-- Riwayat status pengaduan pertama
INSERT INTO riwayat_status
    (id_pengaduan, status_lama, status_baru, id_pelaku, catatan)
VALUES
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    NULL, 'Diajukan',
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    'Pengaduan dibuat oleh masyarakat.'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    'Diajukan', 'Menunggu Verifikasi',
    (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'),
    'Pengaduan masuk ke antrean verifikasi.'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    'Menunggu Verifikasi', 'Diverifikasi',
    (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'),
    'Pengaduan telah diverifikasi.'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    'Diverifikasi', 'Didistribusikan',
    (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'),
    'Pengaduan didistribusikan kepada petugas.'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    'Didistribusikan', 'Diproses',
    (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'),
    'Petugas mulai menindaklanjuti pengaduan.'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0002'),
    NULL, 'Diajukan',
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    'Pengaduan dibuat oleh masyarakat.'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0002'),
    'Diajukan', 'Menunggu Verifikasi',
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    'Pengaduan menunggu pemeriksaan admin instansi.'
);

-- Penugasan aktif untuk pengaduan pertama
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas, alasan)
VALUES (
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'),
    (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'),
    'Pemeriksaan dan tindak lanjut pengaduan.'
);

-- Tanggapan contoh
INSERT INTO tanggapan (id_pengaduan, id_penulis, isi, jenis)
VALUES
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'),
    'Pengaduan telah diterima dan sedang dilakukan pemeriksaan lebih lanjut.',
    'Publik'
),
(
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'),
    'Petugas telah ditugaskan untuk menindaklanjuti pengaduan.',
    'Internal'
);

-- Notifikasi contoh
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan)
VALUES
(
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    'Pengaduan SIP-2026-0001 telah diverifikasi dan sedang diproses.'
),
(
    (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'),
    (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0001'),
    'Anda mendapatkan penugasan baru untuk SIP-2026-0001.'
);

-- Log aktivitas contoh
INSERT INTO log_aktivitas (id_pengguna, aksi, objek)
VALUES
(
    (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'),
    'Membuat pengaduan',
    'SIP-2026-0001'
),
(
    (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'),
    'Memverifikasi pengaduan',
    'SIP-2026-0001'
);

COMMIT;

-- ============================================================
-- QUERY PEMERIKSAAN
-- ============================================================

-- Daftar akun demo
-- SELECT id_pengguna, nama, email, peran, id_instansi FROM pengguna;

-- Verifikasi hash password demo (hasil seharusnya TRUE)
-- SELECT email,
--        kata_sandi_hash = crypt('User123!', kata_sandi_hash) AS password_valid
-- FROM pengguna;


-- Token lupa kata sandi (dipakai Laravel)
CREATE TABLE password_reset_tokens (
    email VARCHAR(100) PRIMARY KEY,
    token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP
);
