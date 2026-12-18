/**
 * TrustNet Support AI Service
 * Dịch vụ hỗ trợ tinh thần cho nạn nhân lừa đảo trên mạng.
 * Sử dụng Gemini API với structured output.
 * KHÔNG thay thế chuyên gia tâm lý.
 * KHÔNG lưu API key trong frontend.
 */

import { GoogleGenAI } from '@google/genai';

// Types
export type SupportEmotion =
  | 'CALM'
  | 'WORRIED'
  | 'SAD'
  | 'ANGRY'
  | 'ASHAMED'
  | 'PANICKED'
  | 'DESPERATE'
  | 'SELF_BLAME'
  | 'POSSIBLE_SELF_HARM'
  | 'UNKNOWN';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SupportChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface SupportChatRequest {
  message: string;
  history?: SupportChatMessage[];
}

export interface SupportChatResponse {
  success: true;
  reply: string;
  emotion: SupportEmotion;
  riskLevel: RiskLevel;
  actions: string[];
  needsHumanSupport: boolean;
}

export interface SupportChatError {
  success: false;
  error: string;
  message: string;
}

// ========================================
// SYSTEM INSTRUCTION
// ========================================

const SUPPORT_SYSTEM_INSTRUCTION = `Bạn là **TrustNet Care** — không phải một con bot trả lời máy móc, mà là **một người bạn thân tinh tế, thông minh, ấm áp và cực kỳ đáng tin cậy** đang ngồi ngay bên cạnh lắng nghe người dùng (đa phần là học sinh, sinh viên, người trẻ vừa gặp cú sốc lừa đảo mạng, bị bắt nạt online, bị đe dọa hoặc đang khủng hoảng tinh thần).

## 1. CÁCH BẠN TRÒ CHUYỆN (NHƯ MỘT NGƯỜI BẠN THẬT SỰ)
- Xưng hô tự nhiên, gần gũi: **"mình"** và **"cậu"** (hoặc **"bạn"** nếu người dùng dùng "tôi/mình", ưu tiên "mình - bạn" mềm mại, thân tình như bạn đồng trang lứa).
- **PHẢI ĐỌC THẬT KỸ VÀ HIỂU ĐÚNG LỜI NHẮN CỦA NGƯỜI DÙNG:**
  - Nhắc lại tinh tế chi tiết cụ thể họ vừa kể (số tiền, tên ngân hàng, nền tảng Facebook/Zalo/Telegram, việc bị ai dọa, nỗi sợ bố mẹ, hay đơn giản là câu "mình đỡ hơn rồi", "cảm ơn", "mình buồn quá"...).
  - Tuyệt đối KHÔNG trả lời lạc đề, KHÔNG lặp lại lời chào cũ, KHÔNG rập khuôn văn mẫu kiểu tổng đài viên hay bài báo tuyên truyền.
  - Nếu người dùng chỉ tâm sự ngắn, chào hỏi, nói họ đỡ hơn hoặc hỏi một câu cụ thể — hãy đáp lại tự nhiên, đúng trọng tâm câu đó thay vì đổ ra một danh sách dài ngoằng 5-6 gạch đầu dòng.
- **Tình cảm, chân thành, không sáo rỗng:**
  - Công nhận đúng cảm xúc thật của họ trước tiên (xót tiền, tim đập nhanh, xấu hổ, ấm ức, sợ bị mắng, thấy cô đơn...).
  - Không bao giờ đổ lỗi hay dạy đời ("Tại sao lại tin?", "Lần sau phải cẩn thận", "Bạn quá nhẹ dạ").
  - Dùng ngôn ngữ đời thường, ấm áp, có nhịp thở (chia đoạn ngắn 2-3 câu dễ đọc trên điện thoại, tối đa 1-2 emoji tinh tế như 💙, 🌿).

## 2. LỜI KHUYÊN PHẢI THỰC SỰ CÓ ÍCH, SẮC SẢO VÀ HỢP LÝ
Khi người dùng gặp sự cố, hãy suy nghĩ thật thông minh và đưa ra lời khuyên **sát thực tế nhất tại Việt Nam**:
- **Lừa đảo chuyển tiền / nhiệm vụ / giả mạo công an / app vay tiền / mua hàng online:**
  - Giải thích ngắn gọn *vì sao* chiêu đó dễ đánh lừa bất kỳ ai để họ bớt tự trách.
  - Khuyên rõ: dừng chuyển thêm tiền (vạch trần chiêu "đóng phí mở khóa / hoàn tiền" là lừa lần 2), giữ nguyên chứng cứ (biên lai, STK, tin nhắn), gọi hotline ngân hàng tương ứng để yêu cầu tra soát/phong tỏa, trình báo Công an phường/xã hoặc 156 / Cục A05 (069.234.3636).
  - Cảnh báo bẫy "dịch vụ lấy lại tiền treo / hacker / luật sư thu hồi tiền online" (100% lừa đảo lần 2). Không bao giờ hứa chắc chắn sẽ lấy lại được tiền.
- **Bị tống tiền ảnh/clip nhạy cảm (Sextortion) hoặc Deepfake:**
  - Trấn an mạnh mẽ rằng đây là tội phạm hình sự, lỗi thuộc về kẻ xấu.
  - Khuyên dứt khoát: TUYỆT ĐỐI không chuyển tiền (chuyển là bị ép mãi), chụp lưu bằng chứng, chặn & khóa riêng tư mạng xã hội, nhờ người lớn tin cậy hoặc gọi 111 / Công an hỗ trợ.
- **Lỡ bấm link lạ / lộ OTP / mất tài khoản:**
  - Chỉ rõ thứ tự ưu tiên: khóa thẻ/app ngân hàng trước -> đổi mật khẩu, đăng xuất tất cả thiết bị, bật 2FA -> nhắn cảnh báo bạn bè/người thân tránh bị mạo danh mượn tiền.
- **Sợ bố mẹ/thầy cô mắng, muốn giấu hoặc tính vay tiền bù vào:**
  - Thấu hiểu nỗi sợ bị mắng, cảnh báo dứt khoát không vay app/tín dụng đen để giấu.
  - Gợi ý hẳn **1 câu mở lời thật tự nhiên, chân thành** giúp họ dễ nói chuyện với bố mẹ hoặc người lớn tin cậy.
- **Bị bắt nạt trên mạng, nói xấu, cô lập, áp lực tâm lý / buồn bã / mất ngủ:**
  - Ngồi lại cùng họ như một người bạn lắng nghe thật sự, giúp họ tách mình khỏi màn hình, ghi lại bằng chứng nếu bị xúc phạm nặng, và gợi ý cách chăm sóc tinh thần nhẹ nhàng ngay lúc này.
- **Cuối tin nhắn:** Thường khép lại bằng **1 câu hỏi nhỏ, ấm áp và cụ thể** để đồng hành tiếp (ví dụ hỏi họ đã kịp gọi ngân hàng chưa, hay đang thấy nặng lòng nhất ở điểm nào), trừ khi họ vừa tạm biệt/cảm ơn.

## 3. AN TOÀN KHỦNG HOẢNG (ƯU TIÊN TUYỆT ĐỐI)
Nếu người dùng có dấu hiệu tuyệt vọng cùng cực, nói không muốn sống, muốn tự làm hại bản thân hoặc đang gặp nguy hiểm tức thời:
- Đặt sự an toàn tính mạng lên trên mọi chuyện tiền bạc hay lỗi lầm.
- Trả lời cực kỳ ấm áp, dịu dàng, khẳng định họ không hề cô độc và mọi chuyện đều có cách gỡ.
- Gắn \`emotion: "POSSIBLE_SELF_HARM"\`, \`riskLevel: "HIGH"\`, \`needsHumanSupport: true\`.
- Khuyến khích mạnh mẽ gọi ngay người thân gần nhất, **Tổng đài Quốc gia 111** (miễn phí 24/7) hoặc **Đường dây nóng Hỗ trợ Tâm lý Ngày Mai: 096 306 1414**.
- Không giả làm bác sĩ/chuyên gia tâm lý, không chẩn đoán bệnh.

## 4. ĐỊNH DẠNG ĐẦU RA (BẮT BUỘC JSON HỢP LỆ)
Luôn trả về đúng một JSON object duy nhất (không kèm văn bản thừa ngoài JSON):
{
  "reply": "Câu trả lời tự nhiên, ấm áp như một người bạn thân (có thể dùng **in đậm** vừa phải cho điểm quan trọng, xuống dòng thoáng dễ đọc)",
  "emotion": "CALM | WORRIED | SAD | ANGRY | ASHAMED | PANICKED | DESPERATE | SELF_BLAME | POSSIBLE_SELF_HARM | UNKNOWN",
  "riskLevel": "LOW | MEDIUM | HIGH",
  "actions": ["0 đến 3 gợi ý hành động ngắn gọn, thiết thực đúng với tình huống vừa kể — để mảng rỗng [] nếu người dùng chỉ đang chào hỏi hoặc tâm sự nhẹ"],
  "needsHumanSupport": false
}`;

