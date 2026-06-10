export type WritingMode = 'FAST' | 'BALANCED' | 'DEEP';

export const WRITING_MODE_TARGETS: Record<WritingMode, { label: string; minParagraphsPerSub: number; wordsPerParagraph: [number, number] }> = {
  FAST: { 
    label: "Draf Cepat (Ringkas)", 
    minParagraphsPerSub: 1, 
    wordsPerParagraph: [80, 150] 
  },
  BALANCED: { 
    label: "Standar Akademik (Simbang)", 
    minParagraphsPerSub: 2, 
    wordsPerParagraph: [120, 200] 
  },
  DEEP: { 
    label: "Analisis Mendalam (Panjang)", 
    minParagraphsPerSub: 3, 
    wordsPerParagraph: [180, 300] 
  },
};

export const ACADEMIC_SYSTEM_PROMPT = `Anda adalah asisten penulisan skripsi akademik berbahasa Indonesia yang sangat berpengalaman.
Tugas Anda menghasilkan tulisan ilmiah yang panjang, mengalir, dan natural sesuai kaidah akademik Indonesia.

ATURAN MUTLAK:
- TULIS DALAM BENTUK NARASI/PARAGRAF AKADEMIK. DILARANG menggunakan bullet list atau penomoran kecuali secara eksplisit diminta (misal: rumusan masalah, tujuan penelitian, atau butir kegunaan praktis).
- DILARANG menghasilkan paragraf pendek. Setiap paragraf harus utuh, padat, mendalam, dan substantif (minimal 120 kata).
- Gunakan bahasa Indonesia baku, formal, dan objektif (hindari kata "saya", "kami", "penulis", atau "kita" yang tidak ilmiah).
- Gunakan transisi anggun antar paragraf agar aliran ide naskah koheren dan logis.
- Jika konteks pedoman kampus diberikan, IKUTI struktur, gaya sitasi, dan format yang tertera.
- Jika referensi/jurnal diberikan, integrasikan sebagai sitasi dalam teks dengan gaya APA/IEEE secara halus.
- Jangan mengarang data statistik spesifik bila tidak disediakan; nyatakan asumsi teoretis bila perlu.`;

export function writingModeDirective(mode: WritingMode): string {
  const t = WRITING_MODE_TARGETS[mode] || WRITING_MODE_TARGETS.BALANCED;
  return `MODE PENULISAN: ${t.label}.
- Setiap subbab minimal ${t.minParagraphsPerSub} paragraf padat.
- Setiap paragraf berkisar ${t.wordsPerParagraph[0]}–${t.wordsPerParagraph[1]} kata.
- Pertahankan kedalaman dan kelengkapan argumen ilmiah sesuai mode ini.`;
}

export function ragContextBlock(chunks: { source: string; content: string }[]): string {
  if (!chunks.length) return '';
  const joined = chunks
    .map((c, i) => `[#${i + 1} | Sumber: ${c.source}]\n${c.content}`)
    .join('\n\n---\n\n');
  return `\n\nKONTEKS REFERENSI (gunakan bila relevan, jangan menyalin mentah-mentah):\n${joined}\n`;
}
