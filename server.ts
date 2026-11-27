import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseDataUrl(
  dataUrl: string,
  allowedMimePattern: RegExp
): { mimeType: string; base64Data: string } | null {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1 || !dataUrl.startsWith('data:')) return null;
  const header = dataUrl.slice(5, commaIdx);
  const base64Marker = ';base64';
  if (!header.endsWith(base64Marker)) return null;
  const mimeType = header.slice(0, -base64Marker.length).toLowerCase();
  if (!allowedMimePattern.test(mimeType)) return null;
  const base64Data = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
  if (!base64Data || !/^[A-Za-z0-9+/=]+$/.test(base64Data)) return null;
  return { mimeType, base64Data };
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMsg = err instanceof Error ? err.message : String(err);
  if (rawMsg.includes('MISSING_GEMINI_API_KEY')) {
    return {
      status: 503,
      message:
        'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
    };
  }
  if (rawMsg.includes('403') || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'API Key Gemini không hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra lại trong Settings > Secrets.',
    };
  }
  if (rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Hệ thống AI đang quá tải hoặc hết hạn mức lượt gọi tạm thời. Vui lòng thử chấm lại sau ít giây.',
    };
  }
  return {
    status: 500,
    message: 'Không thể hoàn tất phân tích AI lúc này. Vui lòng thử lại.',
  };
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16mb' }));

  // 1. Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasAiKey: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  // 2. Grade a handwritten / photo / typed essay answer using Gemini Vision
  app.post('/api/grade-essay', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const questionPrompt =
        typeof body.questionPrompt === 'string' ? body.questionPrompt.trim() : '';
      const officialSolution =
        typeof body.officialSolution === 'string' ? body.officialSolution.trim() : '';
      const rubric = typeof body.rubric === 'string' ? body.rubric.trim() : '';
      const typedNotes =
        typeof body.typedNotes === 'string' ? body.typedNotes.trim() : '';
      const imageDataUrl =
        typeof body.imageDataUrl === 'string' ? body.imageDataUrl.trim() : '';
      const maxPointsRaw = typeof body.maxPoints === 'number' ? body.maxPoints : 0.5;

      if (!questionPrompt || questionPrompt.length > 4000) {
        res.status(400).json({ ok: false, error: 'Thiếu nội dung đề bài tự luận hợp lệ.' });
        return;
      }
      if (!Number.isFinite(maxPointsRaw) || maxPointsRaw <= 0 || maxPointsRaw > 10) {
        res.status(400).json({ ok: false, error: 'Thang điểm câu tự luận không hợp lệ.' });
        return;
      }
      if (!imageDataUrl && !typedNotes) {
        res.status(400).json({
          ok: false,
          error: 'Vui lòng chụp/tải ảnh bài làm hoặc nhập nội dung lời giải để chấm.',
        });
        return;
      }
      if (typedNotes.length > 4000) {
        res.status(400).json({ ok: false, error: 'Ghi chú lời giải vượt quá giới hạn ký tự.' });
        return;
      }

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageDataUrl) {
        if (imageDataUrl.length > 14 * 1024 * 1024) {
          res.status(413).json({ ok: false, error: 'Ảnh bài làm quá lớn (tối đa 10MB).' });
          return;
        }
        const parsedImg = parseDataUrl(imageDataUrl, /^image\/(png|jpeg|jpg|webp)$/);
        if (!parsedImg) {
          res.status(400).json({
            ok: false,
            error: 'Định dạng ảnh không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP).',
          });
          return;
        }
        parts.push({
          inlineData: {
            mimeType: parsedImg.mimeType === 'image/jpg' ? 'image/jpeg' : parsedImg.mimeType,
            data: parsedImg.base64Data,
          },
        });
      }

      const gradingPrompt = [
        'Bạn là giáo viên Toán THPT giàu kinh nghiệm tại Việt Nam, chấm bài tự luận Toán lớp 10 theo thang điểm chính xác.',
        `ĐỀ BÀI (Tối đa ${maxPointsRaw} điểm): ${questionPrompt}`,
        officialSolution ? `ĐÁP ÁN / LỜI GIẢI CHUẨN: ${officialSolution}` : '',
        rubric ? `BIỂU ĐIỂM THAM KHẢO: ${rubric}` : '',
        typedNotes ? `PHẦN TRÌNH BÀY / GHI CHÚ THÊM CỦA HỌC SINH: ${typedNotes}` : '',
        'YÊU CẦU:',
        `1. Đọc kỹ ảnh bài làm viết tay của học sinh (nếu có) và phần ghi chú.`,
        `2. Nếu ảnh mờ không đọc được chữ toán học hoặc ảnh không chứa lời giải liên quan đến đề bài, hãy nêu rõ trong feedback và cho 0 điểm.`,
        `3. Chấm điểm công tâm từ 0 đến ${maxPointsRaw} (làm tròn đến 0.05 hoặc 0.1 điểm), ghi rõ từng bước đúng/sai.`,
        `4. Trả về JSON đúng schema; dùng ký hiệu LaTeX $...$ trong feedback/stepBreakdown khi cần biểu diễn công thức toán.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      parts.push({ text: gradingPrompt });

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: {
                type: Type.NUMBER,
                description: `Điểm số đạt được từ 0 đến ${maxPointsRaw}.`,
              },
              detectedWork: {
                type: Type.STRING,
                description: 'Tóm tắt các bước làm bài đọc được từ ảnh/bài nộp của học sinh.',
              },
              feedback: {
                type: Type.STRING,
                description: 'Nhận xét tổng quát ngắn gọn, chỉ rõ chỗ làm đúng và chỗ sai/thiếu sót.',
              },
              stepBreakdown: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Danh sách nhận xét chi tiết từng bước giải.',
              },
            },
            required: ['score', 'detectedWork', 'feedback', 'stepBreakdown'],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        throw new Error('EMPTY_AI_RESPONSE');
      }
      const parsed = JSON.parse(rawJson) as {
        score?: number;
        detectedWork?: string;
        feedback?: string;
        stepBreakdown?: string[];
      };

      const rawScore = typeof parsed.score === 'number' && Number.isFinite(parsed.score) ? parsed.score : 0;
      const clampedScore = Math.min(maxPointsRaw, Math.max(0, Math.round(rawScore * 20) / 20));

      res.json({
        ok: true,
        grade: {
          score: clampedScore,
          maxPoints: maxPointsRaw,
          detectedWork: (parsed.detectedWork ?? '').trim() || 'Đã nhận diện bài làm học sinh.',
          feedback: (parsed.feedback ?? '').trim() || 'Đã hoàn tất chấm điểm bài tự luận.',
          stepBreakdown: Array.isArray(parsed.stepBreakdown)
            ? parsed.stepBreakdown.map((s) => String(s)).filter(Boolean)
            : [],
        },
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ ok: false, error: mapped.message });
    }
  });

  // 3. Admin endpoint: Convert raw exam text / image / PDF into structured 4-part exam paper
  app.post('/api/parse-exam', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawText = typeof body.rawText === 'string' ? body.rawText.trim() : '';
      const imageDataUrl =
        typeof body.imageDataUrl === 'string' ? body.imageDataUrl.trim() : '';
      const titleHint = typeof body.title === 'string' ? body.title.trim() : '';

      if (!rawText && !imageDataUrl) {
        res.status(400).json({
          ok: false,
          error: 'Vui lòng dán nội dung đề thi hoặc tải lên ảnh/file đề thi cần chuyển hóa.',
        });
        return;
      }
      if (rawText.length > 60000) {
        res.status(400).json({ ok: false, error: 'Nội dung đề thi quá dài (tối đa 60.000 ký tự).' });
        return;
      }

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageDataUrl) {
        if (imageDataUrl.length > 14 * 1024 * 1024) {
          res.status(413).json({ ok: false, error: 'File đề thi quá lớn (tối đa 10MB).' });
          return;
        }
        const parsedFile = parseDataUrl(
          imageDataUrl,
          /^(image\/(png|jpeg|jpg|webp)|application\/pdf)$/
        );
        if (!parsedFile) {
          res.status(400).json({
            ok: false,
            error: 'Chỉ hỗ trợ ảnh (PNG, JPG, WEBP) hoặc file PDF.',
          });
          return;
        }
        parts.push({
          inlineData: {
            mimeType: parsedFile.mimeType === 'image/jpg' ? 'image/jpeg' : parsedFile.mimeType,
            data: parsedFile.base64Data,
          },
        });
      }

      const prompt = [
        'Bạn là chuyên gia Toán THPT Việt Nam. Hãy chuyển hóa đề thi Toán 10 được cung cấp sau đây thành JSON cấu trúc 4 phần chuẩn:',
        '- part1Mcq: Phần I Trắc nghiệm 4 phương án (tối đa 12 câu). Mỗi câu có question, options (4 chuỗi), correctIndex (0..3), explanation (lời giải chi tiết).',
        '- part2TrueFalse: Phần II Đúng/Sai (tối đa 4 câu). Mỗi câu có prompt, statements (đúng 4 ý với label "a","b","c","d", text, isTrue boolean, explanation), explanation.',
        '- part3ShortAnswer: Phần III Trả lời ngắn (tối đa 6 câu). Mỗi câu có prompt, correctAnswer (đáp số gọn như số hoặc phân số a/b), explanation.',
        '- part4Essay: Phần IV Tự luận (tối đa 4 câu). Mỗi câu có prompt, maxPoints (mặc định 0.5), solution (lời giải chi tiết đầy đủ từng bước), rubric.',
        'LƯU Ý QUAN TRỌNG:',
        '1. Bảo toàn chính xác toàn bộ công thức toán học bằng LaTeX trong dấu $...$ (ví dụ $\\dfrac{1}{2}$, $\\vec{a}$, $x^2 - 3x + 2$).',
        '2. Nếu đề thi nguồn chưa kèm sẵn đáp án hoặc lời giải chi tiết, hãy tự giải chính xác và điền đầy đủ đáp án + lời giải chi tiết.',
        titleHint ? `Tên đề thi gợi ý: ${titleHint}` : '',
        rawText ? `NỘI DUNG ĐỀ THI NGUỒN:\n${rawText}` : 'Hãy trích xuất toàn bộ các câu hỏi từ tài liệu đính kèm.',
      ]
        .filter(Boolean)
        .join('\n\n');

      parts.push({ text: prompt });

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              part1Mcq: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
              part2TrueFalse: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    statements: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          text: { type: Type.STRING },
                          isTrue: { type: Type.BOOLEAN },
                          explanation: { type: Type.STRING },
                        },
                        required: ['label', 'text', 'isTrue', 'explanation'],
                      },
                    },
                    explanation: { type: Type.STRING },
                  },
                  required: ['prompt', 'statements', 'explanation'],
                },
              },
              part3ShortAnswer: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    correctAnswer: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['prompt', 'correctAnswer', 'explanation'],
                },
              },
              part4Essay: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    maxPoints: { type: Type.NUMBER },
                    solution: { type: Type.STRING },
                    rubric: { type: Type.STRING },
                  },
                  required: ['prompt', 'maxPoints', 'solution'],
                },
              },
            },
            required: ['part1Mcq', 'part2TrueFalse', 'part3ShortAnswer', 'part4Essay'],
          },
        },
      });

      const jsonStr = (response.text ?? '').trim();
      if (!jsonStr) {
        throw new Error('EMPTY_AI_RESPONSE');
      }

      res.json({ ok: true, rawExam: JSON.parse(jsonStr) });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ ok: false, error: mapped.message });
    }
  });

  // Mount Vite middleware in dev, or serve static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.get('*', async (req: Request, res: Response, next) => {
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