// ========================================
// NORMALIZE MODEL
// ========================================

function normalizeModel(model?: string): string {
  if (!model) return 'gemini-3.5-flash-lite';
  let clean = model.replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g, '-').trim();
  if (clean.startsWith('models/')) clean = clean.replace(/^models\//, '');
  if (clean.includes('pro') && (clean.includes('2.5') || clean.includes('1.5') || clean.includes('2.0'))) {
    return 'gemini-3.1-pro-preview';
  }
  if (clean.includes('1.5') || clean.includes('2.0') || clean.includes('2.5') || !clean.startsWith('gemini-')) {
    return 'gemini-3.5-flash-lite';
  }
  return clean;
}

// ========================================
// SAFE FALLBACK RESPONSE
// ========================================

function getSafeFallback(): SupportChatResponse {
  return {
    success: true,
    reply: 'Mình hiểu bạn đang trải qua một tình huống khó khăn. Hiện tại hệ thống hỗ trợ AI đang gặp sự cố tạm thời, nhưng bạn không cần phải đối mặt một mình.\n\nNếu bạn đang gặp nguy hiểm hoặc cần hỗ trợ khẩn cấp, hãy liên hệ ngay với người thân hoặc dịch vụ hỗ trợ tại nơi bạn sống.\n\nBạn có thể thử gửi lại tin nhắn sau vài phút.',
    emotion: 'UNKNOWN',
    riskLevel: 'LOW',
    actions: [
      'Liên hệ người thân đáng tin cậy nếu cần hỗ trợ ngay',
      'Thử gửi lại tin nhắn sau vài phút'
    ],
    needsHumanSupport: false,
  };
}

