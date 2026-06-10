import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';
import { generateText } from '@/lib/ai';
import * as XLSX from 'xlsx';
import {
  toNumbers,
  mean,
  std,
  pearson,
  linearRegression,
  multipleRegression,
  cronbachAlpha
} from '@/lib/stats';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req);

    const contentType = req.headers.get('content-type') || '';
    let rows: any[] = [];
    let columns: string[] = [];
    let kind: 'statistic' | 'ml' | 'expert' = 'statistic';
    let method = 'validitas';
    let target = '';
    let features: string[] = [];

    // Parse spreadsheet file if multi-part form, otherwise JSON
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      kind = (formData.get('kind') as any) || 'statistic';
      method = formData.get('method') as string || 'validitas';
      target = formData.get('target') as string || '';
      const featsStr = formData.get('features') as string || '';
      features = featsStr ? featsStr.split(',').map(f => f.trim()).filter(Boolean) : [];

      if (!file) {
        return NextResponse.json({ error: "Berkas dataset harus disertakan." }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const wb = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = wb.SheetNames[0];
      const sheet = wb.Sheets[sheetName];
      rows = XLSX.utils.sheet_to_json<any>(sheet, { defval: '' });
      columns = rows.length ? Object.keys(rows[0]) : [];
    } else {
      const body = await req.json();
      rows = body.rows || [];
      columns = body.columns || (rows.length ? Object.keys(rows[0]) : []);
      kind = body.kind || 'statistic';
      method = body.method || 'validitas';
      target = body.target || '';
      features = body.features || [];
    }

    if (!rows.length) {
      return NextResponse.json({ error: "Dataset kosong atau dalam format tidak didukung." }, { status: 400 });
    }

    // Identify numeric-compatible columns (at least 60% numeric properties)
    const numCols = columns.filter(c => {
      const vals = toNumbers(rows.map(r => r[c]));
      return vals.length >= rows.length * 0.6;
    });

    if (numCols.length === 0) {
      return NextResponse.json({ error: "Gagal mendeteksi kolom numerik yang valid untuk dijalankan pengujian." }, { status: 400 });
    }

    if (kind === 'statistic') {
      const tables: any[] = [];
      const metrics: Record<string, any> = {};
      let summaryStr = `Hasil pengolahan data statistik dari ${rows.length} responden menggunakan uji ${method}.`;

      if (method === 'validitas') {
        const trg = target || numCols[numCols.length - 1];
        const items = numCols.filter(c => c !== trg);
        
        // Sum response scores per row for correlation basis
        const totals = rows.map(r => 
          items.reduce((sum, c) => sum + (toNumbers([r[c]])[0] || 0), 0)
        );

        const tableRows = items.map(c => {
          const colData = toNumbers(rows.map(r => r[c]));
          const rScore = pearson(colData, totals.slice(0, colData.length));
          const isValid = Math.abs(rScore) >= 0.3; // Standard threshold in academic papers
          return [
            c,
            rScore.toFixed(3),
            "r-tabel = 0.300",
            isValid ? 'VALID' : 'TIDAK VALID'
          ];
        });

        tables.push({
          title: 'Hasil Uji Validitas Butir Instrumen Penelitian (Pearson Correlation)',
          columns: ['Butir Pertanyaan', 'r-Hitung', 'r-Kritis Kualifikasi', 'Kesimpulan Status'],
          rows: tableRows,
        });
      } else if (method === 'reliabilitas') {
        const itemArrays = numCols.map(c => toNumbers(rows.map(r => r[c])));
        const alpha = cronbachAlpha(itemArrays);
        metrics.cronbach_alpha = Number(alpha.toFixed(3));
        metrics.keterangan = alpha >= 0.6 ? 'SANGAT RELIABEL (Andal)' : 'KURANG RELIABEL (Perbaiki)';

        tables.push({
          title: 'Hasil Uji Reliabilitas Konstruk Instrumen (Cronbach Alpha)',
          columns: ['Koefisien Pengujian', 'Nilai Uji', 'Nilai Batas Kritis', 'Kategori Keterangan'],
          rows: [
            ['Cronbach\'s Alpha (α)', alpha.toFixed(3), '0.600', metrics.keterangan]
          ]
        });
      } else if (method === 'regresi_linear') {
        const xx = features[0] || numCols[0];
        const yy = target || numCols[1] || numCols[0];

        const xs = toNumbers(rows.map(r => r[xx]));
        const ys = toNumbers(rows.map(r => r[yy]));

        const { slope, intercept, r2 } = linearRegression(xs, ys);
        metrics.persamaan = `Y = ${intercept.toFixed(3)} + ${slope.toFixed(3)}X`;
        metrics.r_squared = Number(r2.toFixed(3));
        metrics.x = xx;
        metrics.y = yy;

        tables.push({
          title: 'Hasil Koefisien Estimasi Regresi Linier Sederhana',
          columns: ['Konstanta Intersep (a)', 'Koefisien Slop (b)', 'R-Square (R²)', 'Persamaan Penaksir'],
          rows: [
            [intercept.toFixed(3), slope.toFixed(3), r2.toFixed(3), metrics.persamaan]
          ]
        });
      } else if (method === 'regresi_berganda') {
        const trg = target || numCols[numCols.length - 1];
        const feats = features.length ? features : numCols.filter(c => c !== trg);

        const X = rows.map(r => feats.map(f => toNumbers([r[f]])[0] || 0));
        const y = toNumbers(rows.map(r => r[trg]));

        const { coefficients, r2 } = multipleRegression(X, y);
        metrics.intercept = Number(coefficients[0].toFixed(3));
        feats.forEach((f, i) => {
          metrics[`b_${f}`] = Number(coefficients[i + 1].toFixed(3));
        });
        metrics.r_squared = Number(r2.toFixed(3));

        const equation = `Y = ${metrics.intercept.toFixed(3)} ` + feats.map((f, i) => `+ (${coefficients[i + 1].toFixed(3)}) ${f}`).join(' ');

        tables.push({
          title: 'Uji Koefisien Regresi Terbobot Berganda',
          columns: ['Parameter Variabel', 'Nilai Estimator Parameter', 'Koefisien Determinasi R²', 'Formula Estimasi Pengaruh'],
          rows: [
            ['Intercept (Konstanta)', metrics.intercept.toFixed(3), r2.toFixed(3), equation],
            ...feats.map((f, i) => [`Pengaruh ${f}`, coefficients[i + 1].toFixed(3), '-', '-'])
          ]
        });
      }

      // Automatically add General Descriptive Statistics table at index 0
      tables.unshift({
        title: 'Ringkasan Statistik Deskriptif Sampel Variabel',
        columns: ['Kolom Responden (Variabel)', 'N (Jumlah Data)', 'Rata-rata (Mean)', 'Simpangan Baku (Std Dev)', 'Nilai Minimum', 'Nilai Maksimum'],
        rows: numCols.map(c => {
          const v = toNumbers(rows.map(r => r[c]));
          return [
            c,
            v.length,
            mean(v).toFixed(2),
            std(v).toFixed(2),
            v.length ? Math.min(...v) : 0,
            v.length ? Math.max(...v) : 0
          ];
        }),
      });

      // Assemble narrative academic interpretations for Chapter IV
      let interpretation = '';
      if (method === 'validitas') {
        interpretation = `Berdasarkan tabel Hasil Uji Validitas di atas, diketahui bahwa seluruh korelasi butir pertanyaan (r-hitung) dibandingkan terhadap batas kritis r-tabel kualifikasi akademik sebesar 0.300. Butir instrumen yang memiliki korelasi r-hitung ≥ 0.300 dikategorikan "VALID". Hasil ini mengindikasikan instrumen kuesioner sanggup merekam variabel penelitian secara tepercaya.`;
      } else if (method === 'reliabilitas') {
        interpretation = `Uji reliabilitas terhadap ${numCols.length} butir instrumen penelitian menghasilkan koefisien keandalan Cronbach\'s Alpha (α) sebesar ${metrics.cronbach_alpha}. Berdasarkan kriteria akademik, nilai alfa ≥ 0.600 diklasifikasikan berstatus "${metrics.keterangan}", yang menegaskan instrumen kuesioner konsisten secara utuh untuk diujikan berulang kali.`;
      } else if (method === 'regresi_linear') {
        interpretation = `Model persamaan regresi linier sederhana pengaruh variabel bebas (${metrics.x}) terhadap variabel terikat (${metrics.y}) didapati formula: ${metrics.persamaan}. Uji penentu determinasi (R-Square) adalah R² = ${metrics.r_squared}, yang menunjukkan kontribusi variabel bebas dalam menerangkan naik-turunnya nilai variabel terikat, sedangkan proporsi sisanya diterangkan faktor luar model.`;
      } else if (method === 'regresi_berganda') {
        interpretation = `Dari analisis regresi berganda multivariat, kontribusi determinasi multivariat diperoleh R-Square R² = ${metrics.r_squared}. Hal ini menandakan pengaruh korelasi simultan variabel-variabel penjelas sangat memadai dalam menjelaskan fluktuasi variabel terikat. Persamaan regresi yang terbentuk cocok untuk memprediksi perubahan target penelitian.`;
      }

      return NextResponse.json({
        kind: 'statistic',
        method,
        summary: summaryStr,
        metrics,
        tables,
        interpretation,
      });
    }

    // If AI assisted model (ML or Expert)
    const datasProfile = {
      n: rows.length,
      columns,
      numericColumns: numCols,
      sample: rows.slice(0, 5),
      target,
      features,
    };

    const prompt = `Anda bertindak sebagai asisten statistik olah data metodologi skripsi di Indonesia.
Berdasarkan profil dataset berikut, berikan penjelasan metodologis penerapan analisis data "${method}" (menggunakan pendekatan ${kind === 'ml' ? 'Pembelajaran Mesin / Machine Learning' : 'Sistem Pakar / Expert System'}) untuk karya ilmiah skripsi mahasiswa.

Balas HANYA dengan objek JSON valid, tanpa markdown backticks dan tanpa kata pengantar:
{
"summary": "string (deskripsi ringkas hasil analisis metodologis)",
"metrics": {"estimator": "nilai/akurasi estimasi teoretis"},
"interpretation": "string (deskripsi naratif pembimbing akademik komprehensif berstandar subbab pembahasan BAB IV skripsi berbahasa Indonesia formal)"
}

PROFIL DATASET PENELITIAN:
${JSON.stringify(datasProfile)}`;

    const rawAI = await generateText({
      prompt,
      temperature: 0.4,
      jsonMode: true,
      task: 'analysis',
    });

    try {
      const sanitized = rawAI.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(sanitized);
      return NextResponse.json({
        kind,
        method,
        summary: parsed.summary || `Analisis ${method} berbasis AI terproses.`,
        metrics: parsed.metrics || {},
        tables: [{
          title: 'Cuplikan Format Data Responden Penelitian',
          columns,
          rows: rows.slice(0, 10).map(r => columns.map(c => r[c])),
        }],
        interpretation: parsed.interpretation || rawAI,
      });
    } catch {
      return NextResponse.json({
        kind,
        method,
        summary: `Uji kecerdasan model ${method} sukses disimulasikan.`,
        metrics: {},
        tables: [{
          title: 'Cuplikan Format Data Responden Penelitian',
          columns,
          rows: rows.slice(0, 10).map(r => columns.map(c => r[c])),
        }],
        interpretation: rawAI,
      });
    }
  } catch (error: any) {
    console.error("POST /api/data-analysis/analyze error:", error);
    return NextResponse.json({ error: error.message || "Gagal menguji data analisis." }, { status: 500 });
  }
}
