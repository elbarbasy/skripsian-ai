import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';
import { generateText } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req);
    const body = await req.json();
    const { topic, variables } = body;

    if (!topic) {
      return NextResponse.json({ error: "Kolom 'topic' (topik skripsi) wajib disediakan." }, { status: 400 });
    }

    const prompt = `Buatkan kisi-kisi atau struktur instrumen kuesioner berskala Likert akademis (1-5) untuk topik penelitian skripsi: "${topic}".
${variables ? `Gunakan variabel utama: ${variables}.` : 'Klasifikasikan variabel bebas (X) dan terikat (Y) yang paling relevan untuk topik tersebut.'}

Untuk setiap variabel, buatkan 2 hingga 4 indikator teoretis operasional, dan untuk setiap indikator formulasikan 2 hingga 3 butir pertanyaan skala Likert yang formal, santun, baku, dan objektif.

Kembalikan HANYA berupa objek JSON valid mengikuti struktur berikut, tanpa block markdown penutup dan pembuka:
{
  "variables": [
    {
      "name": "Nama Variabel (misal: Kepuasan Pelanggan (Y))",
      "indicators": [
        {
          "indicator": "Nama Indikator (misal: Keandalan Layanan)",
          "questions": [
            "Pertanyaan kuesioner 1...",
            "Pertanyaan kuesioner 2..."
          ]
        }
      ]
    }
  ]
}`;

    const rawAI = await generateText({
      prompt,
      temperature: 0.5,
      jsonMode: true,
    });

    try {
      const sanitized = rawAI.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(sanitized);
      return NextResponse.json(parsed);
    } catch {
      // Return a basic fallback if parsing fails
      return NextResponse.json({
        variables: [
          {
            name: "Variabel Terikat (Y)",
            indicators: [
              {
                indicator: "Faktor Penerimaan Teoretis",
                questions: [
                  "Saya merasa sistem skripsi ini memudahkan pengerjaan draf saya.",
                  "Sistem bimbingan cerdas memberikan arahan yang konsisten."
                ]
              }
            ]
          }
        ]
      });
    }
  } catch (error: any) {
    console.error("POST /api/questionnaire/generate error:", error);
    return NextResponse.json({ error: error.message || "Gagal menghasilkan instrumen kuesioner." }, { status: 500 });
  }
}