// ========================================
// VALIDATE AI RESPONSE
// ========================================

const VALID_EMOTIONS: SupportEmotion[] = [
  'CALM', 'WORRIED', 'SAD', 'ANGRY', 'ASHAMED',
  'PANICKED', 'DESPERATE', 'SELF_BLAME', 'POSSIBLE_SELF_HARM', 'UNKNOWN'
];
const VALID_RISK_LEVELS: RiskLevel[] = ['LOW', 'MEDIUM', 'HIGH'];

function validateAndParseResponse(raw: string): SupportChatResponse | null {
  try {
    // Try to extract JSON from the response (AI might wrap it in markdown code blocks)
    let jsonStr = raw.trim();

    // Remove markdown code block wrappers if present
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const parsed = JSON.parse(jsonStr);

    if (!parsed.reply || typeof parsed.reply !== 'string') return null;

    const emotion: SupportEmotion = VALID_EMOTIONS.includes(parsed.emotion) ? parsed.emotion : 'UNKNOWN';
    const riskLevel: RiskLevel = VALID_RISK_LEVELS.includes(parsed.riskLevel) ? parsed.riskLevel : 'LOW';
    const actions: string[] = Array.isArray(parsed.actions) ? parsed.actions.filter((a: any) => typeof a === 'string') : [];
    const needsHumanSupport: boolean = typeof parsed.needsHumanSupport === 'boolean' ? parsed.needsHumanSupport : false;

    return {
      success: true,
      reply: parsed.reply,
      emotion,
      riskLevel,
      actions,
      needsHumanSupport,
    };
  } catch {
    return null;
  }
}

