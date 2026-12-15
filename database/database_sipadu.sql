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
            'Menunggu Persetujuan',
            'Menunggu Konfirmasi',
            'Selesai',
            'Ditolak',
            'Dibatalkan'
        )),
    prioritas VARCHAR(20) NOT NULL DEFAULT 'Sedang'
        CHECK (prioritas IN ('Rendah', 'Sedang', 'Tinggi')),
    progres SMALLINT NOT NULL DEFAULT 0
        CHECK (progres BETWEEN 0 AND 100),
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
            'Menunggu Persetujuan',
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
                'Menunggu Persetujuan',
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
-- Token lupa kata sandi (dipakai Laravel)
CREATE TABLE password_reset_tokens (
    email VARCHAR(100) PRIMARY KEY,
    token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP
);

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
INSERT INTO pengguna (nama, email, nik, telepon, kata_sandi_hash, peran, id_instansi)
VALUES
(
    'Masyarakat Contoh',
    'masyarakat@example.com',
    '7371000000000001',
    '081234567890',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Masyarakat',
    NULL
),
(
    'Admin Provinsi',
    'admin.provinsi@example.com',
    NULL,
    '081234567891',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Admin Provinsi',
    NULL
),
(
    'Admin Dinas Kesehatan',
    'admin.dinkes@example.com',
    NULL,
    '081234567892',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Admin Instansi',
    (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES')
),
(
    'Petugas Dinas Kesehatan',
    'petugas.dinkes@example.com',
    NULL,
    '081234567893',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Petugas',
    (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES')
),
(
    'Pimpinan Provinsi',
    'pimpinan@example.com',
    NULL,
    '081234567894',
    '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC',
    'Pimpinan',
    NULL
);

-- Pengaduan contoh
INSERT INTO pengaduan (
    nomor_tiket, judul, uraian, lintang, bujur, alamat_lokasi,
    status, prioritas, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi
)
VALUES
(
    'SIP-2026-0001',
    'Keluhan Pelayanan Fasilitas Kesehatan',
    'Masyarakat melaporkan pelayanan fasilitas kesehatan yang perlu ditindaklanjuti.',
    -5.1476650, 119.4327320,
    'Kota Makassar, Sulawesi Selatan',
    'Diproses', 'Tinggi', '2026-12-20',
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
    'Menunggu Verifikasi', 'Sedang', NULL,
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

-- ===== DATA TAMBAHAN =====
INSERT INTO instansi (nama, singkatan, deskripsi, email, telepon, id_wilayah)
SELECT 'Dinas Lingkungan Hidup dan Kehutanan Provinsi Sulawesi Selatan', 'DLHK', 'Instansi bidang lingkungan.',
       'dlhk@example.com', '0411-000005', id_wilayah FROM wilayah WHERE tingkat = 'Provinsi';
INSERT INTO kategori_instansi (id_kategori, id_instansi)
SELECT k.id_kategori, i.id_instansi FROM kategori k, instansi i WHERE k.nama = 'Lingkungan' AND i.singkatan = 'DLHK';

INSERT INTO pengguna (nama, email, nik, telepon, kata_sandi_hash, peran, id_instansi) VALUES
('Andi Rahmawati', 'warga2@example.com', '7371000000000002', '081200000010', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Masyarakat', NULL),
('Muhammad Fadli', 'warga3@example.com', '7371000000000003', '081200000011', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Masyarakat', NULL),
('Nur Aisyah', 'warga4@example.com', '7371000000000004', '081200000012', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Masyarakat', NULL),
('Baharuddin', 'warga5@example.com', '7371000000000005', '081200000013', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Masyarakat', NULL),
('Admin Disdik', 'admin.disdik@example.com', NULL, '081200000014', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Admin Instansi', (SELECT id_instansi FROM instansi WHERE singkatan = 'DISDIK')),
('Admin PUTR', 'admin.putr@example.com', NULL, '081200000015', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Admin Instansi', (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR')),
('Admin PUTR 2', 'admin2.putr@example.com', NULL, '081200000016', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Admin Instansi', (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR')),
('Admin Dishub', 'admin.dishub@example.com', NULL, '081200000017', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Admin Instansi', (SELECT id_instansi FROM instansi WHERE singkatan = 'DISHUB')),
('Admin DLHK', 'admin.dlhk@example.com', NULL, '081200000018', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Admin Instansi', (SELECT id_instansi FROM instansi WHERE singkatan = 'DLHK')),
('Petugas Dinkes 2', 'petugas2.dinkes@example.com', NULL, '081200000019', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES')),
('Petugas Disdik', 'petugas.disdik@example.com', NULL, '081200000020', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DISDIK')),
('Petugas Disdik 2', 'petugas2.disdik@example.com', NULL, '081200000021', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DISDIK')),
('Petugas PUTR', 'petugas.putr@example.com', NULL, '081200000022', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR')),
('Petugas PUTR 2', 'petugas2.putr@example.com', NULL, '081200000023', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR')),
('Petugas Dishub', 'petugas.dishub@example.com', NULL, '081200000024', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DISHUB')),
('Petugas Dishub 2', 'petugas2.dishub@example.com', NULL, '081200000025', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DISHUB')),
('Petugas DLHK', 'petugas.dlhk@example.com', NULL, '081200000026', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DLHK')),
('Petugas DLHK 2', 'petugas2.dlhk@example.com', NULL, '081200000027', '$2y$12$7CuqKrGPRz12cV/CnWJxAOQIk6Fq6JEceTUW1IaEPjl0dnxhorCQC', 'Petugas', (SELECT id_instansi FROM instansi WHERE singkatan = 'DLHK'));

-- SIP-2026-0003
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0003', 'Antrean puskesmas terlalu panjang', 'Antrean puskesmas terlalu panjang. Mohon diperiksa dan ditindaklanjuti.', 'Kota Makassar', 'Selesai', 'Sedang', '2026-07-06 09:00', '2026-07-06 09:00', '2026-07-15',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Kesehatan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), LEAST(TIMESTAMP '2026-07-06 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'), LEAST(TIMESTAMP '2026-07-06 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'), LEAST(TIMESTAMP '2026-07-06 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dinkes@example.com'), LEAST(TIMESTAMP '2026-07-06 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dinkes@example.com'), LEAST(TIMESTAMP '2026-07-06 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), LEAST(TIMESTAMP '2026-07-06 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dinkes@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 3, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0003'), 'Pengaduan SIP-2026-0003: Selesai.');

-- SIP-2026-0004
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0004', 'Atap ruang kelas bocor', 'Atap ruang kelas bocor. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Gowa', 'Selesai', 'Tinggi', '2026-07-20 09:00', '2026-07-20 09:00', '2026-07-30',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Pendidikan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Gowa'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DISDIK'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), LEAST(TIMESTAMP '2026-07-20 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'), LEAST(TIMESTAMP '2026-07-20 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'), LEAST(TIMESTAMP '2026-07-20 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.disdik@example.com'), LEAST(TIMESTAMP '2026-07-20 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.disdik@example.com'), LEAST(TIMESTAMP '2026-07-20 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), LEAST(TIMESTAMP '2026-07-20 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.disdik@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 4, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0004'), 'Pengaduan SIP-2026-0004: Selesai.');

-- SIP-2026-0005
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0005', 'Jalan berlubang di poros Maros', 'Jalan berlubang di poros Maros. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Maros', 'Selesai', 'Tinggi', '2026-08-03 09:00', '2026-08-03 09:00', '2026-08-14',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Infrastruktur'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Maros'), (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), LEAST(TIMESTAMP '2026-08-03 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-08-03 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-08-03 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.putr@example.com'), LEAST(TIMESTAMP '2026-08-03 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.putr@example.com'), LEAST(TIMESTAMP '2026-08-03 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), LEAST(TIMESTAMP '2026-08-03 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.putr@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 5, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0005'), 'Pengaduan SIP-2026-0005: Selesai.');

-- SIP-2026-0006
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0006', 'Lampu lalu lintas mati', 'Lampu lalu lintas mati. Mohon diperiksa dan ditindaklanjuti.', 'Kota Parepare', 'Selesai', 'Tinggi', '2026-08-18 09:00', '2026-08-18 09:00', '2026-08-21',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Transportasi'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Parepare'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DISHUB'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), LEAST(TIMESTAMP '2026-08-18 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'), LEAST(TIMESTAMP '2026-08-18 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'), LEAST(TIMESTAMP '2026-08-18 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dishub@example.com'), LEAST(TIMESTAMP '2026-08-18 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dishub@example.com'), LEAST(TIMESTAMP '2026-08-18 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), LEAST(TIMESTAMP '2026-08-18 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dishub@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 3, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0006'), 'Pengaduan SIP-2026-0006: Selesai.');

-- SIP-2026-0007
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0007', 'Sampah menumpuk di pasar', 'Sampah menumpuk di pasar. Mohon diperiksa dan ditindaklanjuti.', 'Kota Palopo', 'Selesai', 'Sedang', '2026-09-02 09:00', '2026-09-02 09:00', '2026-09-10',
  (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Lingkungan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Palopo'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DLHK'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), LEAST(TIMESTAMP '2026-09-02 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dlhk@example.com'), LEAST(TIMESTAMP '2026-09-02 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dlhk@example.com'), LEAST(TIMESTAMP '2026-09-02 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dlhk@example.com'), LEAST(TIMESTAMP '2026-09-02 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dlhk@example.com'), LEAST(TIMESTAMP '2026-09-02 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), LEAST(TIMESTAMP '2026-09-02 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dlhk@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dlhk@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 4, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0007'), 'Pengaduan SIP-2026-0007: Selesai.');

-- SIP-2026-0008
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0008', 'Obat di puskesmas sering kosong', 'Obat di puskesmas sering kosong. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Bone', 'Selesai', 'Sedang', '2026-09-21 09:00', '2026-09-21 09:00', '2026-10-02',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Kesehatan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Bone'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), LEAST(TIMESTAMP '2026-09-21 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'), LEAST(TIMESTAMP '2026-09-21 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'), LEAST(TIMESTAMP '2026-09-21 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'), LEAST(TIMESTAMP '2026-09-21 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'), LEAST(TIMESTAMP '2026-09-21 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), LEAST(TIMESTAMP '2026-09-21 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 5, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0008'), 'Pengaduan SIP-2026-0008: Selesai.');

-- SIP-2026-0009
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0009', 'Jembatan desa retak', 'Jembatan desa retak. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Wajo', 'Selesai', 'Tinggi', '2026-10-05 09:00', '2026-10-05 09:00', '2026-10-20',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Infrastruktur'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Wajo'), (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), LEAST(TIMESTAMP '2026-10-05 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-10-05 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-10-05 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.putr@example.com'), LEAST(TIMESTAMP '2026-10-05 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.putr@example.com'), LEAST(TIMESTAMP '2026-10-05 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), LEAST(TIMESTAMP '2026-10-05 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.putr@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 3, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0009'), 'Pengaduan SIP-2026-0009: Selesai.');

-- SIP-2026-0010
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0010', 'Halte bus rusak', 'Halte bus rusak. Mohon diperiksa dan ditindaklanjuti.', 'Kota Makassar', 'Ditolak', 'Rendah', '2026-10-19 09:00', '2026-10-19 09:00', NULL,
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Transportasi'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DISHUB'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0010'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), LEAST(TIMESTAMP '2026-10-19 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0010'), 'Menunggu Verifikasi', 'Ditolak', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'), LEAST(TIMESTAMP '2026-10-19 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO keberatan (id_pengaduan, id_pelapor, alasan) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0010'), (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), 'Mohon ditinjau kembali.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0010'), 'Pengaduan SIP-2026-0010: Ditolak.');

-- SIP-2026-0011
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0011', 'Toilet sekolah tidak berfungsi', 'Toilet sekolah tidak berfungsi. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Sinjai', 'Selesai', 'Sedang', '2026-11-02 09:00', '2026-11-02 09:00', '2026-11-13',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Pendidikan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Sinjai'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DISDIK'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), LEAST(TIMESTAMP '2026-11-02 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'), LEAST(TIMESTAMP '2026-11-02 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'), LEAST(TIMESTAMP '2026-11-02 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.disdik@example.com'), LEAST(TIMESTAMP '2026-11-02 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.disdik@example.com'), LEAST(TIMESTAMP '2026-11-02 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 'Menunggu Konfirmasi', 'Selesai', (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), LEAST(TIMESTAMP '2026-11-02 09:00' + INTERVAL '5 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.disdik@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'));
INSERT INTO umpan_balik (id_pengaduan, nilai, komentar) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 5, 'Terima kasih sudah ditindaklanjuti.');
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0011'), 'Pengaduan SIP-2026-0011: Selesai.');

-- SIP-2026-0012
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0012', 'Drainase tersumbat', 'Drainase tersumbat. Mohon diperiksa dan ditindaklanjuti.', 'Kota Makassar', 'Diproses', 'Tinggi', '2026-11-09 09:00', '2026-11-09 09:00', '2026-11-25',
  (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Infrastruktur'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'), (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0012'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), LEAST(TIMESTAMP '2026-11-09 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0012'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-11-09 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0012'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-11-09 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0012'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.putr@example.com'), LEAST(TIMESTAMP '2026-11-09 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0012'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.putr@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0012'), 'Pengaduan SIP-2026-0012: Diproses.');

-- SIP-2026-0013
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0013', 'Limbah mencemari sungai', 'Limbah mencemari sungai. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Pinrang', 'Diproses', 'Tinggi', '2026-11-16 09:00', '2026-11-16 09:00', '2026-12-30',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Lingkungan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Pinrang'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DLHK'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0013'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), LEAST(TIMESTAMP '2026-11-16 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0013'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dlhk@example.com'), LEAST(TIMESTAMP '2026-11-16 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0013'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dlhk@example.com'), LEAST(TIMESTAMP '2026-11-16 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0013'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dlhk@example.com'), LEAST(TIMESTAMP '2026-11-16 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0013'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dlhk@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dlhk@example.com'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0013'), 'Pengaduan SIP-2026-0013: Diproses.');

-- SIP-2026-0014
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0014', 'Ambulans terlambat datang', 'Ambulans terlambat datang. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Bulukumba', 'Menunggu Konfirmasi', 'Tinggi', '2026-11-24 09:00', '2026-11-24 09:00', '2026-12-05',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Kesehatan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Bulukumba'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DINKES'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), LEAST(TIMESTAMP '2026-11-24 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'), LEAST(TIMESTAMP '2026-11-24 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'), LEAST(TIMESTAMP '2026-11-24 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), 'Didistribusikan', 'Diproses', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'), LEAST(TIMESTAMP '2026-11-24 09:00' + INTERVAL '3 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), 'Diproses', 'Menunggu Konfirmasi', (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'), LEAST(TIMESTAMP '2026-11-24 09:00' + INTERVAL '4 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.dinkes@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dinkes@example.com'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0014'), 'Pengaduan SIP-2026-0014: Menunggu Konfirmasi.');

-- SIP-2026-0015
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0015', 'Rambu jalan hilang', 'Rambu jalan hilang. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Gowa', 'Didistribusikan', 'Sedang', '2026-12-01 09:00', '2026-12-01 09:00', '2026-12-10',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Transportasi'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Gowa'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DISHUB'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0015'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), LEAST(TIMESTAMP '2026-12-01 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0015'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'), LEAST(TIMESTAMP '2026-12-01 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0015'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'), LEAST(TIMESTAMP '2026-12-01 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0015'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas2.dishub@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.dishub@example.com'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0015'), 'Pengaduan SIP-2026-0015: Didistribusikan.');

-- SIP-2026-0016
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0016', 'Penerangan jalan padam', 'Penerangan jalan padam. Mohon diperiksa dan ditindaklanjuti.', 'Kabupaten Maros', 'Didistribusikan', 'Sedang', '2026-12-04 09:00', '2026-12-04 09:00', '2026-12-24',
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Infrastruktur'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kabupaten Maros'), (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0016'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), LEAST(TIMESTAMP '2026-12-04 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0016'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-12-04 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0016'), 'Diverifikasi', 'Didistribusikan', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'), LEAST(TIMESTAMP '2026-12-04 09:00' + INTERVAL '2 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO penugasan (id_pengaduan, id_petugas, id_penugas) VALUES ((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0016'), (SELECT id_pengguna FROM pengguna WHERE email = 'petugas.putr@example.com'), (SELECT id_pengguna FROM pengguna WHERE email = 'admin.putr@example.com'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga5@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0016'), 'Pengaduan SIP-2026-0016: Didistribusikan.');

-- SIP-2026-0017
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0017', 'Pagar sekolah roboh', 'Pagar sekolah roboh. Mohon diperiksa dan ditindaklanjuti.', 'Kota Parepare', 'Diverifikasi', 'Sedang', '2026-12-07 09:00', '2026-12-07 09:00', NULL,
  (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Pendidikan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Parepare'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DISDIK'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0017'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), LEAST(TIMESTAMP '2026-12-07 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00')),
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0017'), 'Menunggu Verifikasi', 'Diverifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'admin.disdik@example.com'), LEAST(TIMESTAMP '2026-12-07 09:00' + INTERVAL '1 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'masyarakat@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0017'), 'Pengaduan SIP-2026-0017: Diverifikasi.');

-- SIP-2026-0018
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0018', 'Pengurusan surat lambat', 'Pengurusan surat lambat. Mohon diperiksa dan ditindaklanjuti.', 'Kota Makassar', 'Menunggu Verifikasi', 'Sedang', '2026-12-09 09:00', '2026-12-09 09:00', NULL,
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Pelayanan Publik'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'), NULL);
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0018'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), LEAST(TIMESTAMP '2026-12-09 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga2@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0018'), 'Pengaduan SIP-2026-0018: Menunggu Verifikasi.');

