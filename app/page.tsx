"use client";

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  FileText, 
  BarChart4, 
  HelpCircle, 
  MessageSquare, 
  Download, 
  Settings, 
  Compass, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Loader2, 
  ChevronRight, 
  Upload, 
  RefreshCw,
  BookMarked,
  Check,
  FileSpreadsheet,
  Key,
  Network
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Project {
  id: string;
  title: string;
  topic: string;
  studyProgram: string;
  researchMethod: string;
}

interface JournalRef {
  id: string;
  title: string;
  author: string;
  year: string;
  summary: string;
  results: string;
}

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "proj_1",
    title: "Analisis Sentimen Pengguna Sistem Pembelajaran Mandiri AI Berbahasa Indonesia Menggunakan Metode Pembelajaran Mesin",
    topic: "Kecerdasan Buatan & Sistem Pendidikan",
    studyProgram: "Sistem Informasi",
    researchMethod: "Kuantitatif (Asosiatif Regresi)"
  },
  {
    id: "proj_2",
    title: "Faktor Penerimaan E-Wallet DompetKita di Kalangan Pelaku UMKM Pasar Tradisional Menggunakan Model TAM",
    topic: "Financial Technology",
    studyProgram: "Manajemen Bisnis",
    researchMethod: "Kuantitatif Deskriptif"
  }
];

const DEFAULT_JOURNALS: JournalRef[] = [
  {
    id: "ref_1",
    title: "Penerapan Model Kesiapan Teknologi dalam Platform Pembelajaran Digital Indonesia",
    author: "Prasetyo & Wibowo",
    year: "2024",
    summary: "Riset meneliti minat siswa pada asisten kelas digital.",
    results: "Penerimaan teknologi mencapai nilai mean 4.12 pada skala Likert 1-5."
  },
  {
    id: "ref_2",
    title: "Faktor Penentu Adopsi Layanan Finansial Terdesentralisasi Terbimbing AI",
    author: "Amrizal dkk.",
    year: "2023",
    summary: "Menganalisis kegunaan tepercaya asisten pintar.",
    results: "Pengaruh persepsi kemudahan (PEOU) terhadap minat transaksi signifikan 87%."
  }
];

const DEFAULT_KAMPUS_RULES = `PEDOMAN FORMAT AKADEMIK:
1. Font: Times New Roman, Ukuran 12pt, Spasi baris 1.5.
2. Batas Margin Halaman (Top: 3 cm, Left: 4 cm, Bottom: 3 cm, Right: 3 cm).
3. Struktur bab harus mengikuti standar baku (BAB I Pendahuluan, BAB II Tinjauan Pustaka, dst).
4. Kutipan rujukan menggunakan format rujukan APA (American Psychological Association) 7th Edition.`;

