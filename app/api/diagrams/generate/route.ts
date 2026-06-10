import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';
import { generateText } from '@/lib/ai';

export const dynamic = 'force-dynamic';

const MERMAID_HINTS: Record<string, string> = {
  flowchart: 'gunakan sintaks "flowchart TD"',
  use_case: 'gambarkan use-case dengan flowchart/graph (aktor -> use case) TD atau LR',
  activity: 'gunakan "flowchart TD" atau "stateDiagram" untuk menggambarkan diagram aktivitas (mulai -> tindakan -> seleksi/cabang -> selesai)',
  sequence: 'gunakan "sequenceDiagram" secara murni',
  erd: 'gunakan "erDiagram"',
};

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req);
    const body = await req.json();
    const { type = 'flowchart', description } = body;

    if (!description) {
      return NextResponse.json({ error: "Kolom 'description' (deskripsi diagram) wajib diisi." }, { status: 400 });
    }

    const hint = MERMAID_HINTS[type] || 'gunakan format standar diagram Mermaid';

    const prompt = `Hasilkan kode diagram Mermaid valid untuk deskripsi sistem berikut: "${description}".
Jenis diagram: ${type} — ${hint}.

ATURAN PENTING:
- Jawab HANYA berupa kode diagram Mermaid yang valid.
- Jangan menyertakan kata pengantar apa pun (seperti "Berikut adalah kodenya...").
- JANGAN membungkus output di dalam blok markdown (seperti \`\`\`mermaid atau \`\`\`). Cukup keluarkan baris kodenya langsung.
- Pastikan tidak ada karakter aneh atau kutip ganda yang merusak parsing Mermaid.`;

    const raw = await generateText({
      prompt,
      temperature: 0.3,
    });

    // Strip out markdown delimiters if the model still generated them despite instruction
    const mermaid = raw
      .replace(/```mermaid/g, '')
      .replace(/```/g, '')
      .trim();

    return NextResponse.json({
      type,
      mermaid,
    });
  } catch (error: any) {
    console.error("POST /api/diagrams/generate error:", error);
    return NextResponse.json({ error: error.message || "Gagal menghasilkan diagram Mermaid." }, { status: 500 });
  }
}