-- SIP-2026-0019
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0019', 'Trotoar rusak', 'Trotoar rusak. Mohon diperiksa dan ditindaklanjuti.', 'Kota Palopo', 'Menunggu Verifikasi', 'Rendah', '2026-12-11 09:00', '2026-12-11 09:00', NULL,
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Infrastruktur'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Palopo'), (SELECT id_instansi FROM instansi WHERE singkatan = 'PUTR'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0019'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), LEAST(TIMESTAMP '2026-12-11 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga3@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0019'), 'Pengaduan SIP-2026-0019: Menunggu Verifikasi.');

-- SIP-2026-0020
INSERT INTO pengaduan (nomor_tiket, judul, uraian, alamat_lokasi, status, prioritas, tanggal_pengajuan, tanggal_diperbarui, tenggat, id_pelapor, id_kategori, id_wilayah, id_instansi)
VALUES ('SIP-2026-0020', 'Asap pembakaran sampah', 'Asap pembakaran sampah. Mohon diperiksa dan ditindaklanjuti.', 'Kota Makassar', 'Menunggu Verifikasi', 'Sedang', '2026-12-14 09:00', '2026-12-14 09:00', NULL,
  (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_kategori FROM kategori WHERE nama = 'Lingkungan'), (SELECT id_wilayah FROM wilayah WHERE nama = 'Kota Makassar'), (SELECT id_instansi FROM instansi WHERE singkatan = 'DLHK'));
INSERT INTO riwayat_status (id_pengaduan, status_lama, status_baru, id_pelaku, waktu) VALUES
((SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0020'), NULL, 'Menunggu Verifikasi', (SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), LEAST(TIMESTAMP '2026-12-14 09:00' + INTERVAL '0 day', TIMESTAMP '2026-12-15 08:00'));
INSERT INTO notifikasi (id_penerima, id_pengaduan, pesan) VALUES ((SELECT id_pengguna FROM pengguna WHERE email = 'warga4@example.com'), (SELECT id_pengaduan FROM pengaduan WHERE nomor_tiket = 'SIP-2026-0020'), 'Pengaduan SIP-2026-0020: Menunggu Verifikasi.');


-- Progres awal data contoh mengikuti status
UPDATE pengaduan SET progres = CASE status
    WHEN 'Diproses' THEN 60
    WHEN 'Menunggu Persetujuan' THEN 100
    WHEN 'Menunggu Konfirmasi' THEN 100
    WHEN 'Selesai' THEN 100
    ELSE 0 END;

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