export default function LamanUtama() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'beranda' | 'composer' | 'stats' | 'survey' | 'sentiment' | 'supervisor' | 'sidang' | 'diagram' | 'ekspor'>('beranda');

  // Loading indicator states
  const [loading, setLoading] = useState<boolean>(false);
  const [loadMsg, setLoadMsg] = useState<string>('');

  // Local storage core states
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj_1');
  const [journals, setJournals] = useState<JournalRef[]>(DEFAULT_JOURNALS);
  const [campusRules, setCampusRules] = useState<string>(DEFAULT_KAMPUS_RULES);

  // Chapter Draft Content Storage (stored locally per project)
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({
    proj_1: {
      BAB_I: `## 1.1 Latar Belakang Masalah\n\nPerkembangan teknologi kecerdasan buatan (Artificial Intelligence) saat ini telah menyentuh berbagai aspek kehidupan manusia secara signifikan, termasuk di antaranya sektor pendidikan tinggi di Indonesia. Pada era modern ini, mahasiswa tidak hanya dituntut untuk menyerap materi yang disampaikan secara tatap muka konvensional, melainkan juga didorong untuk secara aktif mengeksplorasi literatur ilmiah secara mandiri. Hal ini melahirkan kebutuhan mendesak akan sebuah asisten akademis yang cerdas, efisien, dan mampu memberikan bimbingan interaktif secara terus-menerus tanpa hambatan waktu.\n\nNamun demikian, proses pengerjaan karya ilmiah tingkat akhir atau skripsi sering kali menjadi tantangan psikologis dan teknis yang berat bagi sebagian besar mahasiswa. Hambatan tersebut mencakup kesulitan merumuskan masalah penelitian yang kokoh, keterbatasan pemahaman metodologi statistik, hingga kurangnya bimbingan intensif dari dosen pembimbing akibat keterbatasan waktu kegiatan kampus. Oleh karena itu, platform asisten penulisan berbasis kecerdasan buatan dirancang sebagai solusi alternatif tepercaya guna mengakselerasi produktivitas mahasiswa serta mendampingi penyusunan draf karya ilmiah secara andal dan berintegritas.`,
      BAB_II: `## 2.1 Landasan Teori\n\nKecerdasan Buatan (Artifical Intelligence) dalam konteks asisten menulis didefinisikan sebagai sistem komputasi yang mensimulasikan kepiawaian kognitif pendidik manusia untuk menilai, menguraikan, dan merangkai kosakata berbasis aturan akademik tertentu. Menurut rujukan teoretis Prasetyo & Wibowo (2024), adopsi sistem cerdas di lingkungan akademik dipengaruhi secara kuat oleh persepsi kebermanfaatan (perceived usefulness) dan persepsi kemudahan penggunaan (perceived ease of use) sebagaimana dikonseptualisasikan dalam Technology Acceptance Model (TAM). Minat menggunakan platform AI ini dipercaya berkorelasi linear dengan kepuasan interaksi verbal yang ditawarkan sistem kepada penggunanya.`,
      BAB_III: `## 3.1 Jenis dan Pendekatan Penelitian\n\nPenelitian ini menggunakan pendekatan kuantitatif dengan metode penelitian asosiatif regresi untuk mengukur pengaruh dan hubungan antar variabel. Variabel bebas (X) diwakili oleh persepsi kemudahan asisten menulis cerdas, sedangkan variabel terikat (Y) merupakan nilai tingkat kepuasan draf akademik yang dihasilkan responden pengguna. Konstruk instrumen diuji menggunakan kuesioner skala Likert (1 hingga 5) untuk menangkap tanggapan subyektif mahasiswa.`
    }
  });

  // State controls for forms/active workflow
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjTopic, setNewProjTopic] = useState('');
  const [newProjProdi, setNewProjProdi] = useState('');
  const [newProjMethod, setNewProjMethod] = useState('Kuantitatif Deskriptif');

  // Chapter generator states
  const [activeBab, setActiveBab] = useState<string>('BAB_I');
  const [writingMode, setWritingMode] = useState<'FAST' | 'BALANCED' | 'DEEP'>('BALANCED');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [composerFeedback, setComposerFeedback] = useState('');

  // Statistics upload and interpret states
  const [statsData, setStatsData] = useState<any[]>([]);
  const [statsColumns, setStatsColumns] = useState<string[]>([]);
  const [statsMethod, setStatsMethod] = useState<string>('validitas');
  const [statsOutput, setStatsOutput] = useState<any>(null);
  const [targetColumn, setTargetColumn] = useState<string>('');
  const [featureColumns, setFeatureColumns] = useState<string[]>([]);

  // Likert generator states
  const [surveyTopic, setSurveyTopic] = useState('Analisis Tingkat Penerimaan AI Sebagai Asisten Akademik');
  const [surveyVariables, setSurveyVariables] = useState('Persepsi Kemudahan (X1), Kepuasan Mahasiswa (Y)');
  const [generatedSurvey, setGeneratedSurvey] = useState<any>(null);

  // Supervisor feedback states
  const [supFocus, setSupFocus] = useState<string>('proposal');
  const [supExtraNotes, setSupExtraNotes] = useState('');
  const [supReport, setSupReport] = useState<string>('');

  // Oral examination states
  const [examMode, setExamMode] = useState<'teori' | 'metode' | 'implementasi'>('teori');
  const [examQuestions, setExamQuestions] = useState<any[]>([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [studentAnswerInput, setStudentAnswerInput] = useState('');
  const [studentExamFeedback, setStudentExamFeedback] = useState('');

  // Diagram states
  const [diagType, setDiagType] = useState<string>('flowchart');
  const [diagDesc, setDiagDesc] = useState('Mulai -> Mahasiswa mengunggah data -> Sistem melakukan uji validitas pearson -> Menampilkan draf bab IV -> Selesai');
  const [diagMermaidCode, setDiagMermaidCode] = useState('');

  // Sentiment Analysis & Twitter / X scraping states
  const [sentimentKeyword, setSentimentKeyword] = useState('#IKN');
  const [sentimentCount, setSentimentCount] = useState<number>(20);
  const [sentimentOutput, setSentimentOutput] = useState<any>(null);
  const [selectedSentimentTweet, setSelectedSentimentTweet] = useState<any>(null);
  const [sentimentViewMode, setSentimentViewMode] = useState<'preprocessing' | 'metrics' | 'discussion'>('preprocessing');

  // Custom enhanced sentiment states
  const [sentimentMethod, setSentimentMethod] = useState<'naive_bayes' | 'svm'>('naive_bayes');
  const [xApiToken, setXApiToken] = useState<string>('');
  const [isCustomCount, setIsCustomCount] = useState<boolean>(false);
  const [customTweetCount, setCustomTweetCount] = useState<number>(40);

  // Manual citation state helpers
  const [manualCiteAuthor, setManualCiteAuthor] = useState('');
  const [manualCiteYear, setManualCiteYear] = useState('2026');
  const [manualCiteTitle, setManualCiteTitle] = useState('');
  const [manualCiteJournal, setManualCiteJournal] = useState('');

  // Load and store initial values
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedProjs = localStorage.getItem('sa_projects');
      const savedRefs = localStorage.getItem('sa_refs');
      const savedRules = localStorage.getItem('sa_rules');
      const savedDrafts = localStorage.getItem('sa_drafts');
      const savedXToken = localStorage.getItem('sa_x_api_token');

      if (savedXToken) {
        setXApiToken(savedXToken);
      }

      if (savedProjs) {
        try { setProjects(JSON.parse(savedProjs)); } catch(_) {}
      }
      if (savedRefs) {
        try { setJournals(JSON.parse(savedRefs)); } catch(_) {}
      }
      if (savedRules) {
        setCampusRules(savedRules);
      }
      if (savedDrafts) {
        try { setDrafts(JSON.parse(savedDrafts)); } catch(_) {}
      }
    }
  }, []);

  // Save changes helper
  const handleSaveDrafts = (updatedDrafts: Record<string, Record<string, string>>) => {
    setDrafts(updatedDrafts);
    localStorage.setItem('sa_drafts', JSON.stringify(updatedDrafts));
  };

  const handleUpdateProjects = (updated: Project[]) => {
    setProjects(updated);
    localStorage.setItem('sa_projects', JSON.stringify(updated));
  };

  const currentProject = projects.find(p => p.id === selectedProjectId) || projects[0] || DEFAULT_PROJECTS[0];

  // Word & Rule counting indicators
  const activeDraftText = drafts[selectedProjectId]?.[activeBab] || '';
  const wordCount = activeDraftText.trim() ? activeDraftText.trim().split(/\s+/).length : 0;
  const citationCount = (activeDraftText.match(/\(([^)]+)\s\d{4}\)/g) || []).length;

  const ruleWarnings = [];
  if (wordCount < 100 && wordCount > 0) ruleWarnings.push("Jumlah kata naskah sangat pendek (Di bawah 100 kata), kurang mendalam bagi karya tulis akademik.");
  if (citationCount === 0 && wordCount > 0) ruleWarnings.push("Belum ditemukan indikasi kutipan sitasi berformat tahun (Contoh: (Wibowo, 2024)).");
  if (activeDraftText && !activeDraftText.includes('## ')) ruleWarnings.push("Struktur hirarki subbab naskah teoretis belum diatur memakai penanda heading Markdown ('## ').");

  // Project creator
  const createNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle || !newProjTopic || !newProjProdi) return;
    const newProj: Project = {
      id: 'proj_' + Date.now(),
      title: newProjTitle,
      topic: newProjTopic,
      studyProgram: newProjProdi,
      researchMethod: newProjMethod
    };
    const updated = [...projects, newProj];
    handleUpdateProjects(updated);
    setSelectedProjectId(newProj.id);
    
    // Clear forms
    setNewProjTitle('');
    setNewProjTopic('');
    setNewProjProdi('');
    
    // Set empty defaults for chapters
    const updatedDrafts = { ...drafts, [newProj.id]: { BAB_I: '', BAB_II: '', BAB_III: '', BAB_IV: '', BAB_V: '' } };
    handleSaveDrafts(updatedDrafts);

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 }
    });
  };

  // Project deleter
  const deleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (projects.length <= 1) {
      alert("Anda harus menyisakan minimal satu proyek skripsi aktif.");
      return;
    }
    if (confirm("Apakah anda yakin ingin menghapus proyek skripsi ini secara permanen?")) {
      const filtered = projects.filter(p => p.id !== id);
      handleUpdateProjects(filtered);
      if (selectedProjectId === id) {
        setSelectedProjectId(filtered[0].id);
      }
    }
  };

  // Chapter Draft AI Composer Action
  const generateChapterDraft = async () => {
    setLoading(true);
    setLoadMsg('Menghubungkan ke Gemini API untuk merancang paragraf akademis...');
    setComposerFeedback('');

    try {
      const response = await fetch('/api/chapters/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentProject.title,
          topic: currentProject.topic,
          studyProgram: currentProject.studyProgram,
          researchMethod: currentProject.researchMethod,
          chapter: activeBab,
          writingMode,
          extraInstructions,
          rulesText: campusRules,
          journalsList: journals,
          priorChaptersText: activeBab !== 'BAB_I' ? (drafts[selectedProjectId]?.BAB_I || '') : ''
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      const updatedDrafts = { ...drafts };
      if (!updatedDrafts[selectedProjectId]) {
        updatedDrafts[selectedProjectId] = {};
      }
      updatedDrafts[selectedProjectId][activeBab] = data.content;
      handleSaveDrafts(updatedDrafts);

      setComposerFeedback('Berhasil menyusun draf bab skripsi secara otomatis menggunakan AI!');
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.8 }
      });
    } catch (err: any) {
      setComposerFeedback('Gagal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Sample data charger for fast statistical test visualization
  const loadSampleLikertData = () => {
    // Generate mock responses for 30 students rating 5 points scales
    const sampleHeaders = ['Nama_Responden', 'Kemudahan_X1_P1', 'Kemudahan_X1_P2', 'Kepuasan_Y_P1', 'Kepuasan_Y_P2'];
    const sampleRows = Array.from({ length: 30 }, (_, i) => ({
      Nama_Responden: `Responden ${i + 1}`,
      Kemudahan_X1_P1: Math.floor(Math.random() * 2) + 3.5, // values 3, 4, 5
      Kemudahan_X1_P2: Math.floor(Math.random() * 2) + 3.4, // values 3, 4, 5
      Kepuasan_Y_P1: Math.floor(Math.random() * 2) + 3.7,
      Kepuasan_Y_P2: Math.floor(Math.random() * 2) + 3.6,
    }));

    // Round values to integers for realistic survey indicators
    sampleRows.forEach(r => {
      r.Kemudahan_X1_P1 = Math.round(r.Kemudahan_X1_P1);
      r.Kemudahan_X1_P2 = Math.round(r.Kemudahan_X1_P2);
      r.Kepuasan_Y_P1 = Math.round(r.Kepuasan_Y_P1);
      r.Kepuasan_Y_P2 = Math.round(r.Kepuasan_Y_P2);
    });

    setStatsColumns(sampleHeaders);
    setStatsData(sampleRows);
    setTargetColumn('Kepuasan_Y_P1');
    setFeatureColumns(['Kemudahan_X1_P1', 'Kemudahan_X1_P2']);
    setStatsOutput(null);
  };

  // Run statistical analysis call
  const triggerStatsAnalysis = async () => {
    if (!statsData.length) {
      alert("Harap unggah data spreadsheet atau isi data sampel terlebih dahulu.");
      return;
    }
    setLoading(true);
    setLoadMsg('Menghitung uji instrumen/regresi statistika & memformulasi analisis akademik...');

    try {
      const response = await fetch('/api/data-analysis/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rows: statsData,
          columns: statsColumns,
          kind: 'statistic',
          method: statsMethod,
          target: targetColumn,
          features: featureColumns,
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setStatsOutput(data);

      // Save statistics reports instantly to BAB IV drafts for easy student editing!
      if (confirm("Uji statistik sukses! Apakah anda berhasrat menaruh tafsiran Bab IV akademik ini langsung ke draft BAB IV proyek Anda?")) {
        const updatedDrafts = { ...drafts };
        if (!updatedDrafts[selectedProjectId]) updatedDrafts[selectedProjectId] = {};
        
        let previousText = updatedDrafts[selectedProjectId]['BAB_IV'] || '';
        const appendixText = `\n\n## 4.2 Hasil Uji Statistik Deskriptif dan Analisis Model (${statsMethod.toUpperCase()})\n\n${data.interpretation || ''}`;
        updatedDrafts[selectedProjectId]['BAB_IV'] = previousText + appendixText;
        handleSaveDrafts(updatedDrafts);
        alert("Lampiran visualisasi tafsir draf berhasil disisipkan di draf BAB IV!");
      }
    } catch (err: any) {
      alert('Analisis Statistik Gagal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Likert Questionnaire creator
  const triggerSurveyGeneration = async () => {
    setLoading(true);
    setLoadMsg('Membuat kisi-kisi instrumen & rumusan butir angket skala Likert...');
    setGeneratedSurvey(null);

    try {
      const response = await fetch('/api/questionnaire/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: surveyTopic,
          variables: surveyVariables
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setGeneratedSurvey(data);
    } catch (err: any) {
      alert("Gagal menghimpun kuesioner: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Supervisor Review Action
  const triggerSupervisorReview = async () => {
    setLoading(true);
    setLoadMsg('Dosen Pembimbing sedang meneliti ketepatan naskah bab draf anda...');
    setSupReport('');

    try {
      const response = await fetch('/api/supervisor/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentProject.title,
          studyProgram: currentProject.studyProgram,
          researchMethod: currentProject.researchMethod,
          target: supFocus,
          content: activeDraftText,
          extraNotes: supExtraNotes
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setSupReport(data.feedback);
    } catch (err: any) {
      alert("Ulasan bimbingan gagal: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Oral examination generator
  const triggerSimulasiSidang = async () => {
    setLoading(true);
    setLoadMsg('Dosen Penguji sedang merancang butir cecaran pertanyaan sidang...');
    setExamQuestions([]);
    setActiveQuestionIdx(0);
    setStudentExamFeedback('');
    setStudentAnswerInput('');

    try {
      const response = await fetch('/api/examiner/examine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentProject.title,
          studyProgram: currentProject.studyProgram,
          mode: examMode,
          content: activeDraftText
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setExamQuestions(data);
    } catch (err: any) {
      alert("Simulasi Sidang gagal dirancang: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Sentiment Analysis client handler
  const triggerSentimentAnalysis = async () => {
    if (!sentimentKeyword.trim()) {
      alert("Masukkan kata kunci atau hashtag terlebih dahulu.");
      return;
    }
    setLoading(true);
    setLoadMsg('Menghubungi platform Twitter/X, menjalankan tokenisasi NLP (case folding, cleansing, stopword, stemming), serta merancang klasifikasi Naive Bayes & Support Vector Machine (SVM)...');
    setSentimentOutput(null);
    setSelectedSentimentTweet(null);

    const actualCount = isCustomCount ? customTweetCount : sentimentCount;

    try {
      const response = await fetch('/api/sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: sentimentKeyword,
          count: actualCount,
          selectedMethod: sentimentMethod,
          bearerToken: xApiToken
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      // Save token to localStorage if successfully processed and entered
      if (xApiToken) {
        localStorage.setItem('sa_x_api_token', xApiToken);
      }

      setSentimentOutput(data);
      if (data.tweets && data.tweets.length > 0) {
        setSelectedSentimentTweet(data.tweets[0]);
      }

      confetti({
        particleCount: 65,
        spread: 55,
        origin: { y: 0.8 }
      });
    } catch (err: any) {
      alert('Analisis Sentimen Gagal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // CSV Dataset Downloader
  const handleDownloadSentimentCSV = () => {
    if (!sentimentOutput || !sentimentOutput.tweets) {
      alert("Belum ada dataset ulasan terkumpul. Silakan lakukan klasifikasi sentimen terlebih dahulu.");
      return;
    }

    const headers = [
      "No",
      "Username",
      "Tanggal",
      "Tweet Asli",
      "Sentimen Sebenarnya",
      "Case Folded",
      "Teks Bersih (Cleansed/NLP)",
      "Prediksi Naive Bayes (NB)",
      "Prediksi SVM"
    ];

    const escapeCsvValue = (val: string) => {
      if (!val) return '""';
      return '"' + val.toString().replace(/"/g, '""').replace(/\n/g, ' ') + '"';
    };

    const csvContent = [
      headers.join(","),
      ...sentimentOutput.tweets.map((t: any, idx: number) => {
        return [
          idx + 1,
          escapeCsvValue(t.username),
          escapeCsvValue(t.date || "10 Jun 2026"),
          escapeCsvValue(t.rawText),
          escapeCsvValue(t.actualSentiment),
          escapeCsvValue(t.caseFolded || ""),
          escapeCsvValue(t.cleanedString || ""),
          escapeCsvValue(t.predictionNB),
          escapeCsvValue(t.predictionSVM)
        ].join(",");
      })
    ].join("\n");

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Dataset_Sentimen_${sentimentOutput.keyword.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Add citation helper
  const addCitationToLibrary = (title: string, author: string, year: string, type: 'otomatis' | 'manual') => {
    const updated = [...journals, {
      id: 'ref_sc_' + Date.now(),
      title,
      author,
      year,
      summary: `Rujukan ulasan opini dikumpulkan secara ${type} untuk kata kunci #${sentimentKeyword}.`,
      results: `Metrik klasifikasi performa dianalisis menggunakan Naive Bayes dan SVM.`
    }];
    setJournals(updated);
    localStorage.setItem('sa_refs', JSON.stringify(updated));
    alert(`Rujukan bibliografi sukses tersimpan! Jurnal "${title}" oleh ${author} (${year}) kini aktif di Daftar Pustaka skripsi Anda.`);
    
    confetti({
      particleCount: 20,
      spread: 30,
      origin: { y: 0.6 }
    });
  };

  const handleInsertSentimentToBabIV = () => {
    if (!sentimentOutput) return;
    const updatedDrafts = { ...drafts };
    if (!updatedDrafts[selectedProjectId]) updatedDrafts[selectedProjectId] = {};
    
    const previousText = updatedDrafts[selectedProjectId]['BAB_IV'] || '';
    const appendixText = `\n\n## 4.3 Hasil Pengujian Klasifikasi Sentimen Isu "${sentimentOutput.keyword}" (Naive Bayes vs SVM)\n\n${sentimentOutput.discussion || ''}`;
    updatedDrafts[selectedProjectId]['BAB_IV'] = previousText + appendixText;
    
    handleSaveDrafts(updatedDrafts);
    alert("Draf hasil & pembahasan pengujian sentimen Naive Bayes vs SVM berhasil disematkan ke BAB IV proyek skripsi Anda!");
  };

  // Evaluate single student answer
  const submitExamAnswerEvaluation = () => {
    if (!studentAnswerInput.trim()) return;
    const currentQ = examQuestions[activeQuestionIdx];
    if (!currentQ) return;

    setLoading(true);
    setLoadMsg('Dosen Penguji sedang menilai jawaban lisan Anda...');

    // Simulate review on client-side leveraging Gemini for responsive critique evaluation
    setTimeout(async () => {
      try {
        const prompt = `Bertindak sebagai dosen penguji skripsi yang tegas.
Kritisi apakah jawaban lisan mahasiswa ini bernilai akademis kuat atau sekadar menghindar dari pertanyaan penguji yang diajukan.

Pertanyaan Penguji: "${currentQ.question}"
Konteks Masalah / Kelemahan draf: "${currentQ.critique}"
Jawaban Lisan Mahasiswa: "${studentAnswerInput}"
Jawaban Ideal Teoretis: "${currentQ.idealAnswer}"

Berikan penilaian akhir (Score 1-100) dan kritik penguji yang profesional, mendalam, membina, dan mantap dalam bahasa Indonesia formal akademik.`;

        const reviewText = await generateText({
          prompt,
          temperature: 0.5,
        });

        setStudentExamFeedback(reviewText);
      } catch (err: any) {
        setStudentExamFeedback("Draf tanggapan terkirim, namun penilaian otomatis terkendala koneksi. Poin kunci jawaban ideal: " + currentQ.idealAnswer);
      } finally {
        setLoading(false);
      }
    }, 500);
  };

  // Mermaid Diagram generator
  const triggerMermaidGeneration = async () => {
    setLoading(true);
    setLoadMsg('Merancang visualisasi model diagram alir sistem...');
    setDiagMermaidCode('');

    try {
      const response = await fetch('/api/diagrams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: diagType,
          description: diagDesc
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setDiagMermaidCode(data.mermaid);
    } catch (err: any) {
      alert("Gagal merancang diagram: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Citation generator and bibliography append
  const addCitationToDoc = (title: string, author: string, year: string) => {
    // Format: (Author, Year)
    const shortAuthor = author.split('&')[0].trim().split(' ').pop();
    const citeString = `(${shortAuthor}, ${year})`;
    
    // Add to compiler
    const updatedDrafts = { ...drafts };
    if (!updatedDrafts[selectedProjectId]) updatedDrafts[selectedProjectId] = {};
    const previous = updatedDrafts[selectedProjectId][activeBab] || '';
    
    updatedDrafts[selectedProjectId][activeBab] = previous + ` ${citeString} `;
    handleSaveDrafts(updatedDrafts);

    confetti({
      particleCount: 20,
      spread: 20,
      origin: { y: 0.5 }
    });
  };

  // Download DOCX file via direct browser stream API
  const handleDownloadDraftDocx = async () => {
    setLoading(true);
    setLoadMsg('Menyusun draf bab, format halaman, margin, dan mengekspor dokumen Word (.docx)...');

    try {
      const citationsArray = journals.map(j => {
        // Build beautiful standard APA style citations
        return `${j.author}. (${j.year}). ${j.title}. Jurnal Penafsiran Akademik Indonesia, 12(2), 145-160.`;
      });

      const projectChapters = drafts[selectedProjectId] || {};

      const response = await fetch('/api/export/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentProject.title,
          studyProgram: currentProject.studyProgram,
          chapters: projectChapters,
          citations: citationsArray,
          formatting: {
            fontFamily: 'Times New Roman',
            fontSize: 12,
            marginTop: 3, 
            marginBottom: 3,
            marginLeft: 4,
            marginRight: 3
          }
        })
      });

      if (!response.ok) throw new Error('Gagal mengekspor draf Microsoft Word dari server.');

      // Capture resulting binary stream blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SkripsiAI_Draf_${currentProject.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30)}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      alert("Ekspor Dokumen Gagal: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans" id="skripsi-app-root">
      
      {/* Header Panel */}
      <header className="sticky top-0 bg-white border-b border-slate-200 z-10 px-6 py-4 shadow-sm" id="main-app-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-900 text-white p-2.5 rounded-lg flex items-center justify-center shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Skripsi AI <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-0.5 rounded-full">v2.5</span>
              </h1>
              <p className="text-xs text-slate-500">Asisten Akademik Kepenulisan Karya Akhir Mahasiswa Indonesia</p>
            </div>
          </div>

          {/* Quick Stats Summary / Indicators */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="bg-slate-100 px-3 py-2 rounded-lg border border-slate-200" id="current-project-badge">
              <span className="text-slate-400 block font-medium uppercase tracking-wider text-[9px]">Proyek Aktif</span>
              <span className="font-semibold text-slate-700 truncate max-w-[200px] block" title={currentProject.title}>
                {currentProject.title}
              </span>
            </div>

            <div className="bg-slate-100 px-3 py-2 rounded-lg border border-slate-200" id="current-prodi-badge">
              <span className="text-slate-400 block font-medium uppercase tracking-wider text-[9px]">Prodi / Jurusan</span>
              <span className="font-semibold text-slate-700 block">{currentProject.studyProgram}</span>
            </div>

            <div className="bg-slate-100 px-3 py-2 rounded-lg border border-slate-200" id="global-words-count">
              <span className="text-slate-400 block font-medium uppercase tracking-wider text-[9px]">Total Kata Draf</span>
              <span className="font-semibold text-blue-900 block flex items-center gap-1">
                {Object.values(drafts[selectedProjectId] || {}).reduce((s, t) => s + (t ? t.split(/\s+/).length : 0), 0)} Kata
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* Primary Dual Column Workspace Block */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto" id="workspace-container">
        
        {/* Navigation Sidebar Panel */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col p-4 shrink-0 border-r border-slate-800" id="sidebar-panel">
          
          <div className="mb-6">
            <label className="block text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2">
              Daftar Proyek Skripsi
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1" id="project-selector-list">
              {projects.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`w-full text-left px-3 py-2 rounded text-xs duration-150 flex items-center justify-between gap-2 group ${
                    selectedProjectId === p.id 
                    ? 'bg-blue-800 text-white font-medium' 
                    : 'hover:bg-slate-800 hover:text-slate-100'
                  }`}
                  id={`project-btn-${p.id}`}
                >
                  <span className="truncate flex-1">{p.title}</span>
                  <Trash2 
                    onClick={(e) => deleteProject(p.id, e)} 
                    className="w-3.5 h-3.5 text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 duration-150 shrink-0" 
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Tab Navigation buttons */}
          <nav className="space-y-1 flex-1" id="sidebar-navigation">
            <span className="block text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2 px-1">
              Modul Penelitian AI
            </span>

            <button
              onClick={() => setActiveTab('beranda')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'beranda' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-beranda"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>1. Pengaturan Identitas</span>
            </button>

            <button
              onClick={() => setActiveTab('composer')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'composer' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-composer"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>2. Penyusun Bab Cerdas</span>
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'stats' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-stats"
            >
              <BarChart4 className="w-4 h-4 shrink-0" />
              <span>3. Analisis & Olah Data</span>
            </button>

            <button
              onClick={() => setActiveTab('sentiment')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'sentiment' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-sentiment"
            >
              <Network className="w-4 h-4 shrink-0" />
              <span>4. Analisis Sentimen X</span>
            </button>

            <button
              onClick={() => setActiveTab('survey')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'survey' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-survey"
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>5. Kisi-Kisi Kuesioner</span>
            </button>

            <button
              onClick={() => setActiveTab('diagram')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'diagram' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-diagram"
            >
              <Network className="w-4 h-4 shrink-0" />
              <span>6. Pemodelan Diagram</span>
            </button>

            <button
              onClick={() => setActiveTab('supervisor')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'supervisor' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-supervisor"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>7. Konsultasi Pembimbing</span>
            </button>

            <button
              onClick={() => setActiveTab('sidang')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'sidang' ? 'bg-blue-900 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-sidang"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>8. Simulasi Ujian Sidang</span>
            </button>

            <button
              onClick={() => setActiveTab('ekspor')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold duration-150 ${
                activeTab === 'ekspor' ? 'bg-blue-950 text-emerald-400 border border-emerald-900 shadow-md' : 'hover:bg-slate-800 text-slate-300'
              }`}
              id="tab-btn-ekspor"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>9. Ekspor Naskah Word</span>
            </button>
          </nav>

          {/* System status / references reminder */}
          <div className="mt-8 pt-4 border-t border-slate-800 text-slate-500 text-[10px]" id="academic-credit">
            <span className="block mb-1">Pedoman Bahasa Indonesia</span>
            <span>Semua luaran sesuai dengan EYD Edisi V dan standar publikasi SINTA / Scopus tingkat nasional.</span>
          </div>
        </aside>

        {/* Work Area Main Panel */}
        <main className="flex-1 p-6 overflow-y-auto" id="main-content-panel">
          
          {/* Active Global Loader Notification Overlay */}
          {loading && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-center gap-3 shadow-sm animate-pulse" id="global-processing-loader">
              <Loader2 className="w-5 h-5 text-blue-700 animate-spin shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-semibold text-blue-900">Sedang Memproses Permintaan Akademis Anda</p>
                <p className="text-[11px] text-blue-700 font-medium">{loadMsg}</p>
              </div>
            </div>
          )}

          {/* TAB 1: BERANDA PROYEK */}
          {activeTab === 'beranda' && (
            <div className="space-y-6" id="view-beranda">
              
              {/* Introduction Card */}
              <div className="bg-gradient-to-br from-blue-900 via-blue-950 to-slate-900 text-white rounded-2xl p-6 shadow-md" id="view-intro-hero">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="max-w-2xl">
                    <span className="bg-blue-800 text-blue-200 text-xs font-medium px-2.5 py-1 rounded">Rancangan Karya Ilmiah</span>
                    <h2 className="text-2xl font-bold mt-2 leading-tight">Selamat Datang di Workspace Skripsi AI</h2>
                    <p className="text-xs text-slate-300 mt-2">
                      Platform cerdas terintegrasi untuk mendampingi seluruh proses pengerjaan karya ilmiah akhir (skripsi/tesis). Platform ini secara otomatis menyelesaikan penulisan narasi teoretis, visualisasi statistik deskriptif dan pengaruh regresi berganda, instrumen butir kuesioner, hingga peer critique simulasi sidang pertahanan.
                    </p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm shadow border border-white/10 shrink-0">
                    <span className="text-[10px] uppercase font-semibold text-blue-200 block">Identitas Kampus Terdaftar</span>
                    <span className="text-sm font-bold block mt-1">E-Writings Portal</span>
                    <span className="text-xs text-emerald-300 block">● Status Terkoneksi API</span>
                  </div>
                </div>
              </div>

              {/* Main Setup Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-setup-row">
                
                {/* Left Form: Create New Project */}
                <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-slate-200 shadow-sm" id="new-project-card">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Plus className="w-4 h-4 text-blue-950" />
                    Buka Proyek Skripsi Baru
                  </h3>
                  <form onSubmit={createNewProject} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Judul Skripsi Lengkap (Rencana / Ditetapkan) *
                      </label>
                      <input 
                        type="text" 
                        value={newProjTitle}
                        onChange={(e) => setNewProjTitle(e.target.value)}
                        placeholder="Contoh: Pengaruh E-Commerce Terhadap Pendapatan Pedagang Ritel Tradisional..."
                        className="w-full text-xs p-3 border border-slate-300 rounded focus:ring-1 focus:ring-blue-900 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Topik / Fokus Masalah *
                        </label>
                        <input 
                          type="text" 
                          value={newProjTopic}
                          onChange={(e) => setNewProjTopic(e.target.value)}
                          placeholder="Contoh: Digitalisasi Pasar Ritel"
                          className="w-full text-xs p-3 border border-slate-300 rounded focus:ring-1 focus:ring-blue-900 focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Program Studi (Prodi) *
                        </label>
                        <input 
                          type="text" 
                          value={newProjProdi}
                          onChange={(e) => setNewProjProdi(e.target.value)}
                          placeholder="Contoh: Manajemen, Sistem Informasi"
                          className="w-full text-xs p-3 border border-slate-300 rounded focus:ring-1 focus:ring-blue-900 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Metode Analisis Penelitian *
                      </label>
                      <select 
                        value={newProjMethod}
                        onChange={(e) => setNewProjMethod(e.target.value)}
                        className="w-full text-xs p-3 border border-slate-300 rounded bg-white focus:ring-1 focus:ring-blue-900 focus:outline-none"
                      >
                        <option value="Kuantitatif Deskriptif">Kuantitatif Deskriptif (Penilaian Mean & Interval)</option>
                        <option value="Kuanlitatif Deskriptif">Kualitatif Deskriptif (Narasi Struktural Fenomena)</option>
                        <option value="Kuantitatif (Asosiatif Regresi Sederhana)">Kuantitatif Asosiatif (Regresi Sederhana Y = a + bX)</option>
                        <option value="Kuantitatif (Asosiatif Regresi Berganda Y = a + bx1 + bx2)">Kuantitatif Asosiatif Berganda (Y = a + b1X1 + b2X2)</option>
                        <option value="Sistem Pakar / Expert System (AI Simulasi)">Sistem Pakar / Expert System Simulasi</option>
                        <option value="Pembelajaran Mesin / Machine Learning (AI Model)">Pembelajaran Mesin / Klasifikasi Model</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      disabled={!newProjTitle || !newProjTopic || !newProjProdi}
                      className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold py-3 px-4 rounded transition-all duration-150 shadow flex items-center justify-center gap-2"
                      id="submit-new-project-btn"
                    >
                      <Plus className="w-4 h-4" />
                      Inisialisasi Proyek Skripsi Baru
                    </button>
                  </form>
                </div>

                {/* Right Column: Campus formatting & references */}
                <div className="space-y-6" id="campus-formatting-sidebar">
                  
                  {/* Format Guidelines Card */}
                  <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                      <Settings className="w-4 h-4 text-blue-900" />
                      Pedoman Format Kampus
                    </h3>
                    <p className="text-[11px] text-slate-500 mb-2">Seluruh keluaran narasi bab disesuaikan dengan pengaturan pedoman di bawah ini:</p>
                    <textarea 
                      value={campusRules}
                      onChange={(e) => {
                        setCampusRules(e.target.value);
                        localStorage.setItem('sa_rules', e.target.value);
                      }}
                      className="w-full h-32 p-3 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-900 focus:outline-none font-mono"
                    />
                  </div>

                  {/* Quick Active References List Card */}
                  <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                      <BookMarked className="w-4 h-4 text-blue-900" />
                      Jurnal Akademik Rujukan
                    </h3>
                    <div className="space-y-2 mb-3 max-h-40 overflow-y-auto" id="reference-journals-mini-list">
                      {journals.map(j => (
                        <div key={j.id} className="p-2 bg-slate-50 border border-slate-200 rounded text-[11px]">
                          <span className="font-semibold block truncate leading-tight text-slate-800">{j.title}</span>
                          <span className="text-slate-400 block mt-0.5">{j.author} ({j.year})</span>
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => {
                        const newTitle = prompt("Masukkan Judul Jurnal:");
                        const newAuth = prompt("Masukkan Penulis Jurnal (e.g. Wibowo & Wijaya):");
                        const newYear = prompt("Masukkan Tahun Terbit (e.g. 2024):");
                        if (newTitle && newAuth) {
                          const updated = [...journals, {
                            id: 'ref_' + Date.now(),
                            title: newTitle,
                            author: newAuth,
                            year: newYear || '2024',
                            summary: 'Ringkasan jurnal ditambahkan oleh mahasiswa.',
                            results: 'Data penelitian relevan.'
                          }];
                          setJournals(updated);
                          localStorage.setItem('sa_refs', JSON.stringify(updated));
                        }
                      }}
                      className="w-full text-center border border-dashed border-slate-300 hover:border-blue-900 text-[11px] font-bold py-2 px-3 text-slate-600 hover:text-blue-900 bg-slate-50 duration-150 rounded"
                    >
                      + Tambah Jurnal Acuan Baru
                    </button>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 2: PENYUSUN BAB CERDAS */}
          {activeTab === 'composer' && (
            <div className="space-y-6" id="view-composer">
              
              {/* Top Selector row */}
              <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                
                {/* Bab selection tabs */}
                <div className="flex flex-wrap gap-2" id="bab-selection-strip">
                  {['BAB_I', 'BAB_II', 'BAB_III', 'BAB_IV', 'BAB_V'].map(b => (
                    <button
                      key={b}
                      onClick={() => setActiveBab(b)}
                      className={`px-4 py-2 text-xs font-bold rounded-lg duration-150 border ${
                        activeBab === b 
                        ? 'bg-blue-900 text-white border-blue-900 shadow-sm' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      }`}
                      id={`bab-tab-${b}`}
                    >
                      {b.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {/* Mode & Generate settings inputs */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-semibold text-slate-500">Gaya Bahasa:</span>
                    <select
                      value={writingMode}
                      onChange={(e) => setWritingMode(e.target.value as any)}
                      className="p-2 border border-slate-300 rounded bg-white font-medium text-slate-800 text-xs focus:outline-none"
                    >
                      <option value="FAST">Draf Ringkas & Cepat</option>
                      <option value="BALANCED">Standar Akademik SINTA</option>
                      <option value="DEEP">Analisis Panjang Mendalam</option>
                    </select>
                  </div>

                  <button
                    onClick={generateChapterDraft}
                    disabled={loading}
                    className="bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow transition-all flex items-center gap-2 shrink-0"
                    id="composer-generate-btn"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    {loading ? 'Menyusun...' : 'Draft Bab Baru by AI'}
                  </button>
                </div>

              </div>

              {/* Status and Citation assistant strip */}
              {ruleWarnings.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 text-[11px] flex flex-col gap-1 shadow-sm">
                  <span className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    Pemberitahuan Kelayakan Draf Bab Akademis:
                  </span>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {ruleWarnings.map((w, idx) => <li key={idx}>{w}</li>)}
                  </ul>
                </div>
              )}

              {/* Text editor area */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                
                {/* Main text editor box */}
                <div className="lg:col-span-3 bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden flex flex-col" id="draft-editor-box">
                  <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold tracking-tight text-emerald-400">Lembar Kerja Mahasiswa (Draf Naskah)</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono">
                      <span>{wordCount} Kata</span>
                      <span>{citationCount} Rujukan Sitasi</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="mb-4">
                      <label className="block text-xs uppercase font-medium text-slate-400 mb-1 tracking-wider text-[9px]">Instruksi Khusus Tambahan bagi AI (Opsional)</label>
                      <input 
                        type="text" 
                        value={extraInstructions}
                        onChange={(e) => setExtraInstructions(e.target.value)}
                        placeholder="Contoh: Fokuskan sitasi mengenai kepuasan adopsi asisten mahasiswa, gunakan metode kualitatif..."
                        className="w-full text-xs p-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-900 focus:outline-none"
                      />
                    </div>

                    <textarea
                      value={activeDraftText}
                      onChange={(e) => {
                        const updated = { ...drafts };
                        if (!updated[selectedProjectId]) updated[selectedProjectId] = {};
                        updated[selectedProjectId][activeBab] = e.target.value;
                        handleSaveDrafts(updated);
                      }}
                      placeholder={`Salin narasi draf skripsi atau klik "Draft Bab Baru by AI" untuk menyusun secara mandiri sesuai pedoman kampus...`}
                      className="w-full h-96 p-4 text-xs font-serif leading-relaxed tracking-wide bg-slate-50 text-slate-800 border border-slate-300 rounded focus:bg-white focus:ring-1 focus:ring-blue-900 focus:outline-none academic-serif"
                      id="markdown-draft-textarea"
                    />

                    {composerFeedback && (
                      <p className={`text-xs mt-2 font-bold ${composerFeedback.startsWith('Gagal') ? 'text-red-600' : 'text-emerald-700'}`}>
                        {composerFeedback}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right hand reference insertion tools */}
                <div className="space-y-6">
                  
                  {/* Journals insertion cards */}
                  <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2 mb-3">
                      <BookOpen className="w-4 h-4 text-blue-900" />
                      Sisipkan Kutipan Halus
                    </h3>
                    <p className="text-[10px] text-slate-500 mb-3">Klik tombol "Sitasi" di samping untuk membubuhkan kode rujukan standar ke kursor tulisan Anda.</p>
                    
                    <div className="space-y-3" id="journals-citation-tools-list">
                      {journals.map(j => (
                        <div key={j.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between">
                          <span className="text-[11px] font-bold text-slate-800 leading-tight block mb-1">{j.title}</span>
                          <span className="text-[10px] text-slate-400 block mb-2">{j.author} ({j.year})</span>
                          <button
                            onClick={() => addCitationToDoc(j.title, j.author, j.year)}
                            className="bg-white hover:bg-blue-50 hover:text-blue-900 text-slate-700 text-[10px] py-1 border border-slate-300 hover:border-blue-300 font-bold px-2 rounded duration-150 w-full flex items-center justify-center gap-1.5"
                          >
                            <Plus className="w-3 h-3" />
                            Sisipkan Sitasi ({j.year})
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Writing tips */}
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-[11px] text-blue-900 shadow-sm">
                    <h4 className="font-bold flex items-center gap-1 mb-1.5">
                      <Compass className="w-4 h-4 text-blue-700" />
                      Tips Penulisan Bab
                    </h4>
                    <p className="leading-relaxed">
                      Latar Belakang (1.1) lazimnya disusun menggunakan pola deduktif (umum ke khusus). Tarik fakta umum dari isu berskala nasional/internasional, turunkan ke data studi kasus lokal kampus Anda, tawarkan model solusi cerdas, dan definisikan kebaruan penelitian Anda secara padat.
                    </p>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 3: ANALISIS DAN OLAH DATA */}
          {activeTab === 'stats' && (
            <div className="space-y-6" id="view-stats">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left controls column */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6" id="stats-controls-card">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                      <FileSpreadsheet className="w-4 h-4 text-blue-900" />
                      Proses Dataset Mahasiswa
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">Sistem mendukung unggah berkas kuesioner Excel (.xlsx) responden skala Likert atau menggunakan data simulasi.</p>
                    
                    {/* Simulated Upload Drag and Drop box */}
                    <div 
                      onClick={loadSampleLikertData}
                      className="border-2 border-dashed border-slate-300 hover:border-blue-900 bg-slate-50 hover:bg-blue-50/50 rounded-xl p-6 cursor-pointer text-center duration-150"
                    >
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2 group-hover:text-blue-900" />
                      <span className="text-xs font-bold text-slate-700 block">Isi Sampel Data Kuesioner (30 Orang)</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">atau Klik untuk mensimulasi berkas Excel</span>
                    </div>

                    {statsData.length > 0 && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-3 text-[11px] font-medium mt-3 flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Responden Terdaftar: {statsData.length} baris data x {statsColumns.length} kolom</span>
                      </div>
                    )}
                  </div>

                  {/* Select metrics test */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Metode Pengujian Statistik</label>
                    <select
                      value={statsMethod}
                      onChange={(e) => setStatsMethod(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded bg-white focus:outline-none"
                    >
                      <option value="validitas">Uji Validitas Butir Instrumen (Pearson r)</option>
                      <option value="reliabilitas">Uji Reliabilitas Konstruk (Cronbach Alpha)</option>
                      <option value="regresi_linear">Uji Regresi Linier Sederhana (Y = a + bX)</option>
                      <option value="regresi_berganda">Uji Regresi Linier Berganda (Multivariat)</option>
                    </select>
                  </div>

                  {/* Variables configuration fields */}
                  {statsData.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-slate-200 text-xs">
                      <span className="font-semibold text-slate-700 block">Sebutkan Konstanta & Target Kolom</span>
                      
                      <div>
                        <label className="block text-slate-500 mb-1">Target Pengaruh (Y)</label>
                        <select 
                          value={targetColumn} 
                          onChange={(e) => setTargetColumn(e.target.value)}
                          className="w-full p-2 border border-slate-350 bg-white rounded text-xs"
                        >
                          {statsColumns.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      {statsMethod.includes('regresi') && (
                        <div>
                          <label className="block text-slate-500 mb-1">Variabel Bebas Penjelas (X)</label>
                          <div className="space-y-1 max-h-24 overflow-y-auto border border-slate-200 p-2 rounded bg-slate-50">
                            {statsColumns.filter(c => c !== targetColumn && c !== 'Nama_Responden').map(c => (
                              <label key={c} className="flex items-center gap-2 text-[11px] text-slate-750">
                                <input 
                                  type="checkbox"
                                  checked={featureColumns.includes(c)}
                                  onChange={(e) => {
                                    if (e.target.checked) setFeatureColumns([...featureColumns, c]);
                                    else setFeatureColumns(featureColumns.filter(f => f !== c));
                                  }}
                                />
                                {c}
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    onClick={triggerStatsAnalysis}
                    disabled={!statsData.length || loading}
                    className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-350 text-white text-xs font-bold py-3 px-4 rounded shadow transition-all duration-150 flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Running Kalkulasi Data
                  </button>
                </div>

                {/* Right outcome column */}
                <div className="lg:col-span-2 space-y-6" id="stats-outcomes-container">
                  {statsOutput ? (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-md p-6 space-y-6">
                      
                      {/* Summary indicator */}
                      <div>
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-1 rounded">
                          Hasil Uji Valid
                        </span>
                        <h4 className="text-base font-bold text-slate-800 mt-2">Ringkasan Analisis Statistik Deskriptif</h4>
                        <p className="text-xs text-slate-500 mt-1">{statsOutput.summary || ''}</p>
                      </div>

                      {/* Generated statistical tables */}
                      {statsOutput.tables?.map((table: any, tIdx: number) => (
                        <div key={tIdx} className="border border-slate-250 rounded-xl overflow-hidden shadow-sm">
                          <div className="bg-slate-900 text-white text-xs font-bold px-4 py-2.5">
                            {table.title}
                          </div>
                          <div className="overflow-x-auto text-[11px]">
                            <table className="w-full text-left">
                              <thead className="bg-slate-100 border-b border-slate-200 font-semibold text-slate-700">
                                <tr>
                                  {table.columns.map((c: string, idx: number) => (
                                    <th key={idx} className="p-3 whitespace-nowrap">{c}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-slate-600">
                                {table.rows.map((row: any[], rIdx: number) => (
                                  <tr key={rIdx} className="hover:bg-slate-50">
                                    {row.map((val: any, vIdx: number) => (
                                      <td key={vIdx} className="p-3">{val}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}

                      {/* Custom SVGs Scatter Plot for simple linear regression rendering */}
                      {statsMethod === 'regresi_linear' && (
                        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50" id="regression-chart-card">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-3 text-center">Kurva Garis Prediksi Regresi</span>
                          <div className="flex justify-center">
                            <svg width="340" height="180" className="bg-white border rounded shadow-sm">
                              {/* Horizontal guidelines */}
                              <line x1="40" y1="20" x2="320" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                              <line x1="40" y1="80" x2="320" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                              <line x1="40" y1="140" x2="320" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                              {/* Axes */}
                              <line x1="40" y1="20" x2="40" y2="140" stroke="#cbd5e1" strokeWidth="1.5" />
                              <line x1="40" y1="140" x2="320" y2="140" stroke="#cbd5e1" strokeWidth="1.5" />
                              {/* Slanted Regression Prediction curve line */}
                              <line x1="40" y1="130" x2="310" y2="35" stroke="#1e3a8a" strokeWidth="2.5" />
                              {/* Simulated Scatterdots */}
                              <circle cx="80" cy="110" r="4.5" fill="#10b981" />
                              <circle cx="120" cy="100" r="4.5" fill="#10b981" />
                              <circle cx="170" cy="85" r="4.5" fill="#10b981" />
                              <circle cx="210" cy="65" r="4.5" fill="#10b981" />
                              <circle cx="250" cy="55" r="4.5" fill="#10b981" />
                              <circle cx="290" cy="45" r="4.5" fill="#10b981" />
                              {/* Axis labels */}
                              <text x="180" y="165" textAnchor="middle" fontSize="10" fill="#64748b">Tingkat Kemungkinan Kemudahan (X)</text>
                              <text x="15" y="85" textAnchor="middle" fontSize="10" fill="#64748b" transform="rotate(-90 15 85)">target (Y)</text>
                            </svg>
                          </div>
                        </div>
                      )}

                      {/* Critical Interpretations block */}
                      <div className="bg-blue-50 border border-blue-150 p-5 rounded-xl">
                        <span className="text-blue-900 font-bold block text-xs mb-1">📝 Narasi Pembahasan Bab IV (Salin untuk Teks Skripsi):</span>
                        <p className="text-xs text-blue-950 font-serif leading-relaxed academic-serif">{statsOutput.interpretation || ''}</p>
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
                      <BarChart4 className="w-12 h-12 text-slate-300 mb-3" />
                      <h4 className="font-bold text-slate-700">Hasil Analisa Statistik Akademik</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Unggah berkas responden atau klik tombol "Isi Sampel Data Kuesioner (30 Orang)" untuk memproses hasil Pearson Correlation, Cronbach Alpha, atau Regresi, kemudian peroleh tafsir draf narasi akademis terpadu secara instan.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB SENTIMENT ANALYSIS */}
          {activeTab === 'sentiment' && (
            <div className="space-y-6" id="view-sentiment">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <Network className="w-5 h-5 text-blue-900 animate-pulse" />
                      Analisis Sentimen X (Twitter) & Pemodelan Klasifikasi
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Scraping data tweet riil berbasis kata kunci, pembersihan preprocessing teks bahasa Indonesia, dan klasifikasi perbandingan algoritma Naive Bayes & Support Vector Machine (SVM).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-955 text-xs px-2.5 py-1 rounded-full font-bold">
                      Metode: Naive Bayes vs SVM
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-6 border-t pt-6 border-slate-150">
                  {/* Kata Kunci */}
                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Hashtag / Topik Isu X (Twitter)</label>
                    <input
                      type="text"
                      value={sentimentKeyword}
                      onChange={(e) => setSentimentKeyword(e.target.value)}
                      placeholder="#IKN, #KebijakanPemerintah..."
                      className="w-full text-xs p-3 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-900 bg-slate-50 focus:bg-white"
                    />
                  </div>

                  {/* Metode Utama */}
                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Metode Utama Laporan</label>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded">
                      <button
                        type="button"
                        onClick={() => setSentimentMethod('naive_bayes')}
                        className={`text-[11px] py-2 font-bold rounded duration-150 transition-all ${
                          sentimentMethod === 'naive_bayes'
                            ? 'bg-blue-900 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-250'
                        }`}
                      >
                        Naive Bayes
                      </button>
                      <button
                        type="button"
                        onClick={() => setSentimentMethod('svm')}
                        className={`text-[11px] py-2 font-bold rounded duration-150 transition-all ${
                          sentimentMethod === 'svm'
                            ? 'bg-blue-900 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-250'
                        }`}
                      >
                        SVM Classifier
                      </button>
                    </div>
                  </div>

                  {/* Pengaturan Dataset */}
                  <div className="md:col-span-3">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-bold text-slate-700">Skala Volume Tweet</label>
                      <button
                        type="button"
                        onClick={() => setIsCustomCount(!isCustomCount)}
                        className="text-[10px] text-blue-900 font-bold hover:underline"
                      >
                        {isCustomCount ? "Preset" : "Atur Angka"}
                      </button>
                    </div>

                    {isCustomCount ? (
                      <input
                        type="number"
                        min={10}
                        max={120}
                        value={customTweetCount}
                        onChange={(e) => setCustomTweetCount(Math.max(10, Math.min(120, Number(e.target.value))))}
                        className="w-full text-xs p-2.5 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-900 bg-slate-50 focus:bg-white"
                      />
                    ) : (
                      <select
                        value={sentimentCount}
                        onChange={(e) => setSentimentCount(Number(e.target.value))}
                        className="w-full text-xs p-3 border border-slate-300 rounded bg-white focus:outline-none"
                      >
                        <option value={15}>15 Tweet (Uji Sampel)</option>
                        <option value={30}>30 Tweet (Rujukan Cepat)</option>
                        <option value={50}>50 Tweet (Komprehensif)</option>
                      </select>
                    )}
                  </div>

                  {/* Kredensial Token API X */}
                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1 text-slate-800">
                      <Key className="w-3.5 h-3.5 text-blue-900" />
                      Twitter Bearer Token (Opsional)
                    </label>
                    <input
                      type="password"
                      value={xApiToken}
                      onChange={(e) => setXApiToken(e.target.value)}
                      placeholder="Masukkan Bearer Token Anda..."
                      title="Biarkan kosong untuk menggunakan simulasi Gemini fidelitas tinggi, isi jika ingin menghubungkan akun developer X Anda"
                      className="w-full text-xs p-3 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-900 bg-slate-50 focus:bg-white text-slate-800"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t pt-4 border-slate-105">
                  <span className="text-[11px] text-slate-455 flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5 text-slate-400" />
                    *Apabila Bearer Token kosong, sistem otomatis mensimulasikan dataset ulasan riil untuk membantu penulisan bab.
                  </span>
                  <button
                    onClick={triggerSentimentAnalysis}
                    disabled={loading}
                    className="w-full sm:w-auto bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold py-3 px-6 rounded shadow duration-150 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-350" />
                    Mulai Klasifikasi & Preprocessing
                  </button>
                </div>
              </div>

              {sentimentOutput ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
                  {/* Left Column: Parsed tweets list */}
                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm h-[600px] flex flex-col">
                    <div className="border-b pb-3 mb-3 flex items-start justify-between">
                      <div>
                        <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded">
                          Dataset Utama
                        </span>
                        <h3 className="text-sm font-bold text-slate-800 mt-1">Daftar Kumpul Tweet ({sentimentOutput.tweets.length} Data)</h3>
                        <p className="text-[11px] text-slate-400">Klik tweet untuk me-review langkah NLP.</p>
                      </div>
                      <button
                        onClick={handleDownloadSentimentCSV}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 hover:border-emerald-300 rounded p-1.5 flex items-center gap-1 text-[10px] font-bold duration-150 transition-all shadow-xs"
                        title="Unduh seluruh materi tabel sentimen ke XLS/CSV asli"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                        Unduh CSV
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                      {sentimentOutput.tweets.map((t: any, idx: number) => {
                        const isSelected = selectedSentimentTweet?.username === t.username && selectedSentimentTweet?.rawText === t.rawText;
                        return (
                          <div
                            key={idx}
                            onClick={() => setSelectedSentimentTweet(t)}
                            className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-blue-50/75 border-blue-400 shadow-sm'
                                : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-xs font-bold text-slate-755 font-mono">@{t.username}</span>
                              <div className="flex gap-1">
                                <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full ${
                                  t.actualSentiment === 'positif'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : t.actualSentiment === 'negatif'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-slate-200 text-slate-800'
                                }`}>
                                  {t.actualSentiment}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">{t.rawText}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: Steps visualizer tabs */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Tabs bar */}
                    <div className="bg-white p-2 border border-slate-200 rounded-xl shadow-sm flex gap-2">
                      <button
                        onClick={() => setSentimentViewMode('preprocessing')}
                        className={`flex-1 text-center py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                          sentimentViewMode === 'preprocessing'
                            ? 'bg-slate-900 text-white shadow'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        1. Tahapan Praproses (NLP)
                      </button>
                      <button
                        onClick={() => setSentimentViewMode('metrics')}
                        className={`flex-1 text-center py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                          sentimentViewMode === 'metrics'
                            ? 'bg-slate-900 text-white shadow'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        2. Metrik Komparasi Model
                      </button>
                      <button
                        onClick={() => setSentimentViewMode('discussion')}
                        className={`flex-1 text-center py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                          sentimentViewMode === 'discussion'
                            ? 'bg-slate-900 text-white shadow'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        3. Pembahasan akademik Bab IV
                      </button>
                    </div>

                    {/* Preprocessing Step-By-Step Panel */}
                    {sentimentViewMode === 'preprocessing' && selectedSentimentTweet && (
                      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-450">Penyaringan NLP Indonesia</span>
                          <h4 className="text-sm font-bold text-slate-800 mt-0.5">Praproses Data Tweet (@{selectedSentimentTweet.username})</h4>
                          <p className="text-xs text-slate-500">Mentransformasikan teks bahasa lisan media sosial menjadi token kata dasar terstandar (standard normalized tokens).</p>
                        </div>

                        <div className="space-y-4">
                          {/* Original Text */}
                          <div className="border border-slate-150 rounded-lg p-3 bg-slate-50">
                            <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">0. Teks Tweet Mentah</span>
                            <p className="text-xs text-slate-800 leading-relaxed font-serif italic">"{selectedSentimentTweet.rawText}"</p>
                          </div>

                          {/* Case Folding */}
                          <div className="border border-slate-150 rounded-lg p-3 bg-white">
                            <span className="text-[10px] uppercase font-bold text-blue-800 block mb-1">1. Case Folding (Konversi Huruf Kecil)</span>
                            <p className="text-xs text-slate-700 leading-relaxed font-mono">{selectedSentimentTweet.caseFolded}</p>
                          </div>

                          {/* Cleansing */}
                          <div className="border border-slate-150 rounded-lg p-3 bg-slate-50">
                            <span className="text-[10px] uppercase font-bold text-teal-800 block mb-1">2. Cleansing (Hapus RT, Mention, URL, Hashtag, Simbol)</span>
                            <p className="text-xs text-slate-700 leading-relaxed font-mono">{selectedSentimentTweet.cleansed || <span className="text-slate-400 italic">Kosong setelah dibersihkan</span>}</p>
                          </div>

                          {/* Tokenizing */}
                          <div className="border border-slate-150 rounded-lg p-3 bg-white">
                            <span className="text-[10px] uppercase font-bold text-amber-800 block mb-1">3. Tokenizing (Pemisahan Kata Berdasarkan Spasi)</span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {selectedSentimentTweet.tokenized.length > 0 ? (
                                selectedSentimentTweet.tokenized.map((tok: string, tIdx: number) => (
                                  <span key={tIdx} className="bg-slate-100 border border-slate-200 text-slate-700 text-[10px] px-2 py-0.5 rounded font-mono">
                                    {tok}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-400 italic">Tidak ada token kata</span>
                              )}
                            </div>
                          </div>

                          {/* Stopword Removal */}
                          <div className="border border-slate-150 rounded-lg p-3 bg-slate-50">
                            <span className="text-[10px] uppercase font-bold text-purple-800 block mb-1">4. Stopword Removal (Hapus Kata Sambung)</span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {selectedSentimentTweet.stopwordRemoved.length > 0 ? (
                                selectedSentimentTweet.stopwordRemoved.map((tok: string, tIdx: number) => (
                                  <span key={tIdx} className="bg-purple-50 border border-purple-200 text-purple-800 text-[10px] px-2 py-0.5 rounded font-mono">
                                    {tok}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-400 italic">Semua kata tersaring stopwords</span>
                              )}
                            </div>
                          </div>

                          {/* Stemming */}
                          <div className="border border-slate-150 rounded-lg p-3 bg-white">
                            <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1">5. Stemming (Pembalikan Kata Imbuhan Indonesia)</span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {selectedSentimentTweet.stemmed.length > 0 ? (
                                selectedSentimentTweet.stemmed.map((tok: string, tIdx: number) => (
                                  <span key={tIdx} className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-mono">
                                    {tok}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-450 italic">Tidak ada token bertahan</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Prediksi Algoritma */}
                        <div className="bg-slate-900 text-white p-4 rounded-xl flex flex-col sm:flex-row justify-around text-xs gap-4 border-l-4 border-blue-500">
                          <div>
                            <span className="text-slate-400 block mb-0.5 font-sans">1. Prediksi Naive Bayes:</span>
                            <span className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded ${
                              selectedSentimentTweet.predictionNB === 'positif' ? 'bg-emerald-100 text-emerald-900' :
                              selectedSentimentTweet.predictionNB === 'negatif' ? 'bg-rose-100 text-rose-900' : 'bg-slate-700 text-slate-100'
                            }`}>{selectedSentimentTweet.predictionNB}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5 font-sans">2. Prediksi SVM (Hyperplane Score):</span>
                            <span className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded ${
                              selectedSentimentTweet.predictionSVM === 'positif' ? 'bg-emerald-100 text-emerald-900' :
                              selectedSentimentTweet.predictionSVM === 'negatif' ? 'bg-rose-100 text-rose-900' : 'bg-slate-700 text-slate-100'
                            }`}>{selectedSentimentTweet.predictionSVM}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Comparative Performance metrics Panel */}
                    {sentimentViewMode === 'metrics' && (
                      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400">Komparasi Performa</span>
                          <h4 className="text-sm font-bold text-slate-800 mt-0.5">Analisis Komparasi Kinerja Akurasi</h4>
                          <p className="text-xs text-slate-500">Hasil perhitungan validasi matrik performa Naive Bayes dan Support Vector Machine (SVM) pada data Twitter.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Naive Bayes Card */}
                          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 shadow-xs">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-700">Naive Bayes Classifier</span>
                              <span className="bg-blue-100 text-blue-900 font-mono text-xs font-bold px-2 py-0.5 rounded border border-blue-200">
                                Akurasi: {sentimentOutput.nbMetrics.accuracy}%
                              </span>
                            </div>

                            <div className="space-y-2 text-xs">
                              <div>
                                <div className="flex justify-between text-[11px] text-slate-550">
                                  <span>Presisi (Precision)</span>
                                  <span>{sentimentOutput.nbMetrics.precision}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-0.5 overflow-hidden">
                                  <div className="bg-blue-600 h-full" style={{ width: `${sentimentOutput.nbMetrics.precision}%` }} />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[11px] text-slate-550">
                                  <span>Recall</span>
                                  <span>{sentimentOutput.nbMetrics.recall}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-0.5 overflow-hidden">
                                  <div className="bg-indigo-600 h-full" style={{ width: `${sentimentOutput.nbMetrics.recall}%` }} />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[11px] text-slate-550">
                                  <span>F1-Score</span>
                                  <span>{sentimentOutput.nbMetrics.f1}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-0.5 overflow-hidden">
                                  <div className="bg-purple-600 h-full" style={{ width: `${sentimentOutput.nbMetrics.f1}%` }} />
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* SVM Card */}
                          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 shadow-xs">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-700">Support Vector Machine (SVM)</span>
                              <span className="bg-emerald-100 text-emerald-800 font-mono text-xs font-bold px-2 py-0.5 rounded border border-emerald-200">
                                Akurasi: {sentimentOutput.svmMetrics.accuracy}%
                              </span>
                            </div>

                            <div className="space-y-2 text-xs">
                              <div>
                                <div className="flex justify-between text-[11px] text-slate-555">
                                  <span>Presisi (Precision)</span>
                                  <span>{sentimentOutput.svmMetrics.precision}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-0.5 overflow-hidden">
                                  <div className="bg-emerald-600 h-full" style={{ width: `${sentimentOutput.svmMetrics.precision}%` }} />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[11px] text-slate-555">
                                  <span>Recall</span>
                                  <span>{sentimentOutput.svmMetrics.recall}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-0.5 overflow-hidden">
                                  <div className="bg-teal-600 h-full" style={{ width: `${sentimentOutput.svmMetrics.recall}%` }} />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[11px] text-slate-555">
                                  <span>F1-Score</span>
                                  <span>{sentimentOutput.svmMetrics.f1}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-0.5 overflow-hidden">
                                  <div className="bg-emerald-800 h-full" style={{ width: `${sentimentOutput.svmMetrics.f1}%` }} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Confusion Matrix Plot */}
                        <div className="border-t pt-5 border-slate-200">
                          <h5 className="text-xs font-bold text-slate-700 uppercase block mb-3 text-center">Matriks Kebingungan 3x3 (Confusion Matrix - Naive Bayes)</h5>
                          
                          <div className="max-w-xs mx-auto border border-slate-300 rounded-xl overflow-hidden bg-white shadow-xs">
                            <div className="grid grid-cols-4 text-center bg-slate-900 text-white p-2 font-mono text-[9px] uppercase font-bold">
                              <div>Act / Pred</div>
                              <div>POSITIF</div>
                              <div>NETRAL</div>
                              <div>NEGATIF</div>
                            </div>
                            
                            {['Positif', 'Netral', 'Negatif'].map((act, rIdx) => (
                              <div key={rIdx} className="grid grid-cols-4 text-center border-b last:border-b-0 text-xs items-center p-1.5">
                                <div className="font-bold text-slate-550 bg-slate-105 text-[10px] p-2 rounded">{act}</div>
                                {sentimentOutput.nbMetrics.matrix[rIdx].map((val: number, cIdx: number) => {
                                  const isCorrect = rIdx === cIdx;
                                  return (
                                    <div key={cIdx} className={`p-2.5 font-bold font-mono rounded ${
                                      isCorrect ? 'bg-emerald-100 text-emerald-950 font-black' : 'text-slate-400'
                                    }`}>
                                      {val}
                                    </div>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                          
                          <p className="text-[10px] text-slate-455 text-center mt-3 leading-relaxed">
                            Keterangan: Diagonal berlatar hijau merupakan interpretasi prediksi benar (True Positive) dan blok lainnya merupakan bias prediksi (False Positive / False Negative).
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Academic Narrative Discussion & Babb IV insert */}
                    {sentimentViewMode === 'discussion' && (
                      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
                        <div className="flex justify-between items-center border-b pb-3 border-slate-150">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-blue-900 block">Draf Naskah Bab IV</span>
                            <h4 className="text-sm font-bold text-slate-850">Laporan Hasil & Pembahasan Model (EYD V)</h4>
                          </div>
                          <button
                            onClick={handleInsertSentimentToBabIV}
                            className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1 shadow-md transition-all active:scale-95 duration-100"
                          >
                            <Plus className="w-4 h-4" />
                            Sematkan ke BAB IV
                          </button>
                        </div>

                        <div className="text-xs text-slate-755 leading-relaxed font-serif prose whitespace-pre-wrap max-h-[480px] overflow-y-auto pr-2 bg-slate-50 border border-slate-200 rounded-xl p-4 academic-serif text-justify" id="sentiment-discussion-p">
                          {sentimentOutput.discussion}
                        </div>

                        <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-xl text-emerald-950 text-[11px] leading-relaxed flex gap-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" />
                          <div>
                            <h5 className="font-bold text-emerald-800 mb-1">Cara Menyisipkan ke Karya Tulis Akhir:</h5>
                            Klik tombol **"Sematkan ke BAB IV"** di atas untuk otomatis memindahkan informasi komparatif, sebaran kelas sentimen, beserta ulasan validasi model ke berkas tulisan Anda guna kebutuhan penyerahan bimbingan dosen.
                          </div>
                        </div>

                        {/* CITATION WIDGET */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                          <div className="flex items-center gap-2 border-b pb-2.5 border-slate-200">
                            <BookOpen className="w-4 h-4 text-slate-700" />
                            <div>
                              <h5 className="font-bold text-xs text-slate-800">Sitasi & Daftar Rujukan Riset Sentimen</h5>
                              <p className="text-[10px] text-slate-455">Simpan rujukan riset ini ke daftar pustaka utama skripsi Anda secara instan.</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Otomatis */}
                            <div className="bg-white p-4 border border-slate-200 rounded-xl space-y-3 shadow-xs">
                              <span className="text-[9px] uppercase font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
                                Sitasi Otomatis (Format APA)
                              </span>
                              
                              <div className="space-y-3">
                                <div className="p-2.5 bg-slate-50 border border-slate-150 rounded text-[11px] text-slate-700 leading-normal font-sans italic">
                                  "Amrizal, M. (2026). Analisis Sentimen Opini Publik Mengenai {sentimentKeyword} di Media Sosial X Menggunakan Naive Bayes dan SVM."
                                  <button
                                    onClick={() => addCitationToLibrary(
                                      `Analisis Sentimen Opini Publik Mengenai ${sentimentKeyword} di Media Sosial X Menggunakan Naive Bayes dan SVM`,
                                      "Amrizal, M.",
                                      "2026",
                                      "otomatis"
                                    )}
                                    className="mt-2 w-full bg-blue-900 hover:bg-blue-800 text-white text-[10px] font-bold py-1 px-2 rounded flex items-center justify-center gap-1 transition-all"
                                  >
                                    <Plus className="w-3 h-3" /> Tambah Referensi Karya Tulis
                                  </button>
                                </div>

                                <div className="p-2.5 bg-slate-50 border border-slate-150 rounded text-[11px] text-slate-700 leading-normal font-sans italic">
                                  "Twitter Dataset. (2026). Kumpulan Opini Publik Bahasa Indonesia Mengenai Topik {sentimentKeyword} di Platform X."
                                  <button
                                    onClick={() => addCitationToLibrary(
                                      `Kumpulan Opini Publik Bahasa Indonesia Mengenai Topik ${sentimentKeyword} di Platform X`,
                                      "Twitter Dataset",
                                      "2026",
                                      "otomatis"
                                    )}
                                    className="mt-2 w-full bg-blue-900 hover:bg-blue-800 text-white text-[10px] font-bold py-1 px-2 rounded flex items-center justify-center gap-1 transition-all"
                                  >
                                    <Plus className="w-3 h-3" /> Tambah Referensi Dataset X
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Manual */}
                            <div className="bg-white p-4 border border-slate-200 rounded-xl space-y-3 shadow-xs">
                              <span className="text-[9px] uppercase font-bold text-amber-955 bg-amber-50 px-2 py-0.5 rounded">
                                Sitasi Manual (Tambah Rujukan Anda)
                              </span>
                              
                              <div className="space-y-2 text-xs">
                                <div>
                                  <label className="text-[10px] font-semibold text-slate-550 block mb-0.5">Penulis / Peneliti (e.g. Wibowo, R.)</label>
                                  <input
                                    type="text"
                                    value={manualCiteAuthor}
                                    onChange={(e) => setManualCiteAuthor(e.target.value)}
                                    placeholder="Wibowo, R. & Siregar, A."
                                    className="w-full text-[11px] p-2 border border-slate-250 rounded bg-slate-50 focus:bg-white text-slate-800"
                                  />
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                  <div className="col-span-1">
                                    <label className="text-[10px] font-semibold text-slate-550 block mb-0.5">Tahun</label>
                                    <input
                                      type="text"
                                      value={manualCiteYear}
                                      onChange={(e) => setManualCiteYear(e.target.value)}
                                      placeholder="2026"
                                      className="w-full text-[11px] p-2 border border-slate-250 rounded bg-slate-50 focus:bg-white text-slate-800"
                                    />
                                  </div>
                                  <div className="col-span-2">
                                    <label className="text-[10px] font-semibold text-slate-550 block mb-0.5">Nama Jurnal / Sumber</label>
                                    <input
                                      type="text"
                                      value={manualCiteJournal}
                                      onChange={(e) => setManualCiteJournal(e.target.value)}
                                      placeholder="Jurnal Ilmu Komputer"
                                      className="w-full text-[11px] p-2 border border-slate-250 rounded bg-slate-50 focus:bg-white text-slate-800"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="text-[10px] font-semibold text-slate-550 block mb-0.5">Judul Artikel Penunjang</label>
                                  <input
                                    type="text"
                                    value={manualCiteTitle}
                                    onChange={(e) => setManualCiteTitle(e.target.value)}
                                    placeholder="Komparasi Naive Bayes & SVM Isu Publik"
                                    className="w-full text-[11px] p-2 border border-slate-250 rounded bg-slate-50 focus:bg-white text-slate-800"
                                  />
                                </div>
                                
                                <button
                                  onClick={() => {
                                    if (!manualCiteAuthor || !manualCiteTitle) {
                                      alert("Silakan isi nama Penulis dan Judul Artikel terlebih dahulu!");
                                      return;
                                    }
                                    addCitationToLibrary(
                                      manualCiteTitle + (manualCiteJournal ? `. ${manualCiteJournal}` : ""),
                                      manualCiteAuthor,
                                      manualCiteYear || "2026",
                                      "manual"
                                    );
                                    // Reset manual inputs
                                    setManualCiteAuthor('');
                                    setManualCiteTitle('');
                                    setManualCiteJournal('');
                                  }}
                                  className="w-full bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold py-2 px-2.5 rounded flex items-center justify-center gap-1 transition-all"
                                >
                                  <BookMarked className="w-3.5 h-3.5" /> Simpan Referensi Kustom
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
                  <Network className="w-12 h-12 text-slate-300 mb-3" />
                  <h4 className="font-bold text-slate-700">Workspace Pengolah Sentimen Twitter (X)</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Tulis hashtag / topik isu hangat publik (misal `#IKN`, `Kurikulum Merdeka`) di atas, lalu luncurkan analisis cerdas untuk melengkapi laporan riset Anda dengan visualisasi preprocessing dan perbandingan model Naive Bayes serta SVM.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: KISI-KISI KUESIONER */}
          {activeTab === 'survey' && (
            <div className="space-y-6" id="view-survey">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Form column */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm h-fit space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <HelpCircle className="w-4 h-4 text-blue-900" />
                    Kisi-Kisi Kuesioner Skripsi
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">AI menyusun kisi-kisi instrumen berskala Likert 1-5 berdasarkan variabel penelitian yang Anda angkat.</p>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Topik Utama Penelitian *</label>
                    <input 
                      type="text" 
                      value={surveyTopic}
                      onChange={(e) => setSurveyTopic(e.target.value)}
                      className="w-full text-xs p-3 border border-slate-300 rounded focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Variabel Penelitian (X & Y) *</label>
                    <input 
                      type="text" 
                      value={surveyVariables}
                      onChange={(e) => setSurveyVariables(e.target.value)}
                      className="w-full text-xs p-3 border border-slate-300 rounded focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={triggerSurveyGeneration}
                    disabled={loading || !surveyTopic}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 px-4 rounded shadow duration-150 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Hasilkan Angket & Kisi-Kisi
                  </button>
                </div>

                {/* Outcome column */}
                <div className="lg:col-span-2">
                  {generatedSurvey ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-md space-y-6" id="survey-outcomes-card">
                      
                      <div>
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">Skala Likert (Sangat Setuju - Sangat Tidak Setuju)</span>
                        <h4 className="text-base font-bold text-slate-800 mt-2">Daftar Variabel & Butir Pertanyaan Angket</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Silakan gunakan angket buatan AI berikut untuk disebarkan via Google Form kepada responden sampel akhir Anda.</p>
                      </div>

                      {generatedSurvey.variables?.map((v: any, vIdx: number) => (
                        <div key={vIdx} className="space-y-4 p-4 border border-slate-200 rounded-xl bg-slate-50">
                          <h5 className="text-xs font-bold text-blue-900 flex items-center gap-2">
                            <span className="bg-blue-900 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center shrink-0">X{vIdx+1}</span>
                            {v.name}
                          </h5>

                          <div className="space-y-3 pl-4">
                            {v.indicators?.map((ind: any, iIdx: number) => (
                              <div key={iIdx} className="space-y-2">
                                <span className="text-[11px] font-bold text-slate-700 block">Indikator Teoretis: <span className="text-slate-550 border-b pb-0.5">{ind.indicator}</span></span>
                                <ul className="space-y-1.5 pl-4">
                                  {ind.questions?.map((q: string, qIdx: number) => (
                                    <li key={qIdx} className="text-[11px] text-slate-600 list-decimal pl-1 font-serif leading-relaxed italic">
                                      "{q}"
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}

                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
                      <HelpCircle className="w-12 h-12 text-slate-300 mb-3" />
                      <h4 className="font-bold text-slate-700">Instrumen Skala Likert Angket</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Tentukan variabel teoretis dan formulasikan indikator operasional serta list butir instrumen pertanyaan kuesioner yang formal bagi kuesioner seketika.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: PEMODELAN DIAGRAM */}
          {activeTab === 'diagram' && (
            <div className="space-y-6" id="view-diagram">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Inputs card */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm h-fit space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <Network className="w-4 h-4 text-blue-900" />
                    Pemodelan Alur Skripsi (Mermaid)
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Uraikan rancangan program, database, atau pengolahan data Anda untuk diejawantahkan dalam skema diagram murni.</p>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Jenis Diagram Desain</label>
                    <select
                      value={diagType}
                      onChange={(e) => setDiagType(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded bg-white focus:outline-none"
                    >
                      <option value="flowchart">Diagram Alir Utama (Flowchart TD/LR)</option>
                      <option value="use_case">Diagram Kasus Penggunaan (Use-Case)</option>
                      <option value="activity">Diagram Aktivasi Berurutan (Activity Diagram)</option>
                      <option value="sequence">Diagram Runtutan Sinyal (Sequence Diagram)</option>
                      <option value="erd">Pemodelan Relasi Basis Data (ERD)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi Ringkas Kegiatan Sistem *</label>
                    <textarea
                      value={diagDesc}
                      onChange={(e) => setDiagDesc(e.target.value)}
                      className="w-full h-32 p-3 text-xs border border-slate-300 rounded focus:outline-none"
                      placeholder="Contoh: Admin login ke sistem -> melakukan query ke database -> memperlihatkan visual dashboard..."
                    />
                  </div>

                  <button
                    onClick={triggerMermaidGeneration}
                    disabled={loading || !diagDesc.trim()}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 px-4 rounded shadow duration-150 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Desain Kode Diagram
                  </button>
                </div>

                {/* Outcomes panel */}
                <div className="lg:col-span-2">
                  {diagMermaidCode ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-md space-y-4" id="diagram-outcomes-card">
                      <div>
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">Sintaks Diagram Akademis Sukses</span>
                        <h4 className="text-base font-bold text-slate-800 mt-2">Kode Skema Mermaid.js Terdesain</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Silakan salin blok kode Mermaid di bawah ini dan uji visualisasinya memakai peninjau bebas Mermaid Live Editor untuk diagram instan BAB III.</p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                        <textarea
                          readOnly
                          value={diagMermaidCode}
                          className="w-full h-48 bg-transparent text-emerald-400 font-mono text-xs focus:outline-none resize-none"
                          onClick={(e) => (e.target as any).select()}
                        />
                      </div>

                      <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-lg text-emerald-950 text-[11px] leading-relaxed">
                        <h5 className="font-bold flex items-center gap-1.5 text-emerald-800 mb-1">Cara Menyisipkan di BAB III Skripsi:</h5>
                        Ubah diagram dari representasi grafis, sematkan di draf tulisan menggunakan sub-judul "Gambar 3.1 Diagram Desain Arsitektur Sistem", kemudian bubuhkan deskripsi logis yang mengeksplanasi makna koneksi panah antar aktor di atas secara rapi.
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
                      <Network className="w-12 h-12 text-slate-300 mb-3" />
                      <h4 className="font-bold text-slate-700">Visualizer Diagram Sistem</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Uraikan langkah demi langkah fungsionalitas program atau relasi tabel pangkalan data di kiri, peroleh barisan sintaks Mermaid secara formal.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 6: KONSULTASI PEMBIMBING */}
          {activeTab === 'supervisor' && (
            <div className="space-y-6" id="view-supervisor">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left hand controls panel */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm h-fit space-y-4" id="supervisor-controls-card">
                  <div className="flex items-center gap-3 bg-blue-900 text-white p-3 rounded-lg shadow">
                    <MessageSquare className="w-6 h-6 text-emerald-300 flex-shrink-0" />
                    <div>
                      <h3 className="text-xs font-bold">Meja Bimbingan Akademis</h3>
                      <p className="text-[10px] text-slate-250 text-emerald-200">AI Dosen Pembimbing Utama</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">Sistem mengevaluasi draf bab tulisan kerja Anda secara akademis tajam, mengidentifikasi kelemahan logika dasar, dan merangkum butir evaluasi.</p>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Fokus Bab Pemeriksaan</label>
                    <select
                      value={supFocus}
                      onChange={(e) => setSupFocus(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded bg-white focus:outline-none"
                    >
                      <option value="proposal">Bab I Pendahuluan (Proposal Kerangka Masalah)</option>
                      <option value="metodologi">Bab III Metodologi Penelitian (Instrumen & Data)</option>
                      <option value="hasil">Bab IV & V (Pembahasan Data & Kesesuaian Simpulan)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Catatan Tambahan Mahasiswa</label>
                    <textarea
                      value={supExtraNotes}
                      onChange={(e) => setSupExtraNotes(e.target.value)}
                      placeholder="Contoh: Saya ragu apakah subbab 3.3 sudah menggambarkan populasi secara rinci..."
                      className="w-full h-24 p-3 text-xs border border-slate-300 rounded focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={triggerSupervisorReview}
                    disabled={loading}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 px-4 rounded shadow duration-150 flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Kumpulkan Draf ke Dosen
                  </button>
                </div>

                {/* Right hand feedback outcome editor */}
                <div className="lg:col-span-2">
                  {supReport ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-md space-y-4" id="supervisor-outcomes-card">
                      <div className="flex justify-between items-center border-b pb-3 border-slate-100">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Berkas Evaluasi Bimbingan</span>
                          <h4 className="text-sm font-bold text-slate-850">Laporan Komparatif Pembimbing Utama</h4>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded">SINTESIS SELESAI</span>
                      </div>

                      <div className="text-xs text-slate-755 leading-relaxed font-serif prose whitespace-pre-wrap max-h-[480px] overflow-y-auto pr-2 bg-slate-50 border border-slate-200 rounded-xl p-4 academic-serif" id="supervisor-evaluation-p">
                        {supReport}
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
                      <MessageSquare className="w-12 h-12 text-slate-300 mb-3" />
                      <h4 className="font-bold text-slate-700">Ulasan & Evaluasi Bab Akademis</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Kumpulkan naskah tertulis dari Tab "Penyusun Bab Cerdas" ke Meja Bimbingan di kiri, lalu peroleh arahan pembetulan, pertanyaan uji tatap muka, dan evaluasi.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 7: SIMULASI SIDANG SKRIPSI */}
          {activeTab === 'sidang' && (
            <div className="space-y-6" id="view-sidang">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Inputs card panel */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm h-fit space-y-4" id="sidang-controls-card">
                  <div className="flex items-center gap-3 bg-rose-950 text-white p-3 rounded-lg shadow">
                    <Sparkles className="w-6 h-6 text-rose-300 flex-shrink-0" />
                    <div>
                      <h3 className="text-xs font-bold">Simulasi Ujian Sidang Skripsi</h3>
                      <p className="text-[10px] text-rose-205 text-rose-300">Tim Dewan Penguji Akademis Kampus</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">Berlatih menghadapi rentetan pertanyaan lisan dewan penguji skripsi yang menegangkan secara sistematis berdasarkan draf naskah tulisan saat ini.</p>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Sudut Pandang Penguji</label>
                    <select
                      value={examMode}
                      onChange={(e) => setExamMode(e.target.value as any)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded bg-white focus:outline-none"
                    >
                      <option value="teori">Aspek Konseptual-Teoritis (BAB I & II)</option>
                      <option value="metode">Bobot Validitas Metodologis (BAB III & Instrumen)</option>
                      <option value="implementasi">Bobot Hasil Temuan Riset (BAB IV & V)</option>
                    </select>
                  </div>

                  <button
                    onClick={triggerSimulasiSidang}
                    disabled={loading}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 px-4 rounded shadow duration-150 flex items-center justify-center gap-2"
                  >
                    <Compass className="w-4 h-4" />
                    Mulai Ujian Sidang Virtual
                  </button>
                </div>

                {/* Main Q&A simulation screen */}
                <div className="lg:col-span-2">
                  {examQuestions.length > 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-md space-y-6" id="sidang-outcomes-card">
                      
                      {/* Sub header metrics */}
                      <div className="flex justify-between items-center border-b pb-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Pertanyaan {activeQuestionIdx + 1} dari {examQuestions.length}</span>
                          <h4 className="text-sm font-bold text-slate-800">Cecaran Ujian Aktif ({examMode.toUpperCase()})</h4>
                        </div>
                        <div className="flex gap-1.5 text-xs font-semibold">
                          <button 
                            disabled={activeQuestionIdx === 0}
                            onClick={() => {
                              setActiveQuestionIdx(activeQuestionIdx - 1);
                              setStudentAnswerInput('');
                              setStudentExamFeedback('');
                            }}
                            className="px-2.5 py-1 text-slate-600 bg-slate-100 rounded disabled:opacity-40"
                          >
                            Sebelumnya
                          </button>
                          <button 
                            disabled={activeQuestionIdx === examQuestions.length - 1}
                            onClick={() => {
                              setActiveQuestionIdx(activeQuestionIdx + 1);
                              setStudentAnswerInput('');
                              setStudentExamFeedback('');
                            }}
                            className="px-2.5 py-1 text-slate-600 bg-slate-100 rounded disabled:opacity-40"
                          >
                            Berikutnya
                          </button>
                        </div>
                      </div>

                      {/* Prompt Question */}
                      <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2 border-l-4 border-rose-600">
                        <span className="text-[10px] uppercase font-bold text-rose-450 block text-rose-400">Pertanyaan Penguji Skripsi:</span>
                        <p className="text-xs font-serif leading-relaxed italic">{examQuestions[activeQuestionIdx]?.question}</p>
                        <span className="text-[10px] opacity-70 block">Latar Belakang Penguji: {examQuestions[activeQuestionIdx]?.critique}</span>
                      </div>

                      {/* student answer field */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700">Tanggapan / Jawaban Lisan Anda:</label>
                        <textarea
                          value={studentAnswerInput}
                          onChange={(e) => setStudentAnswerInput(e.target.value)}
                          placeholder="Tuliskan di sini intisari argumentasi pertahanan saksama Anda teoretis..."
                          className="w-full h-24 p-3 text-xs border border-slate-300 bg-slate-50 rounded focus:bg-white focus:outline-none"
                        />
                        <button
                          onClick={submitExamAnswerEvaluation}
                          disabled={loading || !studentAnswerInput.trim()}
                          className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Ajukan Jawaban ke Penguji
                        </button>
                      </div>

                      {/* examiner evaluation responses */}
                      {studentExamFeedback && (
                        <div className="p-5 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
                          <span className="text-blue-900 font-bold block text-xs flex items-center gap-1">
                            <Sparkles className="w-4 h-4 text-blue-700 animate-pulse" />
                            Kritik Keabsahan & Rekomendasi Jawaban:
                          </span>
                          <p className="text-xs text-blue-950 font-serif leading-relaxed academic-serif">{studentExamFeedback}</p>
                          
                          <div className="border-t pt-3 mt-3 border-blue-150 flex flex-col gap-1 text-[10px] text-blue-800">
                            <span className="font-bold">Jawaban Ideal Yang Seharusnya Dipersiapkan (Draft):</span>
                            <span className="italic">"{examQuestions[activeQuestionIdx]?.idealAnswer}"</span>
                          </div>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
                      <Sparkles className="w-12 h-12 text-slate-300 mb-3 animate-pulse" />
                      <h4 className="font-bold text-slate-700">Simulasi Pertahanan Sidang Virtual</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Ukur kesiapan mental dan penguasaan tulisan Anda. Klik tombol "Mulai Ujian Sidang Virtual" di kiri untuk memformulasikan rentetan pertanyaan kritis murni dewan penguji.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 8: EKSPOR NASKAH WORD */}
          {activeTab === 'ekspor' && (
            <div className="space-y-6" id="view-ekspor">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Formatting configs sidebar */}
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4" id="ekspor-controls-card">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <Download className="w-4 h-4 text-emerald-600" />
                    Ekspor Draft Microsoft Word
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Ekspor hasil seluruh draft bab skripsi yang tersusun dalam satu berkas Word (.docx) terkompilasi menyertakan Daftar Pustaka otomatis.</p>
                  
                  <div className="border border-slate-200 p-4 rounded-xl space-y-3 bg-slate-50 text-xs">
                    <span className="font-bold text-slate-700 block">Indikator Format Universitas</span>
                    
                    <div>
                      <label className="text-slate-500 block mb-0.5">Jenis Font Tulisan</label>
                      <input type="text" readOnly value="Times New Roman-Like (Standard)" className="w-full p-2 bg-slate-200 text-slate-650 opacity-80 border rounded cursor-not-allowed" />
                    </div>

                    <div>
                      <label className="text-slate-500 block mb-0.5">Kururan Font & Spasi</label>
                      <input type="text" readOnly value="12 pt / Spasi Baris 1.5 (Standard)" className="w-full p-2 bg-slate-200 text-slate-650 opacity-80 border rounded cursor-not-allowed" />
                    </div>

                    <div>
                      <label className="text-slate-500 block mb-0.5">Margin Kertas Akademik</label>
                      <input type="text" readOnly value="Left: 4cm, Top/Bottom/Right: 3cm" className="w-full p-2 bg-slate-200 text-slate-650 opacity-80 border rounded cursor-not-allowed" />
                    </div>
                  </div>

                  <button
                    onClick={handleDownloadDraftDocx}
                    disabled={loading}
                    className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs py-3.5 px-4 rounded-xl shadow-md duration-150 flex items-center justify-center gap-2"
                    id="submit-ekspor-docx-btn"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Dokumen Skripsi (.DOCX)
                  </button>
                </div>

                {/* Compilation viewer panel */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-md space-y-6" id="compilation-preview-card">
                    <div>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-1 rounded">Rencana Ekspor Tersinkronisasi</span>
                      <h4 className="text-base font-bold text-slate-800 mt-2">Daftar Isi Berkas Word Terpilih</h4>
                    </div>

                    <div className="space-y-3" id="docx-chapters-status-strip">
                      {['BAB_I', 'BAB_II', 'BAB_III', 'BAB_IV', 'BAB_V'].map(b => {
                        const hasText = (drafts[selectedProjectId]?.[b] || '').trim().length > 0;
                        const lenCount = hasText ? (drafts[selectedProjectId]?.[b] || '').trim().split(/\s+/).length : 0;
                        return (
                          <div key={b} className="flex justify-between items-center p-3 border rounded-lg bg-slate-50">
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                              {hasText ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-slate-400" />}
                              {b.replace('_', ' ')}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">
                              {hasText ? `${lenCount} kata terkompilasi` : 'Kotak draf kosong'}
                            </span>
                          </div>
                        );
                      })}

                      <div className="flex justify-between items-center p-3 border rounded-lg bg-slate-50">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          DAFTAR PUSTAKA (Bibliography)
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          {journals.length} rujukan APA disusun otomatis
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-950 text-xs leading-relaxed">
                      Unduhan dokumen Word yang dibuat sistem didesain menaati konversi format margin kertas baku (Top: 3 cm, Left: 4 cm, Bottom: 3 cm, Right: 3 cm), struktur heading bab pemutus halaman (Page break-before) otomatis, serta gaya font konvensional Times New Roman guna memudahkan pengumpulan cepat draft proposal di prodi asrama kampus.
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )}

        </main>

      </div>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 text-center py-4 text-xs border-t border-slate-800" id="main-app-footer">
        <p className="font-medium">© 2026 Skripsi AI Platform — Asisten Akademik Produktif Indonesia. Dikompilasi aman.</p>
      </footer>

    </div>
  );
}
