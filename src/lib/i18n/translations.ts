export type Language = 'en' | 'id';

export type NavRouteKey =
  | 'home'
  | 'about'
  | 'favorites'
  | 'moodboard'
  | 'music'
  | 'memories'
  | 'funFacts'
  | 'currently'
  | 'timeline'
  | 'quiz'
  | 'letters';

export interface NavItem {
  key: NavRouteKey;
  href: string;
  label: string;
  shortDesc: string;
  tone: 'blush' | 'lavender' | 'baby-blue' | 'sage' | 'cream';
}

export const TRANSLATIONS = {
  en: {
    brand: "Oniel's Diary",
    languageLabel: 'EN',
    switchToLabel: 'ID',
    switchAriaLabel: 'Switch language to Indonesian',
    nav: {
      moreLabel: 'More Pages',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      groups: {
        about: 'About Oniel',
        tastes: 'Tastes & Visuals',
        stories: 'Stories & Guests',
      },
      items: [
        {
          key: 'home',
          href: '/',
          label: 'Home',
          shortDesc: 'Welcome cover and diary overview',
          tone: 'blush',
        },
        {
          key: 'about',
          href: '/about',
          label: 'About Me',
          shortDesc: 'Get to know Ohyul Kwon (Oniel)',
          tone: 'lavender',
        },
        {
          key: 'favorites',
          href: '/favorites',
          label: 'My Favorites',
          shortDesc: 'Comfort films, anime, series, and books',
          tone: 'cream',
        },
        {
          key: 'moodboard',
          href: '/moodboard',
          label: 'Moodboard',
          shortDesc: 'Pastel frames and aesthetic inspirations',
          tone: 'baby-blue',
        },
        {
          key: 'music',
          href: '/music',
          label: 'Music Corner',
          shortDesc: 'Soft playlists and late-night songs',
          tone: 'lavender',
        },
        {
          key: 'memories',
          href: '/memories',
          label: 'Little Memories',
          shortDesc: 'Polaroid moments worth keeping',
          tone: 'blush',
        },
        {
          key: 'funFacts',
          href: '/fun-facts',
          label: 'Fun Facts',
          shortDesc: 'Little habits, quirks, and sweet trivia',
          tone: 'sage',
        },
        {
          key: 'currently',
          href: '/currently',
          label: 'Currently',
          shortDesc: 'Reading, watching, listening, and feeling',
          tone: 'cream',
        },
        {
          key: 'timeline',
          href: '/timeline',
          label: 'Little Timeline',
          shortDesc: 'Gentle milestones along the way',
          tone: 'sage',
        },
        {
          key: 'quiz',
          href: '/quiz',
          label: 'Quiz',
          shortDesc: 'How well do you know Oniel?',
          tone: 'baby-blue',
        },
        {
          key: 'letters',
          href: '/letters',
          label: 'Letters to Oniel',
          shortDesc: 'Leave a cozy note in the guestbook',
          tone: 'blush',
        },
      ] as NavItem[],
    },
    home: {
      greetingBadge: 'Welcome to my cozy corner',
      characterName: 'Ohyul Kwon',
      nicknameLine: 'mostly called Oniel',
      tagline: 'A little scrapbook of everything that makes me, me.',
      intro:
        'Hi there! Step inside my digital diary—a calm, pastel-filled space where I collect quiet mornings, favorite melodies, polaroid memories, and warm letters from friends.',
      primaryCta: 'Read About Me',
      secondaryCta: 'Write a Letter',
      polaroidCaption: 'Ohyul Kwon · Oniel',
      polaroidSubcaption: 'Pastel pages, pressed flowers & warm tea',
      exploreTitle: 'Inside the Scrapbook',
      exploreSubtitle:
        'Pick a chapter below to wander through Oniel’s world, hobbies, and saved keepsakes.',
      previewTitle: 'Fresh from the Diary',
      previewSubtitle: 'A quick peek at recent notes, favorites, and what is on Oniel’s desk right now.',
      openSection: 'Open page',
      memoriesPreview: {
        label: 'Little Memories',
        viewAll: 'See all memories',
        items: [
          {
            title: 'Vanilla Latte & Rainy Window',
            date: 'Autumn Morning',
            note: 'Watched raindrops race along the café glass while scribbling lyrics in the corner of my notebook.',
          },
          {
            title: 'Evening Walk Under Lavender Skies',
            date: 'Quiet Weekend',
            note: 'Took a detour past the bakery just to catch the pastel sunset before heading home.',
          },
        ],
      },
      favoritesPreview: {
        label: 'My Favorites',
        viewAll: 'Explore favorites',
        items: [
          {
            category: 'Music',
            title: 'Soft Acoustic Evenings',
            detail: 'Dreamy indie & gentle lo-fi tracks',
          },
          {
            category: 'Anime',
            title: 'Slice-of-Life Classics',
            detail: 'Warm stories about everyday kindness',
          },
          {
            category: 'Film',
            title: 'Pastel Coming-of-Age',
            detail: 'Cozy cinema for slow Sunday nights',
          },
        ],
      },
      currentlyPreview: {
        label: 'Currently',
        viewAll: 'Open currently',
        items: [
          { kind: 'Listening', value: 'Warm vinyl & soft piano ballads' },
          { kind: 'Reading', value: 'A pocket poetry anthology' },
          { kind: 'Sipping', value: 'Iced chamomile honey tea' },
          { kind: 'Mood', value: 'Dreamy, grateful & cozy' },
        ],
      },
    },
    placeholderPage: {
      backHome: 'Back to Home',
      comingSoonTitle: 'Scrapbook Chapter Ready',
      comingSoonBody:
        'This section is connected to the main navigation and ready to be filled with real Supabase content in the next phases.',
    },
    footer: {
      title: "Oniel's Diary",
      note: 'Crafted with soft pastel pages for Ohyul Kwon (Oniel).',
      subnote: 'Bilingual Digital Scrapbook · English & Indonesia',
    },
  },
  id: {
    brand: "Oniel's Diary",
    languageLabel: 'ID',
    switchToLabel: 'EN',
    switchAriaLabel: 'Ganti bahasa ke English',
    nav: {
      moreLabel: 'Halaman Lain',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
      groups: {
        about: 'Tentang Oniel',
        tastes: 'Selera & Visual',
        stories: 'Cerita & Tamu',
      },
      items: [
        {
          key: 'home',
          href: '/',
          label: 'Beranda',
          shortDesc: 'Sampul utama dan ringkasan diary',
          tone: 'blush',
        },
        {
          key: 'about',
          href: '/about',
          label: 'Tentang Aku',
          shortDesc: 'Kenalan lebih dekat dengan Ohyul Kwon (Oniel)',
          tone: 'lavender',
        },
        {
          key: 'favorites',
          href: '/favorites',
          label: 'Favoritku',
          shortDesc: 'Film, anime, serial, dan buku kesukaan',
          tone: 'cream',
        },
        {
          key: 'moodboard',
          href: '/moodboard',
          label: 'Moodboard',
          shortDesc: 'Kolase foto pastel dan inspirasi visual',
          tone: 'baby-blue',
        },
        {
          key: 'music',
          href: '/music',
          label: 'Sudut Musik',
          shortDesc: 'Playlist lembut dan lagu pengantar malam',
          tone: 'lavender',
        },
        {
          key: 'memories',
          href: '/memories',
          label: 'Kenangan Kecil',
          shortDesc: 'Momen polaroid yang sayang dilewatkan',
          tone: 'blush',
        },
        {
          key: 'funFacts',
          href: '/fun-facts',
          label: 'Fakta Unik',
          shortDesc: 'Kebiasaan kecil dan trivia manis tentang Oniel',
          tone: 'sage',
        },
        {
          key: 'currently',
          href: '/currently',
          label: 'Saat Ini',
          shortDesc: 'Sedang dibaca, ditonton, didengar, dan dirasa',
          tone: 'cream',
        },
        {
          key: 'timeline',
          href: '/timeline',
          label: 'Linimasa Kecil',
          shortDesc: 'Jejak momen berkesan dari waktu ke waktu',
          tone: 'sage',
        },
        {
          key: 'quiz',
          href: '/quiz',
          label: 'Kuis',
          shortDesc: 'Seberapa kenal kamu dengan Oniel?',
          tone: 'baby-blue',
        },
        {
          key: 'letters',
          href: '/letters',
          label: 'Surat untuk Oniel',
          shortDesc: 'Tulis pesan hangat di buku tamu',
          tone: 'blush',
        },
      ] as NavItem[],
    },
    home: {
      greetingBadge: 'Selamat datang di sudut nyamanku',
      characterName: 'Ohyul Kwon',
      nicknameLine: 'akrab dipanggil Oniel',
      tagline: 'A little scrapbook of everything that makes me, me.',
      intro:
        'Hai! Silakan mampir ke diary digitalku—ruang bernuansa pastel yang tenang tempat aku menyimpan pagi yang hangat, melodi favorit, kenangan polaroid, dan surat manis dari teman-teman.',
      primaryCta: 'Kenali Oniel',
      secondaryCta: 'Kirim Surat',
      polaroidCaption: 'Ohyul Kwon · Oniel',
      polaroidSubcaption: 'Lembaran pastel, bunga kering & teh hangat',
      exploreTitle: 'Isi Halaman Scrapbook',
      exploreSubtitle:
        'Pilih salah satu bab di bawah ini untuk menelusuri dunia, hobi, dan kenangan milik Oniel.',
      previewTitle: 'Cuplikan dari Meja Diary',
      previewSubtitle: 'Intip beberapa kenangan, karya favorit, dan aktivitas Oniel saat ini.',
      openSection: 'Buka halaman',
      memoriesPreview: {
        label: 'Kenangan Kecil',
        viewAll: 'Lihat semua kenangan',
        items: [
          {
            title: 'Vanilla Latte & Jendela Hujan',
            date: 'Pagi Musim Gugur',
            note: 'Menatap titik hujan di kaca kafe sambil mencatat potongan lirik di sudut buku catatan.',
          },
          {
            title: 'Jalan Sore di Bawah Langit Lavender',
            date: 'Akhir Pekan Tenang',
            note: 'Sempatkan memutar lewat toko roti demi melihat langit senja pastel sebelum pulang.',
          },
        ],
      },
      favoritesPreview: {
        label: 'Favoritku',
        viewAll: 'Jelajahi favorit',
        items: [
          {
            category: 'Musik',
            title: 'Akustik Malam yang Lembut',
            detail: 'Lagu indie dreamy & lo-fi santai',
          },
          {
            category: 'Anime',
            title: 'Slice-of-Life Hangat',
            detail: 'Cerita sederhana tentang kebaikan sehari-hari',
          },
          {
            category: 'Film',
            title: 'Sinema Pastel Coming-of-Age',
            detail: 'Tontonan nyaman untuk Minggu malam',
          },
        ],
      },
      currentlyPreview: {
        label: 'Saat Ini',
        viewAll: 'Buka halaman saat ini',
        items: [
          { kind: 'Mendengar', value: 'Vinyl hangat & balada piano lembut' },
          { kind: 'Membaca', value: 'Antologi puisi saku' },
          { kind: 'Menikmati', value: 'Teh kamomil madu dingin' },
          { kind: 'Suasana', value: 'Dreamy, bersyukur & nyaman' },
        ],
      },
    },
    placeholderPage: {
      backHome: 'Kembali ke Beranda',
      comingSoonTitle: 'Halaman Bab Sudah Siap',
      comingSoonBody:
        'Rute halaman ini sudah terhubung dengan navigasi utama dan siap diisi konten nyata dari Supabase pada phase berikutnya.',
    },
    footer: {
      title: "Oniel's Diary",
      note: 'Dirangkai dengan lembaran pastel lembut untuk Ohyul Kwon (Oniel).',
      subnote: 'Scrapbook Digital Dua Bahasa · English & Indonesia',
    },
  },
} as const;