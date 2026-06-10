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
      mode = "teori", 
      count = 5,
      content = "" 
    } = body;

    const focus: Record<string, string> = {
      teori: 'Fokus menguji penguasaan, pendalaman, serta keterkaitan referensi landasan konseptual.',
      metode: 'Fokus mengukur argumen ketepatan instrumen, kegunaan sampel, dan validitas teknik analisa data.',
      implementasi: 'Fokus menguji implementasi prototipe/hasil, penafsiran angka tabel pembuktian, dan batasan kontribusi.',
    };

    const prompt = `Anda adalah Dosen Penguji Sidang Pertahanan Skripsi Mahasiswa yang kritis, tajam, profesional, dan menuntut ketat integritas sains. ${focus[mode] || focus.teori}.
Keluarkan ${count} butir pertanyaan sidang ujian skripsi yang realistis, menantang, dan taktis berdasarkan profil naskah mahasiswa berikut.

Keluarkan hasil HANYA dalam format JSON array valid, tanpa kata pengantar, dan tanpa block markdown penutup:
[
  {
    "mode": "${mode}",
    "question": "Rumus pertanyaan ujian sidang penguji...",
    "critique": "Kritik teoritis/metodologis singkat mengapa penguji menanyakan hal ini...",
    "idealAnswer": "Rujukan jawaban akademis ideal yang sebaiknya dipersiapkan mahasiswa agar lulus menjawab"
  }
]

JUDUL SKRIPSI MAHASISWA: ${title}
PROGRAM STUDI: ${studyProgram}
RINGKASAN/DRAFT TEKS SKRIPSI:
${content ? content.slice(0, 8000) : '(Belum ada draf tertulis, uji kemampuan konseptual rancangan judul skripsi saja)'}`;

    const rawAI = await generateText({
      prompt,
      temperature: 0.6,
      jsonMode: true,
      task: 'analysis',
    });

    try {
      const sanitized = rawAI.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(sanitized);
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json([
        {
          mode,
          question: "Mengapa Anda memilih judul penelitian ini, dan apa orisinalitas riset Anda?",
          critique: "Penguji ingin mengidentifikasi apakah riset ini sekadar meniru skripsi sebelumnya.",
          idealAnswer: "Jelaskan kesenjangan riset (research gap) di rancangan penelitian secara tegas, didukung oleh 3 kutipan jurnal terindeks."
        }
      ]);
    }
  } catch (error: any) {
    console.error("POST /api/examiner/examine error:", error);
    return NextResponse.json({ error: error.message || "Gagal mencetuskan simulasi ujian sidang." }, { status: 500 });
  }
}
