import { useState } from 'react';
import {
  ClipboardList,
  FileJson,
  FileUp,
  Globe,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { STRUCTURED_EXAM_RAW_SAMPLE } from '../data/examBank';
import { CUSTOM_JSON_TEMPLATE } from '../data/questionsData';
import {
  padStructuredExamPaper,
  parseStructuredExamText,
  validateStructuredExamJson,
} from '../game/examParser';
import { validateCustomQuestionsJson } from '../game/rules';
import type { ExamTerm, MathQuestion, StructuredExamPaper } from '../types/game';
import { compressImageFileToDataUrl, readFileAsDataUrl } from '../utils/imageCapture';

interface CustomJsonModalProps {
  open: boolean;
  customCount: number;
  totalCount: number;
  customExams: StructuredExamPaper[];
  onClose: () => void;
  onImport: (questions: MathQuestion[], replaceExistingCustom: boolean) => void;
  onResetDefault: () => void;
  onSaveCustomExam: (paper: StructuredExamPaper, launchImmediately: boolean) => void;
  onDeleteCustomExam: (examId: string) => void;
  onLaunchCustomExam: (examId: string) => void;
}

export function CustomJsonModal({
  open,
  customCount,
  totalCount,
  customExams,
  onClose,
  onImport,
  onResetDefault,
  onSaveCustomExam,
  onDeleteCustomExam,
  onLaunchCustomExam,
}: CustomJsonModalProps) {
  const [activeTab, setActiveTab] = useState<'exam_4part' | 'boss_mcq'>('exam_4part');

  // --- Tab 1: Admin 4-Part Exam Importer & Converter ---
  const [examTitle, setExamTitle] = useState('Đề thi thử Toán 10 (Admin nạp)');
  const [examTerm, setExamTerm] = useState<ExamTerm | 'custom'>('ck1');
  const [examDuration, setExamDuration] = useState<number>(90);
  const [autoPadToStandard, setAutoPadToStandard] = useState<boolean>(true);
  const [rawExamInput, setRawExamInput] = useState<string>('');
  const [uploadedFileDataUrl, setUploadedFileDataUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [aiParsing, setAiParsing] = useState<boolean>(false);
  const [previewPaper, setPreviewPaper] = useState<StructuredExamPaper | null>(null);
  const [examError, setExamError] = useState<string | null>(null);
  const [examSuccess, setExamSuccess] = useState<string | null>(null);

  // --- Tab 2: Boss Arena MCQ JSON ---
  const [rawJson, setRawJson] = useState<string>('');
  const [remoteUrl, setRemoteUrl] = useState<string>('');
  const [fetchingUrl, setFetchingUrl] = useState<boolean>(false);
  const [replaceCustom, setReplaceCustom] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  const finalizeParsedPaper = (paper: StructuredExamPaper): StructuredExamPaper => {
    const fillTerm: ExamTerm = examTerm === 'custom' ? 'ck1' : examTerm;
    const withMeta: StructuredExamPaper = {
      ...paper,
      title: examTitle.trim() || paper.title,
      shortLabel: (examTitle.trim() || paper.title).slice(0, 26),
      term: examTerm,
      durationMinutes: Math.max(10, Math.min(180, Number(examDuration) || 90)),
    };
    return autoPadToStandard ? padStructuredExamPaper(withMeta, fillTerm) : withMeta;
  };

  const handleUploadExamFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setExamError(null);
    setExamSuccess(null);

    try {
      if (file.type === 'application/json' || file.name.endsWith('.json') || file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text();
        setRawExamInput(text);
        setUploadedFileDataUrl(null);
        setUploadedFileName(file.name);
        setExamSuccess(`Đã tải nội dung tệp "${file.name}". Nhấn Chuyển hóa để xem trước đề thi.`);
      } else if (file.type.startsWith('image/')) {
        const compressed = await compressImageFileToDataUrl(file, 1600, 0.88);
        setUploadedFileDataUrl(compressed);
        setUploadedFileName(file.name);
        setExamSuccess(`Đã đính kèm ảnh đề "${file.name}". Hãy nhấn "Chuyển hóa bằng AI".`);
      } else if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const dataUrl = await readFileAsDataUrl(file);
        setUploadedFileDataUrl(dataUrl);
        setUploadedFileName(file.name);
        setExamSuccess(`Đã đính kèm PDF "${file.name}". Hãy nhấn "Chuyển hóa bằng AI".`);
      } else {
        setExamError('Chỉ hỗ trợ tệp .txt, .json, ảnh (PNG/JPG/WEBP) hoặc .pdf.');
      }
    } catch (err) {
      setExamError(err instanceof Error ? err.message : 'Không thể đọc tệp đã chọn.');
    }
  };

  const handleDeterministicConvert = () => {
    setExamError(null);
    setExamSuccess(null);
    const parsed = parseStructuredExamText(rawExamInput, {
      title: examTitle,
      term: examTerm,
      durationMinutes: examDuration,
    });
    if (!parsed.ok || !parsed.paper) {
      setExamError(parsed.error ?? 'Không thể phân tích nội dung đề thi.');
      return;
    }
    const finalPaper = finalizeParsedPaper(parsed.paper);
    setPreviewPaper(finalPaper);
    setExamSuccess(
      `Chuyển hóa thành công: ${finalPaper.part1Mcq.length} TN · ${finalPaper.part2TrueFalse.length} Đ/S · ${finalPaper.part3ShortAnswer.length} TLN · ${finalPaper.part4Essay.length} Tự luận.`
    );
  };

  const handleAiConvertExam = async () => {
    if (!rawExamInput.trim() && !uploadedFileDataUrl) {
      setExamError('Vui lòng dán văn bản đề thi hoặc tải tệp ảnh/PDF đề thi trước.');
      return;
    }
    setAiParsing(true);
    setExamError(null);
    setExamSuccess(null);

    try {
      const resp = await fetch('/api/parse-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: examTitle,
          rawText: rawExamInput,
          imageDataUrl: uploadedFileDataUrl ?? '',
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        rawExam?: Record<string, unknown>;
      };
      if (!resp.ok || !data.ok || !data.rawExam) {
        setExamError(data.error ?? 'Không thể chuyển hóa đề thi bằng AI.');
        return;
      }

      const validation = validateStructuredExamJson(JSON.stringify(data.rawExam), {
        title: examTitle,
        term: examTerm,
        durationMinutes: examDuration,
      });
      if (!validation.ok || !validation.paper) {
        setExamError(validation.error ?? 'Dữ liệu đề thi AI trả về chưa hợp lệ.');
        return;
      }

      const finalPaper = finalizeParsedPaper(validation.paper);
      setPreviewPaper(finalPaper);
      setExamSuccess(
        `AI đã chuyển hóa đề thi thành công: ${finalPaper.part1Mcq.length} TN · ${finalPaper.part2TrueFalse.length} Đ/S · ${finalPaper.part3ShortAnswer.length} TLN · ${finalPaper.part4Essay.length} Tự luận.`
      );
    } catch {
      setExamError('Lỗi kết nối tới máy chủ AI chuyển hóa đề.');
    } finally {
      setAiParsing(false);
    }
  };

  const handleSavePreview = (launchImmediately: boolean) => {
    if (!previewPaper) return;
    onSaveCustomExam(previewPaper, launchImmediately);
    if (!launchImmediately) {
      setExamSuccess(`Đã lưu "${previewPaper.title}" vào danh sách Làm Đề Thi!`);
      setPreviewPaper(null);
      setRawExamInput('');
      setUploadedFileDataUrl(null);
      setUploadedFileName(null);
    }
  };

  // --- Tab 2 Handlers ---
  const handleLoadTemplate = () => {
    setRawJson(CUSTOM_JSON_TEMPLATE);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleFetchFromUrl = async () => {
    const trimmedUrl = remoteUrl.trim();
    if (!trimmedUrl) {
      setErrorMsg('Vui lòng nhập đường dẫn URL file JSON đề thi.');
      return;
    }
    try {
      const parsedUrl = new URL(trimmedUrl);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        setErrorMsg('URL phải bắt đầu bằng http:// hoặc https://.');
        return;
      }
    } catch {
      setErrorMsg('Đường dẫn URL không hợp lệ.');
      return;
    }

    setFetchingUrl(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const response = await fetch(trimmedUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const text = await response.text();
      const validation = validateCustomQuestionsJson(text);
      if (!validation.ok) {
        setErrorMsg(validation.error ?? 'Dữ liệu JSON từ URL không đúng định dạng.');
        return;
      }
      const tagged = validation.questions.map((q) => ({
        ...q,
        source: q.source || `Nguồn mạng (${new URL(trimmedUrl).hostname})`,
      }));
      onImport(tagged, replaceCustom);
      setSuccessMsg(`Đã tải và nạp thành công ${tagged.length} câu hỏi từ nguồn mạng!`);
      setRemoteUrl('');
    } catch {
      setErrorMsg(
        'Không thể tải dữ liệu từ URL này (kiểm tra kết nối mạng hoặc quyền CORS của máy chủ).'
      );
    } finally {
      setFetchingUrl(false);
    }
  };

  const handleSubmitBossJson = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    const result = validateCustomQuestionsJson(rawJson);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Dữ liệu không hợp lệ.');
      return;
    }
    setErrorMsg(null);
    onImport(result.questions, replaceCustom);
    setSuccessMsg(`Đã nạp thành công ${result.questions.length} câu hỏi mới vào ngân hàng đề!`);
    setRawJson('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-json-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-700/80 bg-[#0d1526] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="custom-json-title" className="font-display text-xl font-bold text-slate-100">
              Cổng Admin · Nạp & Chuyển Hóa Đề Thi
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Nạp đề thi 4 phần (12 TN · 4 Đúng/Sai · 6 TL ngắn · 4 Tự luận) hoặc nạp câu hỏi Boss Arena.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cổng Admin"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('exam_4part')}
            className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'exam_4part'
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Nạp Đề Thi 4 Phần ({customExams.length} đề)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('boss_mcq')}
            className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'boss_mcq'
                ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
            }`}
          >
            <FileJson className="h-4 w-4" />
            Câu hỏi Boss Arena ({totalCount} câu)
          </button>
        </div>

        {activeTab === 'exam_4part' ? (
          <div className="mt-4 space-y-4">
            {/* Metadata row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label htmlFor="admin-exam-title" className="block text-xs font-medium text-slate-300">
                  Tên đề thi hiển thị cho học sinh
                </label>
                <input
                  id="admin-exam-title"
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#080d17] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="admin-exam-term" className="block text-xs font-medium text-slate-300">
                  Kỳ thi / Nguồn bù
                </label>
                <select
                  id="admin-exam-term"
                  value={examTerm}
                  onChange={(e) => setExamTerm(e.target.value as ExamTerm | 'custom')}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#080d17] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="gk1">Giữa kì 1</option>
                  <option value="ck1">Cuối kì 1</option>
                  <option value="gk2">Giữa kì 2</option>
                  <option value="ck2">Cuối kì 2</option>
                  <option value="custom">Đề tổng hợp riêng</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="admin-exam-duration" className="block text-xs font-medium text-slate-300">
                  Thời gian (phút)
                </label>
                <input
                  id="admin-exam-duration"
                  type="number"
                  min={10}
                  max={180}
                  value={examDuration}
                  onChange={(e) => setExamDuration(Number(e.target.value) || 90)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#080d17] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Source Input & File upload */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-300">
                  Dán văn bản đề thi (Word/PDF), JSON 4 phần hoặc tải tệp lên:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRawExamInput(STRUCTURED_EXAM_RAW_SAMPLE);
                      setExamError(null);
                      setExamSuccess(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-slate-700"
                  >
                    <FileJson className="h-3.5 w-3.5" />
                    Chèn đề mẫu
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25">
                    <FileUp className="h-3.5 w-3.5" />
                    Tải tệp (.txt/.json/ảnh/PDF)
                    <input
                      type="file"
                      accept=".txt,.json,application/pdf,image/*"
                      onChange={handleUploadExamFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {uploadedFileName && (
                <div className="flex items-center justify-between rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
                  <span>Tệp đính kèm: {uploadedFileName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedFileDataUrl(null);
                      setUploadedFileName(null);
                    }}
                    className="text-rose-300 hover:underline"
                  >
                    Gỡ bỏ
                  </button>
                </div>
              )}

              <textarea
                id="admin-raw-exam-input"
                value={rawExamInput}
                onChange={(e) => {
                  setRawExamInput(e.target.value);
                  if (examError) setExamError(null);
                }}
                rows={7}
                placeholder="Dán nội dung đề thi gồm PHẦN I (12 câu TN), PHẦN II (4 câu Đúng/Sai a,b,c,d), PHẦN III (6 câu trả lời ngắn), PHẦN IV (4 câu tự luận) hoặc JSON..."
                className="w-full rounded-lg border border-slate-700 bg-[#080d17] p-3 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={autoPadToStandard}
                  onChange={(e) => setAutoPadToStandard(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-emerald-500"
                />
                Tự động bổ sung đủ 12 TN + 4 Đúng/Sai + 6 Trả lời ngắn + 4 Tự luận từ kho đề chuẩn nếu đề dán còn thiếu câu
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDeterministicConvert}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <ClipboardList className="h-4 w-4" />
                Chuyển hóa từ Văn bản / JSON
              </button>

              <button
                type="button"
                disabled={aiParsing}
                onClick={handleAiConvertExam}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {aiParsing ? 'AI đang chuyển hóa đề...' : 'Chuyển hóa thông minh bằng AI'}
              </button>
            </div>

            {examError && (
              <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-sm text-rose-200">
                {examError}
              </div>
            )}

            {examSuccess && (
              <div role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-4 py-2.5 text-sm text-emerald-200">
                {examSuccess}
              </div>
            )}

            {/* Preview & Launch */}
            {previewPaper && (
              <div className="rounded-xl border border-emerald-500/40 bg-slate-900/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">Bản xem trước đề thi đã chuyển hóa</p>
                    <h3 className="font-display text-base font-bold text-white">{previewPaper.title}</h3>
                  </div>
                  <span className="font-mono text-xs text-amber-300 tabular-nums">
                    {previewPaper.durationMinutes} phút
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs tabular-nums sm:grid-cols-4">
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-center">
                    <p className="text-slate-400">Phần I (TN)</p>
                    <p className="mt-0.5 font-bold text-white">{previewPaper.part1Mcq.length} câu</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-center">
                    <p className="text-slate-400">Phần II (Đ/S)</p>
                    <p className="mt-0.5 font-bold text-white">{previewPaper.part2TrueFalse.length} câu</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-center">
                    <p className="text-slate-400">Phần III (TLN)</p>
                    <p className="mt-0.5 font-bold text-white">{previewPaper.part3ShortAnswer.length} câu</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-center">
                    <p className="text-slate-400">Phần IV (Tự luận)</p>
                    <p className="mt-0.5 font-bold text-white">{previewPaper.part4Essay.length} câu</p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSavePreview(false)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Lưu vào mục Làm Đề Thi
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSavePreview(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Lưu & Làm bài trên máy ngay
                  </button>
                </div>
              </div>
            )}

            {/* Existing Admin Exams */}
            {customExams.length > 0 && (
              <div className="border-t border-slate-800 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Đề thi Admin đã nạp ({customExams.length})
                </h3>
                <div className="mt-2 space-y-2">
                  {customExams.map((paper) => (
                    <div
                      key={paper.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{paper.title}</p>
                        <p className="text-xs text-slate-400 tabular-nums">
                          {paper.part1Mcq.length} TN · {paper.part2TrueFalse.length} Đ/S · {paper.part3ShortAnswer.length} TLN · {paper.part4Essay.length} Tự luận · {paper.durationMinutes} phút
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLaunchCustomExam(paper.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Làm bài ngay
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomExam(paper.id)}
                          aria-label={`Xóa ${paper.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 text-rose-300 hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5">
              <label htmlFor="remote-json-url" className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Globe className="h-3.5 w-3.5" />
                Tải thêm bộ câu hỏi JSON từ nguồn mạng (tùy chọn)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  id="remote-json-url"
                  type="url"
                  value={remoteUrl}
                  onChange={(e) => setRemoteUrl(e.target.value)}
                  placeholder="https://example.com/de-thi-toan-10.json"
                  className="min-w-[220px] flex-1 rounded-lg border border-slate-700 bg-[#080d17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={fetchingUrl}
                  onClick={handleFetchFromUrl}
                  className="rounded-lg border border-sky-500/50 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 disabled:opacity-50 whitespace-nowrap"
                >
                  {fetchingUrl ? 'Đang tải...' : 'Tải từ URL'}
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmitBossJson} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  Dán mảng JSON câu hỏi (<code className="font-mono text-amber-300">chapterId</code>,{' '}
                  <code className="font-mono text-amber-300">lessonId</code>,{' '}
                  <code className="font-mono text-amber-300">question</code>,{' '}
                  <code className="font-mono text-amber-300">options[4]</code>,{' '}
                  <code className="font-mono text-amber-300">correctIndex</code>,{' '}
                  <code className="font-mono text-amber-300">explanation</code>):
                </span>
                <button
                  type="button"
                  onClick={handleLoadTemplate}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-amber-300 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <FileJson className="h-3.5 w-3.5" />
                  Chèn JSON mẫu
                </button>
              </div>

              <textarea
                id="custom-json-textarea"
                value={rawJson}
                onChange={(e) => {
                  setRawJson(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                rows={7}
                placeholder='Dán mảng JSON câu hỏi vào đây, ví dụ: [{"chapterId": "ch1", "lessonId": "bai1", ...}]'
                className="w-full rounded-lg border border-slate-700 bg-[#080d17] p-3 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />

              <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceCustom}
                  onChange={(e) => setReplaceCustom(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-amber-500"
                />
                Thay thế toàn bộ câu tự nạp trước đó
              </label>

              {errorMsg && (
                <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-sm text-rose-200">
                  Lỗi kiểm tra: {errorMsg}
                </div>
              )}

              {successMsg && (
                <div role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-4 py-2.5 text-sm text-emerald-200">
                  {successMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefault();
                    setSuccessMsg('Đã khôi phục ngân hàng về kho đề mặc định.');
                    setErrorMsg(null);
                  }}
                  disabled={customCount === 0}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                  Xóa câu tự nạp
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
                  >
                    <Upload className="h-4 w-4" />
                    Nạp câu hỏi
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
