import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';
import { generateText } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req);
    const body = await req.json();
    const { 
      title = "Penerapan Kecerdasan Buatan dalam Kehidupan Sehari-hari", 
      studyProgram = "Teknik Informatika", 
      researchMethod = "Kualitatif Deskriptif", 
      target = "proposal", 
      content = "",
      extraNotes = "" 
    } = body;

    const focus: Record<string, string> = {
      proposal: 'Kritisi urgensi masalah, kekuatan perumusan rumusan masalah, keaslian (kebaruan) topik, dan kontribusi draf bagi program studi.',
      metodologi: 'Evaluasi kesesuaian instrumen penelitian, kecukupan populasi/sampel, operasionalisasi variabel, dan keabsahan teknik analisis data.',
      hasil: 'Kritisi kedalaman pembahasan teoritis, keterkaitan hasil temuan dengan rujukan Bab II, kemampuan menyarikan kesimpulan yang logis.',
    };

    const systemInstruction = `Anda bertindak sebagai Dosen Pembimbing Skripsi Utama tingkat universitas di Indonesia yang sangat dihormati, tegas, teliti, menjunjung tinggi integritas ilmiah, namun membina mahasiswa agar kritis secara konstruktif.
Gunakan bahasa Indonesia baku, formal, akademis yang santun tetapi lugas (tanpa basa-basi).`;

    const prompt = `Review naskah draf skripsi bimbingan mahasiswa berikut:

DATA IDENTITAS SKRIPSI:
- Judul Skripsi: ${title}
- Program Studi: ${studyProgram}
- Metode Penelitian: ${researchMethod}

FOKUS PENILAIAN PEMBIMBING: ${focus[target] || 'Evaluasi bab secara menyeluruh.'}
${extraNotes ? `CATATAN ATAU KEWASPADAAN KHUSUS MAHASISWA: ${extraNotes}` : ''}

ISI NASKAH DRAFT BAB SAAT INI:
${content ? content.slice(0, 10000) : '(Mahasiswa belum meletakkan naskah bab — silakan berikan saran pemicu awal, struktur terperinci, dan panduan pengumpulan agar draf lekas dikerjakan)'}

Berikan feedback terstruktur yang komprehensif dalam format Markdown yang rapi dengan heading pembagi berikut:
1. **Penilaian Umum (Global Evaluation)**: Penilaian objektif draf ini.
2. **Kelemahan Utama (Critical Flaws)**: Butir kelemahan logika, penyajian data, sitasi, atau bab teoretis.
3. **Saran Perbaikan Konkret (Tactical Guidance)**: Langkah perbaikan bertahap yang praktis bagi draf.
4. **Pertanyaan Reflektif Uji Pemahaman**: Pertanyaan kunci yang akan Anda tanyakan saat tatap muka bimbingan untuk menguji kejujuran ilmiah mahasiswa.`;

    const feedback = await generateText({
      prompt,
      systemInstruction,
      temperature: 0.6,
      task: 'analysis',
    });

    return NextResponse.json({ feedback });
  } catch (error: any) {
    console.error("POST /api/supervisor/review error:", error);
    return NextResponse.json({ error: error.message || "Gagal membuat ulasan bimbingan." }, { status: 500 });
  }
}