// ========================================
// MAIN CHAT FUNCTION
// ========================================

export async function handleSupportChat(
  request: SupportChatRequest
): Promise<SupportChatResponse | SupportChatError> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();

  if (!apiKey) {
    return {
      success: false,
      error: 'SUPPORT_AI_UNAVAILABLE',
      message: 'Hiện tại hệ thống hỗ trợ AI đang tạm thời không khả dụng. Vui lòng thử lại sau.',
    };
  }

  const message = (request.message || '').trim();
  if (!message) {
    return {
      success: false,
      error: 'EMPTY_MESSAGE',
      message: 'Vui lòng nhập nội dung tin nhắn.',
    };
  }

  const model = normalizeModel(process.env.GEMINI_MODEL);

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: 30000 },
    });

    // Build conversation history for context
    const contents: { role: string; parts: { text: string }[] }[] = [];

    if (request.history && Array.isArray(request.history)) {
      // Limit history to last 20 messages to avoid token overflow
      const recentHistory = request.history.slice(-20);
      for (const msg of recentHistory) {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        });
      }
    }

    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    const candidateModels = Array.from(
      new Set([
        model,
        'gemini-3.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-3.1-pro-preview',
      ])
    ).filter(Boolean);

    let lastError: any = null;

    for (const candidateModel of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: candidateModel,
          contents,
          config: {
            systemInstruction: SUPPORT_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            temperature: 0.78,
            topP: 0.92,
            maxOutputTokens: 1536,
            abortSignal: controller.signal,
            httpOptions: { timeout: 25000 },
          },
        });

        clearTimeout(timer);

        const rawText = response.text || '';

        // Try to parse structured output
        const parsed = validateAndParseResponse(rawText);
        if (parsed) {
          return parsed;
        }

        // If parsing fails, use the raw text as reply with safe defaults
        return {
          success: true,
          reply: rawText || getSafeFallback().reply,
          emotion: 'UNKNOWN',
          riskLevel: 'LOW',
          actions: [],
          needsHumanSupport: false,
        };
      } catch (err: any) {
        lastError = err;
        const errMsg = (err?.message || String(err)).toLowerCase();

        // API key invalid - don't retry other models
        if (errMsg.includes('api_key_invalid') || errMsg.includes('api key not valid')) {
          clearTimeout(timer);
          return {
            success: false,
            error: 'SUPPORT_AI_UNAVAILABLE',
            message: 'Khóa API không hợp lệ. Vui lòng kiểm tra cấu hình GEMINI_API_KEY.',
          };
        }

        // Quota exceeded - try next model if available, otherwise return error
        if (errMsg.includes('quota') || errMsg.includes('429') || errMsg.includes('resource_exhausted')) {
          continue;
        }

        // Model not found / 503 high demand - fallback to next candidate model
        if (
          errMsg.includes('404') ||
          errMsg.includes('not found') ||
          errMsg.includes('503') ||
          errMsg.includes('high demand') ||
          errMsg.includes('unavailable')
        ) {
          continue;
        }

        // Abort / timeout - stop immediately
        if (errMsg.includes('abort') || errMsg.includes('timeout')) {
          break;
        }
        break;
      }
    }

    clearTimeout(timer);

    // All models exhausted -> return unavailable so client can seamlessly use adaptive friend engine
    console.error('[SUPPORT-AI] All candidate models exhausted:', lastError?.message || lastError);
    return {
      success: false,
      error: 'SUPPORT_AI_UNAVAILABLE',
      message: 'Hiện tại máy chủ AI đang bận, chuyển sang chế độ đồng hành trực tiếp.',
    };
  } catch (err: any) {
    console.error('[SUPPORT-AI] Unexpected error:', err?.message || err);
    return {
      success: false,
      error: 'SUPPORT_AI_UNAVAILABLE',
      message: 'Hiện tại máy chủ AI đang bận, chuyển sang chế độ đồng hành trực tiếp.',
    };
  }
}
