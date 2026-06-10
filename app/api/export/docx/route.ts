import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  convertMillimetersToTwip,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from 'docx';

export const dynamic = 'force-dynamic';

const CHAPTER_LABELS: Record<string, string> = {
  BAB_I: 'BAB I PENDAHULUAN',
  BAB_II: 'BAB II TINJAUAN PUSTAKA',
  BAB_III: 'BAB III METODOLOGI PENELITIAN',
  BAB_IV: 'BAB IV HASIL DAN PEMBAHASAN',
  BAB_V: 'BAB V PENUTUP',
};

function cmToTwip(cmValue: string | number | undefined | null, fallbackCm: number): number {
  const cm = typeof cmValue === 'string' ? parseFloat(cmValue) : (typeof cmValue === 'number' ? cmValue : fallbackCm);
  return convertMillimetersToTwip((Number.isFinite(cm) ? cm : fallbackCm) * 10);
}

// Generates a beautiful Microsoft Word native table with borders and styling
function buildDocxTable(headers: string[], rows: string[][], font: string, sizePt: number): Table {
  const tableRows: TableRow[] = [];

  // 1. Create table header row with slate shading
  if (headers.length > 0) {
    tableRows.push(
      new TableRow({
        tableHeader: true,
        children: headers.map(h => {
          return new TableCell({
            shading: { fill: "F1F5F9" }, // Slate light background accent
            margins: { top: 120, bottom: 120, left: 160, right: 160 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: h,
                    bold: true,
                    font,
                    size: sizePt * 2
                  })
                ]
              })
            ]
          });
        })
      })
    );
  }

  // 2. Populate body cells with clean cell paddings
  for (const r of rows) {
    tableRows.push(
      new TableRow({
        children: r.map(cellVal => {
          return new TableCell({
            margins: { top: 100, bottom: 100, left: 160, right: 160 },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [
                  new TextRun({
                    text: cellVal,
                    font,
                    size: (sizePt - 0.5) * 2
                  })
                ]
              })
            ]
          });
        })
      })
    );
  }

  return new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE
    },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 8, color: "94A3B8" },
      bottom: { style: BorderStyle.SINGLE, size: 8, color: "94A3B8" },
      left: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      right: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" }
    },
    rows: tableRows
  });
}

// Parses Mermaid graph text into logical steps to format as a native process diagram
function parseMermaidToFlowList(mermaidCode: string): { stepNum: number; label: string }[] {
  const lines = mermaidCode.split('\n');
  const nodeLabels: Record<string, string> = {};
  const steps: { stepNum: number; label: string }[] = [];
  const connections: { from: string; to: string }[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('graph') || trimmed.startsWith('flowchart')) continue;

    // Node definitions like node[Label Name]
    const nodeMatch = trimmed.match(/^([A-Za-z0-9_]+)\s*[(\[{"]+([^)\]}"]+)[)\]}"]+/);
    if (nodeMatch) {
      nodeLabels[nodeMatch[1]] = nodeMatch[2].trim();
    }

    // Inline node + arrow e.g. A[Langkah 1] --> B[Langkah 2]
    const inlineMatch = trimmed.match(/([A-Za-z0-9_]+)\s*[(\[{"]+([^)\]}"]+)[)\]}"]+\s*(?:-->|->)\s*([A-Za-z0-9_]+)\s*[(\[{"]+([^)\]}"]+)[)\]}"]+/);
    if (inlineMatch) {
      nodeLabels[inlineMatch[1]] = inlineMatch[2].trim();
      nodeLabels[inlineMatch[3]] = inlineMatch[4].trim();
      connections.push({ from: inlineMatch[1], to: inlineMatch[3] });
      continue;
    }

    // Simple arrows A --> B
    const connMatch = trimmed.match(/^([A-Za-z0-9_]+)\s*--?>\s*([A-Za-z0-9_]+)$/);
    if (connMatch) {
      connections.push({ from: connMatch[1], to: connMatch[2] });
    }
  }

  // Find start nodes and sort by topological connection order
  const startNodes = new Set(connections.map(c => c.from));
  const endNodes = new Set(connections.map(c => c.to));
  const rootNodes = Array.from(startNodes).filter(node => !endNodes.has(node));

  const visited = new Set<string>();
  const orderedNodes: string[] = [];

  const traverse = (node: string) => {
    if (visited.has(node)) return;
    visited.add(node);
    orderedNodes.push(node);
    const nextList = connections.filter(c => c.from === node).map(c => c.to);
    for (const nextNode of nextList) {
      traverse(nextNode);
    }
  };

  for (const root of rootNodes) {
    traverse(root);
  }

  for (const conn of connections) {
    traverse(conn.from);
    traverse(conn.to);
  }

  for (const node of Object.keys(nodeLabels)) {
    if (!visited.has(node)) {
      orderedNodes.push(node);
    }
  }

  let stepCounter = 1;
  for (const node of orderedNodes) {
    const label = nodeLabels[node] || node;
    steps.push({ stepNum: stepCounter++, label });
  }

  // Safe regex-based words fallback if no structured topology matches
  if (steps.length === 0) {
    const matches = mermaidCode.match(/\[([^\]]+)\]/g);
    if (matches) {
      matches.forEach((m, idx) => {
        steps.push({ stepNum: idx + 1, label: m.replace(/[\[\]]/g, '') });
      });
    }
  }

  return steps;
}

