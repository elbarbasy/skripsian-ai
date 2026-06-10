import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';
import { generateText } from '@/lib/ai';
import { ACADEMIC_SYSTEM_PROMPT, writingModeDirective, WritingMode } from '@/lib/ai-prompts';
import { CHAPTER_OUTLINES, ChapterKey } from '@/lib/chapter-prompts';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req);
    const body = await req.json();
    const { 
      title = "Penerapan Kecerdasan Buatan dalam Kehidupan Sehari-hari", 
      topic = "AI & Otomasi", 
      studyProgram = "Teknik Informatika", 
      researchMethod = "Kualitatif Deskriptif", 
      chapter = "BAB_I", 
      writingMode = 'BALANCED', 
      extraInstructions = "",
      rulesText = "",
      journalsList = [],
      priorChaptersText = ""
    } = body;

    if (!chapter) {
      return NextResponse.json({ error: "Kolom 'chapter' harus diisi." }, { status: 400 });
    }

    const chapterKey = chapter as ChapterKey;
    const mode = writingMode as WritingMode;

    // 1. Compile references/journals context if any
    let journalsContext = '';
    if (Array.isArray(journalsList) && journalsList.length > 0) {
      journalsContext = journalsList
        .map((j: any) => `- Jurnal Rujukan: "${j.title}" (${j.author || 'Penulis'}). Ringkasan: ${j.summary || '-'}. Temuan/Hasil: ${j.results || '-'}`)
        .join('\n');
    }

    // 2. Prepare System Instructions
    const systemInstruction = `${ACADEMIC_SYSTEM_PROMPT}\n\n${writingModeDirective(mode)}`;

    // 3. Prepare User Prompt
    const userPrompt = `Tulis draf lengkap akademik untuk ${chapterKey} dari karya ilmiah skripsi sebagai berikut:

DATA PROYEK SKRIPSI MAHASISWA:
- Judul Skripsi: ${title}
- Topik Penelitian: ${topic}
- Program Studi (Prodi): ${studyProgram}
- Metode Penelitian: ${researchMethod}

${rulesText ? `ATURAN PEDOMAN FORMAT KAMPUS:\n${rulesText}` : ''}

STRUKTUR SUBBAB DAN OUTLINE AKADEMIS YANG WAJIB DIIKUTI:
${CHAPTER_OUTLINES[chapterKey] || 'Buat bab pendahuluan yang mendalam.'}

${journalsContext ? `REFERENSI JURNAL RUJUKAN (Integrasikan sebagai sitasi in-text halus, e.g. APA / IEEE):\\n${journalsContext}` : ''}
${priorChaptersText ? `\\nKONTEKS BAB SEBELUMNYA (Agar argumen sejalan, koheren, dan konsisten):\\n${priorChaptersText}` : ''}
${extraInstructions ? `\\nPETUNJUK TAMBAHAN KHUSUS DARI MAHASISWA:\\n${extraInstructions}` : ''}

Tulis naskah bab sepenuhnya dalam format Markdown akademis yang rapi dan terstruktur menggunakan heading subbab (e.g. ## 1.1 Latar Belakang). Jangan menyertakan kata pembuka informal (seperti "Berikut draf bab yang Anda minta..."). Mulai naskah langsung dengan nama bab dan judul subbab pertama.`;

    // 4. Generate from Gemini
    const content = await generateText({
      prompt: userPrompt,
      systemInstruction,
      temperature: 0.65,
    });

    return NextResponse.json({
      key: chapterKey,
      content,
      version: 1,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("POST /api/chapters/generate/ error:", error);
    return NextResponse.json({ error: error.message || "Gagal menghasilkan draf bab skripsi." }, { status: 500 });
  }
}
