export type ChapterKey = 'BAB_I' | 'BAB_II' | 'BAB_III' | 'BAB_IV' | 'BAB_V';

export const EXAMINER_MODES = ['teori', 'metode', 'implementasi'] as const;
export type ExaminerMode = typeof EXAMINER_MODES[number];

export const CHAPTER_LABELS: Record<ChapterKey, string> = {
  BAB_I: 'BAB I PENDAHULUAN',
  BAB_II: 'BAB II TINJAUAN PUSTAKA',
  BAB_III: 'BAB III METODOLOGI PENELITIAN',
  BAB_IV: 'BAB IV HASIL DAN PEMBAHASAN',
  BAB_V: 'BAB V PENUTUP',
};

/** Per-chapter structural instructions (Indonesian thesis convention). */
export const CHAPTER_OUTLINES: Record<ChapterKey, string> = {
  BAB_I: `BAB I PENDAHULUAN. Tulis subbab berurutan sebagai narasi akademik:
1.1 Latar Belakang Masalah (kerangka piramida terbalik, argumentasi dari fenomena umum ke masalah khusus, sertakan landasan pemikiran).
1.2 Rumusan Masalah (boleh berupa kalimat tanya bernomor, ini pengecualian dari larangan list).
1.3 Batasan Masalah.
1.4 Tujuan Penelitian.
1.5 Manfaat Penelitian (teoritis dan praktis).`,
  BAB_II: `BAB II TINJAUAN PUSTAKA. Tulis sebagai narasi akademik:
2.1 Landasan Teori (uraikan teori-teori relevan secara mendalam, sertakan rujukan sitasi ilmiah).
2.2 Penelitian Terdahulu (bahas penelitian yang setopik, bandingkan dengan posisi penelitian ini).
2.3 Kerangka Berpikir (narasikan alur logika dan hipotesis penelitian secara tekstual).`,
  BAB_III: `BAB III METODOLOGI PENELITIAN. Tulis sebagai narasi akademik:
3.1 Jenis dan Pendekatan Penelitian.
3.2 Metode Penelitian & Desain Sistem/Penelitian.
3.3 Instrumen Penelitian & Sumber Data.
3.4 Tahap/Prosedur Penelitian (uraikan langkah demi langkah secara logis dalam paragraf).
3.5 Teknik Analisis Data.`,
  BAB_IV: `BAB IV HASIL DAN PEMBAHASAN. Tulis sebagai narasi akademik:
4.1 Hasil Penelitian (paparkan temuan terperinci, deskripsikan data utama penelitian).
4.2 Pembahasan (interpretasikan hasil secara kritis, kaitkan kembali dengan teori dan penelitian terdahulu di BAB II).
Sertakan analisis mendalam, bukan sekadar mendeskripsikan angka atau tabel secara mentah.`,
  BAB_V: `BAB V PENUTUP. Tulis sebagai narasi akademik:
5.1 Kesimpulan (jawab rumusan masalah penelitian berdasarkan hasil pembahasan dalam bentuk paragraf naratif yang lugas).
5.2 Saran (saran aplikatif serta saran pengembangan bagi penelitian selanjutnya).`,
};