// High-performance parser that supports paragraph indents, markdown tables, and Mermaid flowcharts
function markdownToDocElements(md: string, font: string, sizePt: number): (Paragraph | Table)[] {
  if (!md) return [];
  const lines = md.split('\n');
  const out: (Paragraph | Table)[] = [];
  
  let inTable = false;
  let tableLines: string[] = [];
  
  let inMermaid = false;
  let mermaidLines: string[] = [];

  let inCode = false;
  let codeLines: string[] = [];

  const flushTable = () => {
    if (tableLines.length === 0) return;
    const formattedRows = tableLines.map(line => {
      const parts = line.split('|').map(p => p.trim());
      if (line.trim().startsWith('|')) parts.shift();
      if (line.trim().endsWith('|')) parts.pop();
      return parts;
    });

    if (formattedRows.length > 0) {
      const headers = formattedRows[0];
      let dataStartIndex = 1;
      if (formattedRows[1] && formattedRows[1].every(cell => cell.match(/^[-: ]+$/))) {
        dataStartIndex = 2;
      }
      
      const dataRows = formattedRows.slice(dataStartIndex).filter(row => row.length > 0);
      try {
        const tableObj = buildDocxTable(headers, dataRows, font, sizePt);
        out.push(tableObj);
        out.push(new Paragraph({ spacing: { before: 120, after: 120 } }));
      } catch (err) {
        console.error("Gagal menyusun tabel docx:", err);
      }
    }
    tableLines = [];
    inTable = false;
  };

  const flushMermaid = () => {
    if (mermaidLines.length === 0) return;
    const code = mermaidLines.join('\n');
    const steps = parseMermaidToFlowList(code);
    
    if (steps.length > 0) {
      const tableRows: TableRow[] = [];
      
      // Flowchart Box Title element with corporate deep navy style
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: "1E3A8A" }, 
              margins: { top: 125, bottom: 125, left: 160, right: 160 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "BAGAN ALUR PROSES (DIAGRAM NATIVE SYSTEM)",
                      bold: true,
                      color: "FFFFFF",
                      font,
                      size: sizePt * 2
                    })
                  ]
                })
              ]
            })
          ]
        })
      );
      
      // Add each node block vertically with standard down arrows
      steps.forEach((step, index) => {
        tableRows.push(
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: "F8FAFC" },
                margins: { top: 140, bottom: 140, left: 160, right: 160 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: `Tahap ${step.stepNum}: `,
                        bold: true,
                        color: "475569",
                        size: (sizePt - 1.5) * 2,
                        font
                      }),
                      new TextRun({
                        text: step.label.toUpperCase(),
                        bold: true,
                        color: "0F172A",
                        size: sizePt * 2,
                        font
                      })
                    ]
                  })
                ]
              })
            ]
          })
        );
        
        if (index < steps.length - 1) {
          tableRows.push(
            new TableRow({
              children: [
                new TableCell({
                  margins: { top: 60, bottom: 60 },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({
                          text: "▼",
                          bold: true,
                          color: "2563EB",
                          size: (sizePt + 2) * 2,
                          font
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          );
        }
      });
      
      try {
        const flowTable = new Table({
          width: {
            size: 80, 
            type: WidthType.PERCENTAGE
          },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 12, color: "1E3A8A" },
            bottom: { style: BorderStyle.SINGLE, size: 12, color: "1E3A8A" },
            left: { style: BorderStyle.SINGLE, size: 12, color: "1E3A8A" },
            right: { style: BorderStyle.SINGLE, size: 12, color: "1E3A8A" },
            insideHorizontal: { style: BorderStyle.NONE },
            insideVertical: { style: BorderStyle.NONE }
          },
          rows: tableRows
        });
        
        out.push(new Paragraph({ spacing: { before: 240, after: 120 } }));
        out.push(flowTable);
        out.push(new Paragraph({ spacing: { before: 120, after: 240 } }));
      } catch (err) {
        console.error("Gagal menyusun diagram flowchart docx:", err);
      }
    }
    
    mermaidLines = [];
    inMermaid = false;
  };

  const flushCode = () => {
    if (codeLines.length === 0) return;
    const block = codeLines.join('\n');
    try {
      const codeTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
          left: { style: BorderStyle.SINGLE, size: 16, color: "475569" }, // solid thick process line
          right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" }
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: "F8FAFC" },
                margins: { top: 120, bottom: 120, left: 160, right: 160 },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: block,
                        font: 'Courier New',
                        size: (sizePt - 1) * 2
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      });
      out.push(codeTable);
      out.push(new Paragraph({ spacing: { before: 120, after: 120 } }));
    } catch (_) {}
    codeLines = [];
    inCode = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```mermaid')) {
      if (inTable) flushTable();
      if (inCode) flushCode();
      inMermaid = true;
      continue;
    }
    
    if (trimmed.startsWith('```')) {
      if (inMermaid) {
        flushMermaid();
        continue;
      }
      if (inCode) {
        flushCode();
        continue;
      }
      if (inTable) flushTable();
      inCode = true;
      continue;
    }

    if (inMermaid) {
      mermaidLines.push(line);
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const isTableLine = trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 1;
    if (isTableLine) {
      if (!inTable) {
        inTable = true;
        tableLines = [];
      }
      tableLines.push(line);
      continue;
    } else {
      if (inTable) {
        flushTable();
      }
    }

    if (!trimmed) continue;
    
    const headingMatch = trimmed.match(/^(#{1,5})\s+(.*)$/);
    if (headingMatch) {
      const hashes = headingMatch[1].length;
      const title = headingMatch[2];
      let level = HeadingLevel.HEADING_2;
      let fontSz = (sizePt + 2) * 2;
      
      if (hashes === 1) {
        level = HeadingLevel.HEADING_1;
        fontSz = (sizePt + 3) * 2;
      } else if (hashes >= 3) {
        level = HeadingLevel.HEADING_3;
        fontSz = (sizePt) * 2;
      }

      out.push(new Paragraph({
        heading: level,
        spacing: { before: 240, after: 120 },
        keepWithNext: true,
        children: [
          new TextRun({ 
            text: title, 
            bold: true, 
            font, 
            size: fontSz 
          })
        ],
      }));
    } else {
      const listMatch = trimmed.match(/^[-*+]\s+(.*)$/);
      const isList = !!listMatch;
      const cleanText = isList ? listMatch[1] : trimmed;

      out.push(new Paragraph({
        alignment: isList ? AlignmentType.LEFT : AlignmentType.JUSTIFIED,
        spacing: { line: 360, after: 120 },
        indent: isList 
          ? { left: convertMillimetersToTwip(6.3) } 
          : { firstLine: convertMillimetersToTwip(12.7) }, 
        children: [
          new TextRun({ 
            text: cleanText.replace(/[*_`#]/g, ''), 
            font, 
            size: sizePt * 2 
          })
        ],
      }));
    }
  }

  if (inTable) flushTable();
  if (inMermaid) flushMermaid();
  if (inCode) flushCode();

  return out;
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req);
    const body = await req.json();
    
    const { 
      title = "Penerapan Kecerdasan Buatan dalam Kehidupan Sehari-hari",
      studyProgram = "Teknik Informatika",
      chapters = {}, 
      citations = [], 
      formatting = {
        fontFamily: 'Times New Roman',
        fontSize: 12,
        marginTop: 3, 
        marginBottom: 3,
        marginLeft: 4,
        marginRight: 3
      }
    } = body;

    const font = formatting.fontFamily || 'Times New Roman';
    const sizePt = formatting.fontSize || 12;
    const margins = {
      top: cmToTwip(formatting.marginTop, 3),
      bottom: cmToTwip(formatting.marginBottom, 3),
      left: cmToTwip(formatting.marginLeft, 4),
      right: cmToTwip(formatting.marginRight, 3),
    };

    const children: (Paragraph | Table)[] = [];

    // Title page design
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 2400, after: 400 },
        children: [
          new TextRun({ 
            text: title.toUpperCase(), 
            bold: true, 
            font, 
            size: 14 * 2 
          })
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 1800 },
        children: [
          new TextRun({ 
            text: `Rancangan Skripsi Bidang ${studyProgram || "Program Studi"}`, 
            font, 
            size: sizePt * 2 
          })
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1200, after: 120 },
        children: [
          new TextRun({ 
            text: "Diajukan Sebagai Draft Final Bimbingan Akademik", 
            font, 
            size: (sizePt - 1) * 2,
            italic: true
          })
        ],
      })
    );

    // Order Bab I until V
    const orderKeys: ('BAB_I' | 'BAB_II' | 'BAB_III' | 'BAB_IV' | 'BAB_V')[] = ['BAB_I', 'BAB_II', 'BAB_III', 'BAB_IV', 'BAB_V'];
    let addedAnyChapter = false;

    for (const key of orderKeys) {
      const contentText = chapters[key] || '';
      if (contentText.trim().length > 0) {
        addedAnyChapter = true;
        
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            pageBreakBefore: true,
            spacing: { before: 480, after: 360 },
            keepWithNext: true,
            children: [
              new TextRun({ 
                text: CHAPTER_LABELS[key], 
                bold: true, 
                font, 
                size: 14 * 2 
              })
            ],
          })
        );

        const elements = markdownToDocElements(contentText, font, sizePt);
        children.push(...elements);
      }
    }

    if (!addedAnyChapter) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          pageBreakBefore: true,
          spacing: { before: 1200 },
          children: [
            new TextRun({ 
              text: "Belum ada bab yang dipilih untuk diekspor ke naskah Word.", 
              italic: true, 
              font, 
              size: sizePt * 2 
            })
          ],
        })
      );
    }

    // References Section
    if (Array.isArray(citations) && citations.length > 0) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          pageBreakBefore: true,
          spacing: { before: 480, after: 360 },
          keepWithNext: true,
          children: [
            new TextRun({ 
              text: 'DAFTAR PUSTAKA', 
              bold: true, 
              font, 
              size: 14 * 2 
            })
          ],
        })
      );

      for (const bibStr of citations) {
        if (!bibStr) continue;
        children.push(
          new Paragraph({
            spacing: { after: 120 },
            alignment: AlignmentType.JUSTIFIED,
            indent: { hanging: convertMillimetersToTwip(10) }, 
            children: [
              new TextRun({
                text: bibStr,
                font,
                size: sizePt * 2,
              }),
            ],
          })
        );
      }
    }

    // Build the finalized file
    const doc = new Document({
      styles: {
        default: {
          document: {
            run: { font, size: sizePt * 2 },
          },
        },
      },
      sections: [
        {
          properties: { page: { margin: margins } },
          children,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const safeTitle = title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 40);
    const filename = `SkripsiAI_${safeTitle}.docx`;

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });

  } catch (error: any) {
    console.error("POST /api/export/docx error:", error);
    return NextResponse.json({ error: error.message || "Gagal mengunduh berkas draf Word." }, { status: 550 });
  }
}
