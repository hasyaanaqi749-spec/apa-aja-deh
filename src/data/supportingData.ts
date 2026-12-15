import type {
  CurrentlyItem,
  FunFactItem,
  TimelineEventItem,
} from '@/types/content';

export const PLACEHOLDER_FUN_FACTS: FunFactItem[] = [
  {
    id: 'fact-1',
    fact: {
      en: '[Placeholder: Add a small daily habit about Oniel—for example how he starts his morning or organizes his desk.]',
      id: '[Placeholder: Tambahkan kebiasaan kecil sehari-hari Oniel—misalnya caranya memulai pagi atau merapikan meja.]',
    },
    stickerLabel: {
      en: 'Daily Habit',
      id: 'Kebiasaan',
    },
    category: 'habit',
    tone: 'sage',
    sortOrder: 1,
  },
  {
    id: 'fact-2',
    fact: {
      en: '[Placeholder: Share a cute preference Oniel has—like a go-to drink, weather preference, or comfort snack.]',
      id: '[Placeholder: Bagikan hal kecil yang Oniel sukai—seperti minuman favorit, cuaca kesukaan, atau camilan nyaman.]',
    },
    stickerLabel: {
      en: 'Little Like',
      id: 'Kesukaan',
    },
    category: 'likes',
    tone: 'blush',
    sortOrder: 2,
  },
  {
    id: 'fact-3',
    fact: {
      en: '[Placeholder: Write a playful quirk or unexpected trivia friends notice about Ohyul Kwon.]',
      id: '[Placeholder: Tulis keunikan lucu atau fakta tak terduga yang sering disadari teman-teman tentang Ohyul Kwon.]',
    },
    stickerLabel: {
      en: 'Sweet Quirk',
      id: 'Keunikan',
    },
    category: 'quirk',
    tone: 'lavender',
    sortOrder: 3,
  },
  {
    id: 'fact-4',
    fact: {
      en: '[Placeholder: Add another memorable fun fact about Oniel here later via Admin Dashboard.]',
      id: '[Placeholder: Tambahkan fakta seru lain tentang Oniel di sini nanti lewat Admin Dashboard.]',
    },
    stickerLabel: {
      en: 'Little Note',
      id: 'Catatan Kecil',
    },
    category: 'habit',
    tone: 'cream',
    sortOrder: 4,
  },
];

export const PLACEHOLDER_CURRENTLY: CurrentlyItem[] = [
  {
    id: 'curr-1',
    activityType: 'listening',
    title: {
      en: '[Placeholder: Currently Listening]',
      id: '[Placeholder: Sedang Didengarkan]',
    },
    detail: {
      en: '[Placeholder: Write the song, album, or playlist Oniel has on repeat lately.]',
      id: '[Placeholder: Tulis lagu, album, atau playlist yang sedang sering Oniel putar akhir-akhir ini.]',
    },
    tone: 'lavender',
  },
  {
    id: 'curr-2',
    activityType: 'watching',
    title: {
      en: '[Placeholder: Currently Watching]',
      id: '[Placeholder: Sedang Ditonton]',
    },
    detail: {
      en: '[Placeholder: Mention the drama, anime, or movie Oniel is currently following.]',
      id: '[Placeholder: Sebutkan drama, anime, atau film yang sedang Oniel ikuti saat ini.]',
    },
    tone: 'baby-blue',
  },
  {
    id: 'curr-3',
    activityType: 'reading',
    title: {
      en: '[Placeholder: Currently Reading]',
      id: '[Placeholder: Sedang Dibaca]',
    },
    detail: {
      en: '[Placeholder: Add the book, essay, or webtoon sitting on Oniel’s nightstand.]',
      id: '[Placeholder: Tambahkan buku, esai, atau webtoon yang sedang Oniel baca.]',
    },
    tone: 'cream',
  },
  {
    id: 'curr-4',
    activityType: 'doing',
    title: {
      en: '[Placeholder: Currently Doing]',
      id: '[Placeholder: Sedang Dilakukan]',
    },
    detail: {
      en: '[Placeholder: Share a cozy routine, project, or hobby Oniel is working on right now.]',
      id: '[Placeholder: Ceritakan rutinitas santai, proyek, atau hobi yang sedang Oniel tekuni sekarang.]',
    },
    tone: 'sage',
  },
];

export const PLACEHOLDER_TIMELINE: TimelineEventItem[] = [
  {
    id: 'time-1',
    dateLabel: {
      en: '[Placeholder: Date / Chapter 01]',
      id: '[Placeholder: Tanggal / Bab 01]',
    },
    title: {
      en: '[Placeholder: First Chapter Milestone]',
      id: '[Placeholder: Momen Awal Penting]',
    },
    description: {
      en: '[Placeholder: Describe an early milestone or meaningful beginning in Oniel’s story.]',
      id: '[Placeholder: Jelaskan momen awal atau permulaan bermakna dalam perjalanan cerita Oniel.]',
    },
    hasLinkedMemory: false,
    tone: 'blush',
    sortOrder: 1,
  },
  {
    id: 'time-2',
    dateLabel: {
      en: '[Placeholder: Date / Chapter 02]',
      id: '[Placeholder: Tanggal / Bab 02]',
    },
    title: {
      en: '[Placeholder: Memorable Turning Point]',
      id: '[Placeholder: Titik Balik Berkesan]',
    },
    description: {
      en: '[Placeholder: Add a date and description for an important moment you want preserved in the timeline.]',
      id: '[Placeholder: Tambahkan tanggal dan deskripsi momen penting yang ingin diabadikan di linimasa.]',
    },
    hasLinkedMemory: true,
    tone: 'lavender',
    sortOrder: 2,
  },
  {
    id: 'time-3',
    dateLabel: {
      en: '[Placeholder: Date / Chapter 03]',
      id: '[Placeholder: Tanggal / Bab 03]',
    },
    title: {
      en: '[Placeholder: Recent Cozy Highlight]',
      id: '[Placeholder: Momen Hangat Terbaru]',
    },
    description: {
      en: '[Placeholder: Share a recent highlight or update—you can add, edit, or reorder timeline dates anytime from Admin.]',
      id: '[Placeholder: Bagikan momen terbaru—kamu bisa menambah, mengedit, atau mengurutkan tanggal kapan saja lewat Admin.]',
    },
    hasLinkedMemory: false,
    tone: 'sage',
    sortOrder: 3,
  },
];