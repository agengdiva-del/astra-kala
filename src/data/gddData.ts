export interface GddSection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  blocks: Array<
    | { type: 'paragraph'; heading?: string; text: string }
    | { type: 'list'; heading: string; items: string[] }
    | { type: 'table'; heading: string; headers: string[]; rows: string[][] }
  >;
}

export const GDD_SECTIONS: GddSection[] = [
  {
    id: 'gdd-overview',
    number: '01',
    title: 'Game Design Document Lengkap',
    subtitle: 'Identitas IP Orisinal, Pilar Desain, Core Loop & Spesifikasi Unreal Engine 5',
    blocks: [
      {
        type: 'paragraph',
        heading: 'Konsep Tinggi (High Concept)',
        text: 'Astra Kala: Wasiat Langit adalah game Action RPG AAA Third-Person semi-open world dengan sistem pertarungan Soulslike berkecepatan tinggi yang berakar pada mitologi Timur dan Nusantara. Pemain berperan sebagai Raka Sang Penitis, seorang pejuang muda penjaga keseimbangan semesta yang membangkitkan kembali Tongkat Cakrawala untuk merebut pecahan Cakra Waktu dari para Dewa yang Jatuh.',
      },
      {
        type: 'table',
        heading: 'Identitas Proyek & Pilar Teknis',
        headers: ['Atribut', 'Spesifikasi Target AAA'],
        rows: [
          ['Judul Resmi', 'Astra Kala: Wasiat Langit'],
          ['Genre', 'Third-Person Action RPG · Soulslike Combat · Semi-Open World'],
          ['Engine & Pipeline', 'Unreal Engine 5.4+ (Nanite Virtualized Geometry, Lumen GI, Niagara VFX)'],
          ['Target Performa', '60 FPS Performance Mode (1440p upscaled) · 30 FPS Quality Mode (Native 4K)'],
          ['Durasi Kampanye', '35–45 Jam Cerita Utama · 65+ Jam untuk 100% Eksplorasi & Multiple Ending'],
          ['Audio Engine', 'Wwise Spatial Audio · Orkestra Simfoni + Gamelan, Siter, Erhu & Taiko'],
        ],
      },
      {
        type: 'list',
        heading: 'Empat Pilar Desain Utama',
        items: [
          'Koreografi Tongkat Presisi: Pertarungan cepat berbasis ritme dengan 3 stance tongkat, cancel animation pada dodge/parry, dan dampak benturan berat (hitstop & camera impulse).',
          'Transformasi Wujud Mitologis: Kemampuan berubah secara instan menjadi Garuda Bara, Kurma Besi, atau Naga Kabut di tengah kombo untuk memecah pola serangan boss.',
          'Dunia Semi-Open Berjiwa Mistis: Bioma yang terhubung secara organik melalui kuil suci, hutan kabut, gunung vulkanik, dan celah alam roh dengan siklus siang-malam serta cuaca dinamis.',
          'Konsekuensi Moral & Takdir Ganda: Pilihan saat menghadapi para Dewa yang Jatuh dan pencarian Prasasti tersembunyi menentukan salah satu dari 3 ending resmi.',
        ],
      },
      {
        type: 'paragraph',
        heading: 'Core Gameplay Loop',
        text: 'Eksplorasi Bioma & Rahasia -> Hadapi Monster/Roh untuk mengumpulkan Sari Sukma -> Aktifkan Kuil Cakra (Checkpoint, Craft Senjata, Alokasi Skill Tree) -> Pelajari pola Boss Multi-Fase menggunakan Parry, Perfect Dodge Slow-Mo, dan Transformasi -> Taklukkan Dewa yang Jatuh untuk menyerap Wujud Baru & membuka wilayah berikutnya.',
      },
    ],
  },
  {
    id: 'main-story',
    number: '02',
    title: 'Cerita Utama & Percabangan Ending',
    subtitle: 'Tragedi Runtuhnya Cakra Waktu dan Tiga Takdir Sang Penitis',
    blocks: [
      {
        type: 'paragraph',
        heading: 'Prolog: Malam Terbelahnya Mahameru',
        text: 'Ribuan tahun silam, Cakra Waktu menjaga keharmonisan antara Alam Fana dan Nirwana. Ketika Batara Kala—penjaga perbatasan waktu—menolak kehendak langit untuk memusnahkan peradaban fana yang sombong, ia memecah Cakra menjadi tujuh segel dan menelannya. Langit membeku dalam senja abadi; roh-roh purba tersesat menjadi monster haus amarah.',
      },
      {
        type: 'list',
        heading: 'Struktur Narasi Empat Babak (Act I – Act IV)',
        items: [
          'Act I — Hutan Rimba Kabut: Raka terbangun di reruntuhan pertapaan tanpa ingatan masa lalu, dibimbing Resi Wening. Ia membuktikan kelayakannya dengan menaklukkan Raksasa Kabut dan menguasai wujud pertama: Garuda Bara.',
          'Act II — Kuil Paduraksa yang Tenggelam: Raka menelusuri kuil bawah air dan hutan batu yang terkutuk oleh korupsi Dewi Sri. Pemain harus memilih untuk memurnikan altar suci atau langsung menebasnya demi kekuatan cepat.',
          'Act III — Lereng Suci Mahameru: Pendakian di tengah badai abu vulkanik dan salju abadi. Raka menemukan bahwa dirinya sebenarnya adalah pecahan kesadaran murni Batara Kala yang dilepaskan sebelum sang Dewa menjadi gila.',
          'Act IV — Alam Roh Nirwana Retak: Pertarungan klimaks menghadapi Batara Kala di singgasana jam pasir kosmik yang runtuh, di mana masa lalu dan masa depan saling bertabrakan.',
        ],
      },
      {
        type: 'table',
        heading: 'Sistem Multiple Ending & New Game Plus',
        headers: ['Ending', 'Syarat Pencapaian', 'Konsekuensi Cerita'],
        rows: [
          ['Ending A: Pewaris Takhta Besi', 'Menyelesaikan cerita utama tanpa memurnikan 3 Kuil Rahasia.', 'Raka menyerap seluruh Cakra Waktu dan menjadi Dewa baru yang dingin dan kesepian—mengulang siklus tirani langit.'],
          ['Ending B: Penjaga Fajar', 'Menuntaskan seluruh quest NPC Resi Wening & Empu Brahma.', 'Raka mengembalikan Cakra Waktu ke bumi, menghapus keabadian para dewa agar manusia menentukan nasibnya sendiri.'],
          ['Ending C (True Ending): Keselarasan Kala', 'Menemukan seluruh Prasasti Purba dan mematahkan postur Batara Kala fase 2 lewat Parry pamungkas.', 'Raka menyatu kembali dengan kesadaran sejati Batara Kala, menyembuhkan retakan Alam Roh dan membuka New Game+ dengan tantangan Dewa Sejati.'],
        ],
      },
    ],
  },
  {
    id: 'characters-enemies',
    number: '03',
    title: 'Karakter, NPC & Ekologi Musuh',
    subtitle: 'Protagonis, Sekutu Kuil, Monster Mitologi, Roh Jahat & Dewa yang Jatuh',
    blocks: [
      {
        type: 'table',
        heading: 'Karakter Utama & NPC Penting',
        headers: ['Nama', 'Peran', 'Latar Belakang & Mekanik'],
        rows: [
          ['Raka Sang Penitis', 'Protagonis', 'Pejuang gesit bersenjata Tongkat Cakrawala yang dapat memanjang secara magis. Menguasai 3 transformasi hewan/makhluk mitologi dan Ultimate Gada Langit.'],
          ['Resi Wening', 'NPC Pertapa & Quest Giver', 'Penjaga Pelataran Paduraksa yang buta namun mampu melihat aliran sukma. Memberikan quest berburu roh dan mengungkap sejarah kelam langit.'],
          ['Empu Brahma', 'NPC Pandai Besi Roh', 'Pandai besi abadi yang berdiam di Kuil Cakra. Menempa pecahan Prasasti menjadi Tongkat Surya, Zirah Basal, dan Pusaka Langit.'],
        ],
      },
      {
        type: 'list',
        heading: 'Klasifikasi Musuh & Desain Ancaman',
        items: [
          'Roh Jahat — Roh Kabut (Wraith): Musuh lincah yang melayang, menyerang dengan cakaran bayangan jarak dekat dan tembakan bola kabut dari jauh. Rentan terhadap Counter Riposte.',
          'Monster Mitologi — Buta Penjaga Kuil: Raksasa batu berarmor perunggu yang lambat tetapi memiliki hantaman area (AoE) penghancur stamina. Membutuhkan Dodge ke samping atau Heavy Attack pemecah postur.',
          'Monster Elit — Singa Barong Bara: Penjaga gerbang kuil yang mampu melakukan menerjang beruntun 4 kali dengan elemen api; menjatuhkan material langka untuk upgrade armor.',
          'Dewa yang Jatuh — Dewi Sri Terkorupsi & Batara Kala: Entitas setinggi 4–8 meter dengan bar HP dan Postur terpisah, pergantian fase drastis, serta serangan sinematik ber-telegraph emas/merah.',
        ],
      },
    ],
  },
  {
    id: 'combat-system',
    number: '04',
    title: 'Sistem Combat Detail',
    subtitle: 'Frame Data, I-Frames, Perfect Dodge Slow-Motion, Parry & Transformasi',
    blocks: [
      {
        type: 'paragraph',
        heading: 'Filosofi Pertarungan Agresif-Presisi',
        text: 'Berbeda dengan Soulslike lambat yang pasif menunggu di balik perisai, Astra Kala mendorong pemain untuk selalu proaktif. Setiap serangan ringan mengisi meter Fokus (Focus), sementara Dodge tepat waktu dan Parry mengisi Fokus secara drastis untuk melepaskan Heavy Attack pemecah postur maupun Ultimate Gada Langit Runtuh.',
      },
      {
        type: 'table',
        heading: 'Matriks Aksi & Frame Timing (60 FPS Baseline)',
        headers: ['Aksi', 'Input', 'Biaya / Jendela', 'Efek & Keunggulan Taktis'],
        rows: [
          ['Light Attack (3-Hit Combo)', 'LMB / J', '0 Stamina · Startup 8f', 'Kombo cepat: Sapuan Kiri -> Tusukan Berputar -> Pukulan Ganda. Mengisi +10 Fokus tiap kena.'],
          ['Heavy Attack (Leaping Slam)', 'RMB / K', '24 Stamina · Startup 18f', 'Lompatan memutar dengan gelombang kejut tanah. Memberikan kerusakan Postur masif dan Stagger.'],
          ['Dodge & I-Frame', 'Space', '20 Stamina · 19f (0.32s) I-Frame', 'Berguling cepat menembus serangan horizontal. Dapat membatalkan animasi recovery Light Attack.'],
          ['Perfect Dodge (Mata Waktu)', 'Space tepat saat serangan tiba', '+35 Stamina · +25 Fokus', 'Memicu Slow-Motion 22% kecepatan dunia selama 1.3 detik, meninggalkan klon emas, membuka celah serangan balik aman.'],
          ['Parry & Counter Riposte', 'F / Q', '17f (0.28s) Active Window', 'Menangkis tebasan musuh dengan percikan api logam. Mematahkan postur musuh & memicu jendela Counter 2.2x Damage.'],
          ['Ultimate: Gada Langit Runtuh', 'R (100% Fokus)', '100 Fokus · Kebal selama animasi', 'Tongkat membesar hingga ukuran raksasa dan menghantam arena dengan gelombang kejut petir & emas.'],
        ],
      },
      {
        type: 'list',
        heading: 'Sistem Tiga Transformasi Makhluk',
        items: [
          '1. Wujud Garuda Bara (Api & Kecepatan): Memberikan sayap api, kecepatan gerak +35%, ledakan terjangan meteor saat diaktifkan, dan tambahan burn damage di setiap serangan.',
          '2. Wujud Kurma Besi (Batu & Poise): Menyelimuti tubuh dengan cangkang obsidian-emas, meredam 55% kerusakan yang masuk, serta memberi ketahanan Anti-Stagger (Hyper Armor).',
          '3. Wujud Naga Kabut (Petir & Kritikal): Membungkus tongkat dengan pusaran kilat biru, meningkatkan peluang Critical Hit sebesar +40% dan mempercepat pemulihan stamina.',
        ],
      },
    ],
  },
  {
    id: 'skill-tree',
    number: '05',
    title: 'Struktur Skill Tree (4 Cabang)',
    subtitle: 'Progresi Karakter Berbasis Sari Sukma & Fleksibilitas Respec Tanpa Biaya',
    blocks: [
      {
        type: 'table',
        heading: 'Empat Cabang Utama Pohon Keahlian',
        headers: ['Cabang', 'Tier 1 (Dasar)', 'Tier 2 (Spesialisasi)', 'Tier 3 (Puncak)'],
        rows: [
          ['Jalan Tongkat (Staff)', 'Tebasan Cakra I (+18% Light Dmg)', 'Hantaman Guntur (+28% Heavy & Stagger)', 'Gada Langit Sempurna (+35% Ultimate)'],
          ['Langkah Bayangan (Evasion)', 'Langkah Angin (-25% Dodge Stamina)', 'Mata Waktu (+0.5s Slow-Mo & Fokus)', 'Tangkisan Kilat (+50ms Parry & +45% Riposte)'],
          ['Wujud Sukma (Transform)', 'Resonansi Garuda (+3s Durasi)', 'Kulit Kurma Besi (-20% Cooldown)', 'Keselarasan Tiga Roh (Heal 15% saat Transform)'],
          ['Mantra Purba (Vitality)', 'Nafas Semesta (+30 HP & Regen)', 'Tirta Amerta (+1 Charge Heal)', 'Segel Dewa Purba (Armor Break Aura)'],
        ],
      },
      {
        type: 'paragraph',
        heading: 'Fleksibilitas Build & Uji Coba di Kuil Cakra',
        text: 'Seluruh poin Sari Sukma yang telah dialokasikan dapat di-reset kapan saja di Kuil Cakra tanpa penalti. Hal ini memungkinkan pemain bereksperimen antara build Parrying Defensif melawan boss agresif atau build Transformasi Agresif untuk membersihkan gerombolan roh.',
      },
    ],
  },
  {
    id: 'boss-design',
    number: '06',
    title: 'Desain Boss Battle Multi-Fase',
    subtitle: 'Koreografi Pertarungan Epik, Pola Telegraph, dan Dinamika Arena',
    blocks: [
      {
        type: 'paragraph',
        heading: 'Boss Utama Demo Interaktif: Batara Kala — Dewa Waktu yang Terbuang',
        text: 'Bertarung di atas Mandala Batu Pelataran Paduraksa, Batara Kala adalah raksasa berzirah perunggu retak dengan lingkaran halo pecah yang berputar di punggungnya. Ia mengayunkan Sabit Waktu sepanjang 4 meter yang mampu memancarkan tebasan energi dan lompatan gempa.',
      },
      {
        type: 'table',
        heading: 'Fase Pertarungan Batara Kala',
        headers: ['Fase', 'Pemicu & Perubahan Arena', 'Pola Serangan & Counterplay'],
        rows: [
          ['Fase 1: Penjaga Senja (100%–50% HP)', 'Kabut senja keemasan menyelimuti arena; gong perunggu berdentang.', '1) Tebasan Sabit Horisontal (Parryable/Dodge) · 2) Hantaman Langit Vertikal (Perfect Dodge memicu Slow-Mo) · 3) Sapuan Berputar (Jaga jarak atau Kurma Besi).'],
          ['Transisi Fase (50% HP)', 'Langit berubah merah badai, petir menyambar, halo punggungnya menyala crimson.', 'Ledakan dorong (Knockback Aura) + raungan Dewa yang memulihkan posturnya.'],
          ['Fase 2: Penghenti Waktu (50%–0% HP)', 'Badai merah penuh, hujan abu & kilat konstan di latar Mahameru.', '1) Kombo 3-Tebasan Kilat Beruntun · 2) Terjangan Meteorik Udara dengan gelombang kejut lebar · 3) Tembakan Orb Waktu Terkutuk yang memaksa pemain bergerak dinamis.'],
        ],
      },
      {
        type: 'list',
        heading: 'Boss Wilayah Lain dalam Rancangan Penuh',
        items: [
          'Raksasa Kabut Rimba (Act I): Boss bertubuh lumut dan kayu raksasa yang memanipulasi kabut ilusi; pemain harus mendengarkan isyarat audio seruling bambu sebelum serangannya muncul dari kabut.',
          'Dewi Sri Terkorupsi (Act II): Pertarungan dua entitas di mana akar teratai raksasa menyembuhkan sang Dewi jika tidak dihancurkan menggunakan wujud Garuda Bara.',
        ],
      },
    ],
  },
  {
    id: 'world-map',
    number: '07',
    title: 'Desain Map Dunia & Ekosistem',
    subtitle: 'Semi-Open World 4 Wilayah Terhubung, Cuaca Dinamis & Siklus Siang-Malam',
    blocks: [
      {
        type: 'table',
        heading: 'Empat Bioma Utama Dunia Astra Kala',
        headers: ['Wilayah', 'Estetika & Landmark', 'Sistem Cuaca & Siklus Waktu'],
        rows: [
          ['1. Hutan Kuno Rimba Kabut', 'Pohon beringin raksasa berlumut, jembatan akar purba, reruntuhan arca batu.', 'Kabut pagi tebal (mengurangi jarak pandang musuh) beralih ke hujan gerimis senja.'],
          ['2. Kuil Misterius Paduraksa', 'Gerbang belah raksasa, kolam pantulan langit, lentera batu menyala, arena mandala.', 'Senja keemasan -> Malam berbintang -> Badai merah saat membangunkan Dewa.'],
          ['3. Gunung Suci Mahameru', 'Tebing basal hitam, tangga naga menuju puncak kawah, kuil pandai besi di tebing.', 'Angin kencang, hujan abu vulkanik panas di kaki gunung, badai salju di puncak.'],
          ['4. Alam Roh Nirwana Retak', 'Pulau-pulau batu melayang di atas awan ungu, rantai emas langit yang terputus.', 'Gravitasi rendah di jalur lompat, cahaya aurora roh tanpa siklus matahari biasa.'],
        ],
      },
      {
        type: 'list',
        heading: 'Eksplorasi, Rahasia & Kolektibel',
        items: [
          'Prasasti Purba (Ancient Tablets): Tablet batu bercahaya yang tersembunyi di balik pilar, patung, dan jalur samping—memberikan Sari Sukma, material Crafting langka, dan potongan lore.',
          'Kuil Cakra (Sanctuary Shrines): Titik peristirahatan yang memulihkan HP & Air Suci Tirta, mengizinkan pemain mengubah Cuaca & Waktu melalui meditasi, membuka Skill Tree, dan menempa Equipment.',
          'Jalur Pintas Organik: Setiap gerbang kuil dan lift batu yang dibuka dari sisi dalam menghubungkan kembali area eksplorasi ke Kuil Cakra tanpa layar loading.',
        ],
      },
    ],
  },
  {
    id: 'monetization',
    number: '08',
    title: 'Strategi Monetisasi & Model Bisnis',
    subtitle: 'Pendekatan Premium AAA Tanpa Pay-to-Win',
    blocks: [
      {
        type: 'paragraph',
        heading: 'Komitmen Pengalaman Premium Murni',
        text: 'Sebagai Action RPG single-player AAA berfokus pada keterampilan pemain dan narasi mendalam, Astra Kala: Wasiat Langit menolak keras loot box, gacha senjata, maupun microtransaction penambah status (Zero Pay-to-Win). Seluruh senjata terkuat, transformasi, dan kosmetik armor diperoleh murni lewat eksplorasi dan keberhasilan menaklukkan boss.',
      },
      {
        type: 'table',
        heading: 'Struktur Produk & Ekspansi Resmi',
        headers: ['Produk', 'Harga Target', 'Isi Paket'],
        rows: [
          ['Edisi Standar (PC / Console)', '$59.99 USD', 'Game penuh (Act I–IV), New Game+, 3 Ending, Mode Boss Rush pasca-tamat.'],
          ['Edisi Pusaka Deluxe', '$69.99 USD', 'Game penuh + Buku Seni Digital, Rekaman Orkestra Lengkap, dan Zirah Kosmetik Awal (setara stat awal).'],
          ['DLC Ekspansi: Bayangan Samudra (Bulan +6)', '$24.99 USD', 'Kampanye tambahan 12 jam di kerajaan bawah laut, 1 wujud transformasi baru (Lele Raksasa/Makara), dan 4 boss baru.'],
        ],
      },
    ],
  },
  {
    id: 'roadmap-12m',
    number: '09',
    title: 'Rencana Pengembangan 12 Bulan',
    subtitle: 'Roadmap Produksi Studio dari Pra-Produksi hingga Peluncuran Gold Master',
    blocks: [
      {
        type: 'table',
        heading: 'Jadwal Tonggak Pencapaian (Bulan 1 – Bulan 12)',
        headers: ['Fase & Periode', 'Fokus Utama Tim', 'Deliverable Terukur'],
        rows: [
          ['Bulan 1–2: Pra-Produksi & Prototipe', 'Core Combat Loop, Greybox Arena, GDD Final, Arsitektur UE5 Nanite/Lumen.', 'Prototipe playable 1v1 dengan Light/Heavy, Dodge I-Frame, dan Parry responsif.'],
          ['Bulan 3–5: Vertical Slice (Act I & Boss 1)', 'Pembuatan aset 3D detail, sistem Transformasi Garuda/Kurma/Naga, integrasi Wwise & animasi motion-capture.', 'Vertical Slice berkualitas rilis berdurasi 45 menit untuk uji coba internal & publisher showcase.'],
          ['Bulan 6–8: Produksi Penuh (Bioma, Boss & NPC)', 'Pembangunan 4 bioma semi-open world, 6 boss utama, 18 jenis musuh, pohon Skill Tree & sistem Crafting.', 'Feature-Complete Alpha Build: seluruh alur cerita Act I–IV dan side-quest dapat dimainkan dari awal hingga tamat.'],
          ['Bulan 9–10: Voice Acting, Orkestra & Balancing', 'Rekaman penuh voice acting (ID/EN/JP/CN), sesi rekaman orkestra & gamelan live, tuning frame data boss & ekonomi Sari Sukma.', 'Content-Complete Beta Build dengan performa stabil 60 FPS dan 3 ending berfungsi penuh.'],
          ['Bulan 11–12: QA Intensif, Optimasi & Gold Master', 'Pengujian bug kritis, optimasi shader & memory footprint di console/PC, sertifikasi platform, dan hari peluncuran.', 'Gold Master Build siap rilis global + Patch Hari Pertama & rencana roadmap pasca-rilis.'],
        ],
      },
    ],
  },
];
