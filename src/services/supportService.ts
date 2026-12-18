/**
 * TrustNet Support Chat - Frontend Service
 * Kết nối frontend với API /api/support-chat
 * KHÔNG lưu API Key. KHÔNG gửi dữ liệu tới bên thứ ba.
 */

export interface SupportMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emotion?: string;
  riskLevel?: string;
  actions?: string[];
  needsHumanSupport?: boolean;
  timestamp: number;
}

export interface SupportChatResult {
  success: boolean;
  reply?: string;
  emotion?: string;
  riskLevel?: string;
  actions?: string[];
  needsHumanSupport?: boolean;
  error?: string;
  message?: string;
}

interface BankInfo {
  name: string;
  hotline: string;
}

function detectBank(text: string): BankInfo | null {
  if (text.includes('vietcombank') || text.includes('vcb')) {
    return { name: 'Vietcombank', hotline: '1900 54 54 13' };
  }
  if (text.includes('techcombank') || text.includes('tcb')) {
    return { name: 'Techcombank', hotline: '1800 588 822' };
  }
  if (/\bmb\b/.test(text) || text.includes('mbbank') || text.includes('mb bank') || text.includes('quân đội')) {
    return { name: 'MB Bank', hotline: '1900 54 54 26' };
  }
  if (text.includes('bidv')) {
    return { name: 'BIDV', hotline: '1900 9247' };
  }
  if (text.includes('agribank') || text.includes('nông nghiệp')) {
    return { name: 'Agribank', hotline: '1900 55 88 18' };
  }
  if (text.includes('vpbank') || text.includes('vp bank')) {
    return { name: 'VPBank', hotline: '1900 54 54 15' };
  }
  if (/\bacb\b/.test(text) || text.includes('á châu')) {
    return { name: 'ACB', hotline: '1900 54 54 86' };
  }
  if (text.includes('tpbank') || text.includes('tiên phong')) {
    return { name: 'TPBank', hotline: '1900 58 58 85' };
  }
  if (text.includes('sacombank')) {
    return { name: 'Sacombank', hotline: '1800 5858 88' };
  }
  if (text.includes('vietinbank') || text.includes('ctg')) {
    return { name: 'VietinBank', hotline: '1900 558 868' };
  }
  if (text.includes('momo')) {
    return { name: 'Ví MoMo', hotline: '1900 54 54 41' };
  }
  if (text.includes('zalopay')) {
    return { name: 'ZaloPay', hotline: '1900 54 54 36' };
  }
  if (text.includes('viettel') || text.includes('viettelpay')) {
    return { name: 'Viettel Money', hotline: '1800 9000' };
  }
  return null;
}

function detectAmount(rawText: string): string | null {
  const amountMatch = rawText.match(
    /(?:mất|lừa|chuyển|vay|đòi|nạp|cọc|được|gửi|chiếm đoạt|tiêu|hết)?\s*(\d+(?:[.,]\d+)?\s*(?:triệu|tr|nghìn|ngàn|k|tỷ|ty|vnd|đ|đồng)|năm\s*triệu|mười\s*triệu|hai\s*mươi\s*triệu|ba\s*mươi\s*triệu|năm\s*mươi\s*triệu|một\s*triệu|hai\s*triệu|ba\s*triệu|bốn\s*triệu|sáu\s*triệu|bảy\s*triệu|tám\s*triệu|chín\s*triệu|vài\s*triệu|mấy\s*chục\s*triệu|vài\s*chục\s*triệu|tiền\s*học\s*phí|tiền\s*tiết\s*kiệm|tiền\s*lương|toàn\s*bộ\s*tiền|tiền\s*ăn)/i
  );
  return amountMatch ? amountMatch[1].trim() : null;
}

function detectPlatform(text: string): string | null {
  if (text.includes('facebook') || /\bfb\b/.test(text) || text.includes('messenger')) return 'Facebook / Messenger';
  if (text.includes('zalo')) return 'Zalo';
  if (text.includes('telegram') || text.includes('tele')) return 'Telegram';
  if (text.includes('tiktok')) return 'TikTok';
  if (text.includes('instagram') || /\big\b/.test(text)) return 'Instagram';
  if (text.includes('shopee') || text.includes('lazada')) return 'sàn thương mại điện tử';
  if (text.includes('game') || text.includes('liên quân') || text.includes('free fire') || text.includes('roblox')) return 'game online';
  return null;
}

export class SupportChatService {
  /**
   * Gửi tin nhắn hỗ trợ tới API server
   */
  static async sendMessage(
    userMessage: string,
    history: SupportMessage[]
  ): Promise<SupportChatResult> {
    try {
      const apiHistory = history
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);

      const response = await fetch('/api/support-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.trim(),
          history: apiHistory,
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      let data: any = {};
      try {
        const rawText = await response.text();
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        // Not JSON
      }

      if (
        response.ok &&
        data.success &&
        data.reply &&
        typeof data.reply === 'string' &&
        data.reply.trim().length > 10
      ) {
        return {
          success: true,
          reply: data.reply,
          emotion: data.emotion,
          riskLevel: data.riskLevel,
          actions: data.actions,
          needsHumanSupport: data.needsHumanSupport,
        };
      }

      return this.generateEmpatheticLocalReply(userMessage, history);
    } catch {
      return this.generateEmpatheticLocalReply(userMessage, history);
    }
  }

  /**
   * Bộ đồng hành tâm lý thông minh & giàu cảm xúc như một người bạn thân
   * - Đọc hiểu sâu nội dung vừa nhắn + ngữ cảnh các lượt trước trong history
   * - Xử lý tinh tế từ lời chào, cảm ơn, áp lực, bắt nạt mạng đến các vụ lừa đảo phức tạp
   */
  static generateEmpatheticLocalReply(
    userMessage: string,
    history: SupportMessage[] = []
  ): SupportChatResult {
    const rawText = userMessage.trim();
    const text = rawText.toLowerCase();

    // Ghi nhớ ngữ cảnh từ toàn bộ lịch sử trò chuyện của người dùng
    const pastUserText = history
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' ');
    const pastUserLower = pastUserText.toLowerCase();
    const userTurnCount = history.filter((m) => m.role === 'user').length;
    const isFirstUserTurn = userTurnCount === 0;

    const currentAmount = detectAmount(rawText);
    const contextAmount = currentAmount || detectAmount(pastUserText);
    const currentBank = detectBank(text);
    const contextBank = currentBank || detectBank(pastUserLower);
    const platform = detectPlatform(text) || detectPlatform(pastUserLower);

    // ========================================================
    // 1. KHỦNG HOẢNG TỰ HẠI / TUYỆT VỌNG CÙNG CỰC (ƯU TIÊN CAO NHẤT)
    // ========================================================
    if (
      text.includes('không muốn sống') ||
      text.includes('chết đi') ||
      text.includes('tự tử') ||
      text.includes('tự làm hại') ||
      text.includes('kết thúc cuộc đời') ||
      text.includes('quá bế tắc') ||
      text.includes('không còn lối thoát') ||
      text.includes('muốn chết') ||
      text.includes('không chịu nổi nữa') ||
      text.includes('sống làm gì nữa')
    ) {
      return {
        success: true,
        reply:
          `Này bạn ơi, dừng lại một chút và nghe mình nói nhé — mình đang ở ngay đây với bạn, và sự an toàn của bạn lúc này là điều quý giá nhất trên đời 💙.\n\n` +
          (contextAmount
            ? `Mình biết mất đi **${contextAmount}** khiến lòng bạn như sụp đổ, nặng trĩu và ngộp thở. `
            : `Mình hiểu nỗi đau và sự bế tắc lúc này đang đè nặng lên bạn nhiều đến mức nào. `) +
          `Nhưng tin mình đi: tiền bạc hay bất kỳ sự cố nào rồi cũng sẽ có cách gỡ dần theo thời gian, còn cuộc đời và sự có mặt của bạn là điều không gì thay thế được.\n\n` +
          `Bạn là người bị hại, không phải người có tội. Xin đừng ở một mình lúc này nhé — hãy hít một hơi thật sâu, uống một ngụm nước ấm và gọi ngay cho người thân gần nhất hoặc bấm gọi **111** / **096 306 1414** để có người thật sự lắng nghe và ở bên bạn ngay bây giờ.`,
        emotion: 'POSSIBLE_SELF_HARM',
        riskLevel: 'HIGH',
        needsHumanSupport: true,
        actions: [
          'Gọi ngay Tổng đài Quốc gia 111 (Miễn phí 24/7) hoặc Đường dây nóng Ngày Mai: 096 306 1414',
          'Nhắn hoặc gọi ngay cho một người thân, bạn thân đang ở gần bạn nhất',
          'Đặt điện thoại xuống vài phút, thở chậm và tuyệt đối không đưa ra quyết định tiêu cực nào'
        ]
      };
    }

    // ========================================================
    // 2. BỊ TỐNG TIỀN ẢNH / CLIP NHẠY CẢM / DEEPFAKE (SEXTORTION)
    // ========================================================
    if (
      text.includes('tống tiền') ||
      text.includes('ảnh nóng') ||
      text.includes('ảnh nhạy cảm') ||
      text.includes('clip') ||
      text.includes('video riêng tư') ||
      text.includes('deepfake') ||
      text.includes('dọa tung') ||
      text.includes('dọa phát tán') ||
      text.includes('dọa gửi cho bạn') ||
      text.includes('dọa gửi cho bố mẹ') ||
      text.includes('đe dọa')
    ) {
      return {
        success: true,
        reply:
          `Hít một hơi thật sâu cùng mình nhé — mình ở đây với bạn, đừng hoảng loạn một mình 💙.\n\n` +
          `Bị đe dọa tung hình ảnh hay tin nhắn riêng tư đáng sợ thật sự, nhưng bạn cần nhớ rõ: kẻ đang đe dọa bạn mới là **tội phạm hình sự**, còn bạn chỉ là nạn nhân bị chúng gài bẫy tâm lý.\n\n` +
          `Ngay lúc này, mình khuyên bạn làm đúng 3 việc này thôi:\n` +
          `1. **Tuyệt đối không chuyển tiền**${currentAmount ? ` (kể cả ${currentAmount} chúng đang đòi)` : ''}. Bọn tống tiền không bao giờ xóa ảnh sau khi nhận tiền đâu — chuyển một lần là chúng sẽ ép thêm mãi.\n` +
          `2. **Chụp lại màn hình** toàn bộ tin nhắn đe dọa, tên tài khoản, số tài khoản ngân hàng của chúng để làm bằng chứng.\n` +
          `3. **Chặn thẳng tay & khóa riêng tư** trang cá nhân (${platform || 'Facebook, Zalo, Instagram'}) để cắt đứt liên lạc, rồi chia sẻ với người lớn tin cậy hoặc gọi **111** để được bảo vệ.\n\n` +
          `Bạn đang ổn không? Kẻ đó đang liên lạc với bạn qua ứng dụng nào và bạn đã lỡ chuyển tiền chưa?`,
        emotion: 'PANICKED',
        riskLevel: 'HIGH',
        needsHumanSupport: true,
        actions: [
          'Tuyệt đối không chuyển tiền hay thương lượng với kẻ tống tiền',
          'Chụp ảnh màn hình toàn bộ tin nhắn đe dọa và thông tin tài khoản kẻ xấu',
          'Chặn kẻ xấu, chuyển mạng xã hội sang chế độ Riêng tư và gọi 111 nếu cần hỗ trợ khẩn'
        ]
      };
    }

    // ========================================================
    // 3. BẮT NẠT TRÊN MẠNG / NÓI XẤU / CÔ LẬP / TUNG TIN ĐỒN
    // ========================================================
    if (
      text.includes('bắt nạt') ||
      text.includes('nói xấu') ||
      text.includes('bôi nhọ') ||
      text.includes('tung tin đồn') ||
      text.includes('cô lập') ||
      text.includes('tẩy chay') ||
      text.includes('chửi trên mạng') ||
      text.includes('bóc phốt') ||
      text.includes('body shaming') ||
      text.includes('mạng xã hội chửi')
    ) {
      return {
        success: true,
        reply:
          `Ôm bạn một cái thật chặt nhé 💙. Bị người khác công kích, nói xấu hay cô lập trên mạng là cảm giác cực kỳ tủi thân và tổn thương — chẳng ai xứng đáng phải chịu điều đó cả.\n\n` +
          `Điều quan trọng nhất lúc này là **đừng cố đôi co hay đọc đi đọc lại những bình luận ác ý đó nữa**. Những người cố tình bắt nạt online thường chỉ mong thấy bạn suy sụp hoặc phản ứng gay gắt để câu tương tác thôi.\n\n` +
          `Nếu được, mình cùng làm nhẹ từng bước nhé:\n` +
          `- **Tạm tắt thông báo hoặc rời màn hình** ít nhất vài tiếng để đầu óc bạn được thở.\n` +
          `- **Chụp lại bằng chứng** các bài đăng/tin nhắn xúc phạm rồi bấm chặn và báo cáo vi phạm trên ${platform || 'nền tảng đó'}.\n` +
          `- **Đừng gồng một mình:** Hãy kể cho một người bạn thân, bố mẹ hoặc thầy cô bạn tin tưởng để có người đứng về phía bạn.\n\n` +
          `Chuyện này đang diễn ra ở lớp học hay với người lạ trên mạng vậy bạn? Cứ tâm sự với mình nếu bạn muốn trút bầu tâm sự nhé.`,
        emotion: 'SAD',
        riskLevel: 'MEDIUM',
        needsHumanSupport: false,
        actions: [
          'Tạm tắt thông báo và không tranh cãi trực diện với tài khoản công kích',
          'Chụp màn hình lưu chứng cứ xúc phạm rồi chặn & báo cáo trên nền tảng',
          'Chia sẻ với người bạn tin tưởng, bố mẹ hoặc giáo viên để không phải chịu đựng một mình'
        ]
      };
    }

    // ========================================================
    // 4. LỜI CẢM ƠN / ĐÃ ĐỠ HƠN / TẠM BIỆT (PHẢN HỒI ĐÚNG NGỮ CẢNH)
    // ========================================================
    if (
      (text.includes('cảm ơn') ||
        text.includes('cám ơn') ||
        text.includes('thank') ||
        text.includes('đỡ hơn') ||
        text.includes('ổn hơn') ||
        text.includes('bình tĩnh hơn') ||
        text.includes('nhẹ lòng') ||
        text.includes('hiểu rồi')) &&
      rawText.length < 100 &&
      !text.includes('nhưng') &&
      !text.includes('vẫn sợ')
    ) {
      return {
        success: true,
        reply:
          `Nghe bạn nói vậy mình cũng thấy nhẹ lòng theo luôn 💙.\n\n` +
          `Bạn đã rất dũng cảm khi bình tĩnh lại và đối diện với chuyện này. Giờ hãy dành chút thời gian nghỉ ngơi, uống một cốc nước ấm hoặc nghe bản nhạc bạn thích để đầu óc dịu xuống thêm nhé.\n\n` +
          `Bất cứ lúc nào thấy lo lại, muốn hỏi thêm bước nào hay chỉ đơn giản là cần một người lắng nghe, cứ quay lại nhắn cho mình — mình luôn ở đây với bạn 🌿.`,
        emotion: 'CALM',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: []
      };
    }

    // ========================================================
    // 5. LỜI CHÀO ĐƠN GIẢN (KHÔNG DỘI VĂN MẪU DÀI)
    // ========================================================
    if (
      /^(chào|xin chào|hello|hi|alo|ê|hey|có ai không|bạn ơi|cậu ơi|ai ơi)[\s!?.~💙]*$/i.test(rawText)
    ) {
      return {
        success: true,
        reply:
          `Chào bạn 💙 Mình ở đây rồi nè!\n\n` +
          `Hôm nay bạn đang gặp chuyện gì khiến lòng nặng trĩu, hay vừa vướng phải sự cố nào trên mạng khiến bạn lo lắng không? Cứ thoải mái kể với mình như nói chuyện với một người bạn thân nhé, mình luôn lắng nghe mà không phán xét gì đâu.`,
        emotion: 'CALM',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: []
      };
    }

    // ========================================================
    // 6. SỢ BỐ MẸ / GIA ĐÌNH / THẦY CÔ BIẾT CHUYỆN
    // ========================================================
    if (
      text.includes('sợ bố mẹ') ||
      text.includes('sợ ba mẹ') ||
      text.includes('bố mẹ mắng') ||
      text.includes('ba mẹ chửi') ||
      text.includes('sợ gia đình') ||
      text.includes('sợ mẹ') ||
      text.includes('sợ bố') ||
      text.includes('sợ thầy cô') ||
      (text.includes('học phí') && (text.includes('sợ') || text.includes('giấu') || text.includes('lo'))) ||
      text.includes('không dám nói')
    ) {
      const moneyMention = contextAmount
        ? ` nhất là khi số tiền đó là **${contextAmount}**`
        : text.includes('học phí')
        ? ` nhất là khi đó là **tiền học phí**`
        : '';

      return {
        success: true,
        reply:
          `Mình hiểu cảm giác thắt ruột khi sợ làm bố mẹ buồn hay bị mắng${moneyMention} 💙. Thật ra bạn sợ như vậy là vì bạn thương gia đình chứ chẳng phải vì bạn hư hỏng gì cả.\n\n` +
          `Nhưng nghe mình khuyên thật lòng này: **đừng giấu một mình và tuyệt đối đừng vay app online hay vay nóng để bù vào** nhé. Rất nhiều bạn vì sợ bố mẹ biết mà dính vào app vay nặng lãi, lúc đó áp lực còn khủng khiếp gấp nhiều lần.\n\n` +
          `Lúc mới nghe, bố mẹ có thể hơi sốc hoặc nóng giận một chút vì quá lo cho bạn, nhưng sau cùng **người thương bạn và bảo vệ bạn nhất vẫn là gia đình**. Nếu chưa biết mở lời thế nào, bạn thử nói đúng một câu chân thành thế này nhé:\n` +
          `*"Bố mẹ ơi, con vừa bị lừa đảo trên mạng. Con đang rất sợ và hối hận, con biết con sai rồi nhưng con cần bố mẹ giúp con xử lý chuyện này trước khi nó tệ hơn..."*\n\n` +
          `Theo bạn thì trong nhà (bố, mẹ, hay anh chị) ai là người bình tĩnh và dễ mở lời trước nhất?`,
        emotion: 'WORRIED',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: [
          'Tuyệt đối không vay tiền qua app online hay tín dụng đen để giấu gia đình',
          'Chọn người dễ tâm sự nhất trong nhà (mẹ, bố hoặc anh/chị) để mở lời trước',
          'Chuẩn bị sẵn ảnh chụp tin nhắn, biên lai để gia đình hiểu bạn là nạn nhân bị gài bẫy'
        ]
      };
    }

    // ========================================================
    // 7. HỎI "CÓ LẤY LẠI ĐƯỢC TIỀN KHÔNG?"
    // ========================================================
    if (
      text.includes('lấy lại được không') ||
      text.includes('lấy lại được tiền') ||
      text.includes('lấy lại tiền') ||
      text.includes('thu hồi tiền') ||
      text.includes('cơ hội lấy lại') ||
      text.includes('hacker lấy lại') ||
      text.includes('luật sư lấy lại') ||
      (text.includes('lấy lại') && text.includes('tiền'))
    ) {
      return {
        success: true,
        reply:
          `Mình trả lời thật lòng với bạn như một người bạn để bạn không bị hy vọng hão rồi lại bị lừa thêm lần nữa nhé 💙.\n\n` +
          `Khả năng lấy lại tiền **phụ thuộc rất lớn vào tốc độ bạn báo ngân hàng và công an**: nếu kịp thời khi tiền chưa kịp tẩu tán qua các tài khoản rác, ngân hàng có thể hỗ trợ tra soát và phối hợp phong tỏa. Mình không dám hứa chắc 100% sẽ thu hồi được ngay, nhưng **trình báo sớm vẫn là con đường đúng và duy nhất**.\n\n` +
          `Chỉ có một điều bạn **phải cực kỳ tỉnh táo**: trên Facebook, TikTok, Google đầy rẫy trang giả mạo "Cục An ninh mạng thu hồi tiền treo", "luật sư/hacker kéo lại tiền bị lừa". **100% bọn đó là lừa đảo lần hai** — cứ đòi chuyển "phí mở cổng" là chặn ngay nhé!\n\n` +
          (contextBank
            ? `Bạn đã gọi thử lên hotline **${contextBank.name} (${contextBank.hotline})** để yêu cầu tra soát giao dịch chưa?`
            : `Bạn chuyển khoản qua ngân hàng nào và cách đây bao lâu rồi, nói mình biết để mình gửi đúng số tổng đài cho bạn nhé?`),
        emotion: 'WORRIED',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: [
          contextBank
            ? `Gọi ngay hotline ${contextBank.name}: ${contextBank.hotline} để yêu cầu tra soát giao dịch`
            : 'Gọi hotline ngân hàng bạn đã dùng để báo giao dịch lừa đảo và xin mã tra soát',
          'Mang sao kê + ảnh chụp tin nhắn ra Công an phường/xã gần nhất trình báo',
          'Tránh xa 100% các bài quảng cáo "thu hồi tiền bị lừa" hay "hacker lấy lại tiền" trên mạng'
        ]
      };
    }

    // ========================================================
    // 8. LỠ NHẬP OTP / CLICK LINK LẠ / BỊ HACK TÀI KHOẢN
    // ========================================================
    if (
      text.includes('otp') ||
      text.includes('link lạ') ||
      text.includes('mã xác thực') ||
      text.includes('mất nick') ||
      text.includes('bị hack') ||
      text.includes('lộ mật khẩu') ||
      text.includes('bị chiếm quyền')
    ) {
      return {
        success: true,
        reply:
          `Bình tĩnh nhé bạn, phát hiện sớm là mình vẫn xử lý kịp! Làm ngay theo đúng thứ tự này cùng mình nha:\n\n` +
          `1. **Bảo vệ tiền trước tiên:** Mở ngay app ngân hàng bấm **Khóa thẻ / Tạm khóa tài khoản**${contextBank ? ` hoặc gọi thẳng **${contextBank.name}: ${contextBank.hotline}**` : ''}. Sau đó đổi mật khẩu app và mã PIN Smart OTP.\n` +
          `2. **Giành lại mạng xã hội:** Vào Cài đặt bảo mật của ${platform || 'Facebook/Zalo/Gmail'} chọn **Đăng xuất tất cả thiết bị**, đổi mật khẩu mới và bật xác thực 2 lớp (2FA).\n` +
          `3. **Nhắn cảnh báo bạn bè:** Đăng một dòng ngắn hoặc nhắn vào nhóm lớp/gia đình bảo nick mình đang gặp sự cố, tuyệt đối đừng ai chuyển tiền nếu thấy tin nhắn hỏi mượn nhé.\n\n` +
          `Bạn kiểm tra thử xem trong tài khoản ngân hàng còn đủ tiền không và đã khóa thẻ kịp chưa?`,
        emotion: 'PANICKED',
        riskLevel: 'MEDIUM',
        needsHumanSupport: false,
        actions: [
          contextBank
            ? `Khóa thẻ trên app hoặc gọi ngay ${contextBank.name}: ${contextBank.hotline}`
            : 'Vào app ngân hàng tạm khóa thẻ ngay và đổi mật khẩu Smart OTP',
          'Đăng xuất khỏi mọi thiết bị lạ, đổi mật khẩu và bật xác thực 2 lớp (2FA)',
          'Nhắn cảnh báo người thân, bạn bè không chuyển tiền nếu nhận tin nhắn mạo danh'
        ]
      };
    }

    // ========================================================
    // 9. LỪA ĐẢO TÌNH CẢM / THAO TÚNG CẢM XÚC QUA MẠNG
    // ========================================================
    if (
      text.includes('lừa tình') ||
      text.includes('quen qua mạng') ||
      text.includes('người yêu mạng') ||
      text.includes('thao túng') ||
      text.includes('lợi dụng tình cảm')
    ) {
      return {
        success: true,
        reply:
          `Mình nghe mà thấy thương bạn thật sự 💙. Bị người mình tin tưởng và đặt tình cảm lợi dụng vừa đau lòng, vừa khiến mình nghi ngờ chính mình.\n\n` +
          `Nhưng hãy nhớ: việc bạn chân thành không bao giờ là sai — sai là ở người cố tình diễn kịch để lợi dụng sự tử tế của bạn. Nếu người đó từng dụ bạn gửi tiền, đầu tư hay gửi ảnh riêng tư, **hãy dừng mọi liên lạc ngay lập tức**, giữ lại ảnh chụp đoạn chat và tuyệt đối đừng tin những lời hứa hẹn quay lại hay "cần tiền lần cuối".\n\n` +
          `Họ đã gây ra tổn thất gì cho bạn chưa (về tiền bạc hay hình ảnh), hay bạn đang thấy quá hụt hẫng về mặt tình cảm? Cứ kể mình nghe nhé.`,
        emotion: 'SAD',
        riskLevel: 'MEDIUM',
        needsHumanSupport: false,
        actions: [
          'Ngừng chuyển tiền và cắt đứt liên lạc ngay nếu có dấu hiệu lợi dụng',
          'Lưu lại toàn bộ tin nhắn, số tài khoản hoặc bằng chứng giao dịch (nếu có)',
          'Cho bản thân thời gian nguôi ngoai và tâm sự với một người bạn đáng tin'
        ]
      };
    }

    // ========================================================
    // 10. MẤT TIỀN / BỊ LỪA CHUYỂN KHOẢN (NHIỀU KỊCH BẢN THỰC TẾ)
    // ========================================================
    if (
      currentAmount ||
      text.includes('mất tiền') ||
      text.includes('bị lừa') ||
      text.includes('chuyển tiền') ||
      text.includes('chuyển khoản') ||
      text.includes('lừa tiền') ||
      text.includes('mất trắng') ||
      text.includes('đặt cọc') ||
      text.includes('nạp tiền')
    ) {
      const displayAmount = currentAmount || contextAmount || 'số tiền vừa rồi';

      let specificNote = '';
      if (
        text.includes('nhiệm vụ') ||
        text.includes('hoa hồng') ||
        text.includes('shopee') ||
        text.includes('tiktok') ||
        text.includes('telegram') ||
        text.includes('cộng tác viên')
      ) {
        specificNote =
          `\n\nChiêu **làm nhiệm vụ / cộng tác viên nhận hoa hồng** này bẫy hàng nghìn người rồi — ban đầu chúng trả vài chục nghìn cho mình tin, rồi đến đơn lớn (${displayAmount}) chúng cố tình báo "sai cú pháp / kẹt lệnh" để dụ nạp thêm. Số dư trên web đó hoàn toàn là số ảo, **dừng nạp ngay từ giây phút này** nhé!`;
      } else if (
        text.includes('công an') ||
        text.includes('lệnh bắt') ||
        text.includes('viện kiểm sát') ||
        text.includes('phạt nguội') ||
        text.includes('rửa tiền')
      ) {
        specificNote =
          `\n\nBạn yên tâm nhé: **Công an và Viện kiểm sát không bao giờ gọi video hay yêu cầu chuyển tiền để "xác minh trong sạch"**. Bọn chúng dàn dựng kịch bản cực kỳ tinh vi để làm nạn nhân sợ mà làm theo thôi.`;
      } else if (text.includes('vay') || text.includes('app vay') || text.includes('giải ngân')) {
        specificNote =
          `\n\nKhông có ngân hàng hay tổ chức vay hợp pháp nào bắt đóng tiền trước để "mở khóa khoản vay" hay "chứng minh thu nhập" cả — bạn **tuyệt đối đừng đóng thêm đồng nào** dù chúng có dọa kiện hay nợ xấu nhé.`;
      } else if (
        text.includes('mua hàng') ||
        text.includes('đặt cọc') ||
        text.includes('phòng trọ') ||
        text.includes('vé') ||
        text.includes('acc') ||
        text.includes('nick game')
      ) {
        specificNote =
          `\n\nChiêu nhận tiền cọc / bán đồ giá rẻ rồi chặn hoặc đòi thêm phí bảo hiểm rất hay gặp trên ${platform || 'mạng xã hội'}. Đừng chuyển thêm bất kỳ khoản nào nữa nhé.`;
      }

      const bankLine = contextBank
        ? `- Gọi ngay hotline **${contextBank.name}: ${contextBank.hotline}** báo giao dịch lừa đảo để xin tra soát và hướng dẫn phong tỏa.`
        : `- Gọi ngay hotline ngân hàng bạn vừa dùng chuyển khoản để báo giao dịch gian lận và xin mã tra soát.`;

      return {
        success: true,
        reply:
          `Mình thương bạn lắm 💙. Tự dưng mất **${displayAmount}** ai mà chẳng xót ruột, run tay và bàng hoàng — cảm giác đó hoàn toàn bình thường thôi, đừng tự trách mình nhé.\n\n` +
          `Bọn lừa đảo làm việc theo cả đường dây có kịch bản tâm lý sẵn, nên chuyện này không hề nói lên bạn kém cỏi chút nào.` +
          specificNote +
          `\n\nBây giờ mình cùng xử lý gọn 3 việc quan trọng nhất trước:\n` +
          `- **Dừng chuyển thêm 100%:** Kể cả chúng dỗ "đóng thêm phí để rút lại ${displayAmount}" hay có người nhắn nhận "lấy lại tiền giúp" — tất cả đều là bẫy lần hai.\n` +
          `- **Chụp lưu bằng chứng:** Biên lai chuyển khoản, số tài khoản người nhận và đoạn chat với kẻ gian.\n` +
          `${bankLine}\n\n` +
          (contextBank
            ? `Bạn đã kịp chụp lại biên lai và gọi cho ${contextBank.name} chưa? Nếu đang thấy rối hay sợ người nhà biết thì cứ nói mình nghe nha.`
            : `Bạn chuyển khoản qua ngân hàng nào vậy, nói mình biết để mình tra đúng số hotline giúp bạn gọi ngay nhé?`),
        emotion: 'WORRIED',
        riskLevel: 'MEDIUM',
        needsHumanSupport: false,
        actions: [
          `Tuyệt đối không chuyển thêm tiền với bất kỳ lý do nào để "lấy lại ${displayAmount}"`,
          contextBank
            ? `Gọi hotline ${contextBank.name}: ${contextBank.hotline} yêu cầu tra soát khẩn cấp`
            : 'Gọi hotline ngân hàng bạn đã chuyển khoản để báo giao dịch lừa đảo',
          'Chụp lưu biên lai, số tài khoản kẻ gian và gọi 156 hoặc trình báo Công an gần nhất'
        ]
      };
    }

    // ========================================================
    // 11. TỰ TRÁCH BẢN THÂN / XẤU HỔ / HỐI HẬN
    // ========================================================
    if (
      text.includes('tự trách') ||
      text.includes('ngu ngốc') ||
      text.includes('ngu quá') ||
      text.includes('xấu hổ') ||
      text.includes('tại sao lại tin') ||
      text.includes('hối hận') ||
      text.includes('dại dột') ||
      text.includes('quá tin người') ||
      text.includes('sao mình lại') ||
      text.includes('tự dằn vặt')
    ) {
      return {
        success: true,
        reply:
          `Nghe mình nói nè: **bạn KHÔNG hề ngu ngốc đâu** 💙.\n\n` +
          `Bạn tin người vì bạn là người tử tế và sống thật lòng, còn kẻ lừa đảo thì dành cả ngày chỉ để tập diễn kịch và đánh vào đúng lúc mình đang vội hoặc đang lo. Ngay cả nhiều người lớn, bác sĩ hay kỹ sư cũng từng sập bẫy của chúng mà.\n\n` +
          `Cứ cho phép mình buồn một chút, nhưng đừng mắng bản thân nữa nhé — lúc này bạn cần sự dịu dàng từ chính mình hơn là những lời tự dằn vặt. Mình cùng hít một hơi sâu rồi tính tiếp bước nhẹ nhàng nhất bây giờ nha: bạn đang muốn giải quyết chuyện gì trước tiên?`,
        emotion: 'SELF_BLAME',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: [
          'Ngừng tự trách mình — lỗi hoàn toàn nằm ở kẻ cố tình lừa đảo',
          'Thử bài tập thở 4-7-8 ở phía trên 1 phút để nhịp tim dịu lại',
          'Chọn 1 việc nhỏ, thực tế nhất để làm ngay lúc này cùng mình'
        ]
      };
    }

    // ========================================================
    // 12. CĂNG THẲNG / BUỒN / KHÓC / MẤT NGỦ / MUỐN BÌNH TĨNH LẠI
    // ========================================================
    if (
      text.includes('bình tĩnh') ||
      text.includes('rối bời') ||
      text.includes('tim đập') ||
      text.includes('lo âu') ||
      text.includes('khóc') ||
      text.includes('buồn quá') ||
      text.includes('mệt mỏi') ||
      text.includes('áp lực') ||
      text.includes('stress') ||
      text.includes('cô đơn') ||
      text.includes('mất ngủ') ||
      text.includes('hoảng')
    ) {
      return {
        success: true,
        reply:
          `Nào, mình ngồi đây cùng bạn một chút nhé 💙. Bạn không cần phải vội giải quyết hết mọi thứ ngay trong giây phút này đâu.\n\n` +
          `Ngay bây giờ, bạn thử thả lỏng hai vai xuống, uống một ngụm nước mát và thở chậm cùng mình 3 nhịp nhé: **hít vào nhẹ nhàng 4 giây – giữ nhẹ 7 giây – thở ra thật chậm 8 giây** (bạn có thể bấm nút **Bài tập thở thư giãn 4-7-8** ở ngay phía trên cho dễ theo nhịp).\n\n` +
          `Khi nào thấy tim đập chậm lại một chút rồi, kể mình nghe điều gì đang làm bạn nặng lòng nhất hôm nay nhé — mình nghe hết 🌿.`,
        emotion: 'SAD',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: [
          'Thả lỏng vai, uống một ngụm nước và thở chậm theo nhịp 4-7-8',
          'Tạm rời khỏi màn hình điện thoại vài phút nếu thấy quá ngột ngạt',
          'Kể ra từng chút một điều đang làm bạn lo nhất để nhẹ lòng hơn'
        ]
      };
    }

    // ========================================================
    // 13. TIẾP NỐI HỘI THOẠI DỰA TRÊN NGỮ CẢNH ĐÃ KỂ (MULTI-TURN)
    // ========================================================
    if (!isFirstUserTurn) {
      if (currentBank) {
        return {
          success: true,
          reply:
            `Mình nắm được rồi — bạn dùng **${currentBank.name}** đúng không?\n\n` +
            `Bạn gọi ngay lên tổng đài 24/7 của **${currentBank.name}** theo số **${currentBank.hotline}** nhé. Khi gặp tổng đài viên, bạn nói ngắn gọn thôi:\n` +
            `*"Em vừa bị lừa đảo chuyển khoản${contextAmount ? ` số tiền ${contextAmount}` : ''}, nhờ anh/chị hỗ trợ lập yêu cầu tra soát giao dịch gian lận và hướng dẫn giúp em thủ tục trình báo để phong tỏa tài khoản nhận."*\n\n` +
            `Nhớ ghi lại **mã số tra soát** mà ngân hàng cấp để kẹp cùng ảnh chụp tin nhắn khi ra Công an phường/xã trình báo nhé. Bạn gọi thử rồi có gì khó cứ nhắn lại mình ngay nha 💙.`,
          emotion: 'CALM',
          riskLevel: 'LOW',
          needsHumanSupport: false,
          actions: [
            `Gọi ngay hotline ${currentBank.name}: ${currentBank.hotline}`,
            'Ghi lại mã tra soát giao dịch từ tổng đài viên',
            'Lưu đầy đủ biên lai + tin nhắn để nộp cơ quan Công an'
          ]
        };
      }

      if (text.includes('làm sao') || text.includes('làm gì') || text.includes('cách nào') || text.includes('có sao không')) {
        return {
          success: true,
          reply:
            `Mình hiểu lúc này đầu óc bạn đang rối nên thấy mọi thứ cứ chồng chất lên nhau 💙.\n\n` +
            `Đừng lo, mình tách ra đúng **2 việc ưu tiên nhất** để bạn không bị ngợp:\n` +
            `1. **Chặn thiệt hại ngay:** Không chuyển thêm tiền, không bấm thêm link lạ và chụp lưu hết tin nhắn/biên lai hiện có.\n` +
            `2. **Tìm người đồng hành thực tế:** ` +
            (contextBank
              ? `Gọi **${contextBank.name} (${contextBank.hotline})** nếu liên quan chuyển khoản, `
              : `Gọi hotline ngân hàng nếu đã chuyển tiền, `) +
            `và chia sẻ với một người lớn đáng tin cậy hoặc gọi tổng đài miễn phí **111** nếu cần hỗ trợ trực tiếp.\n\n` +
            `Bạn đang vướng nhất ở bước nào trong hai bước trên, nói rõ hơn cho mình gỡ cùng bạn nhé?`,
          emotion: 'WORRIED',
          riskLevel: 'LOW',
          needsHumanSupport: false,
          actions: [
            'Giữ nguyên chứng cứ (ảnh chụp màn hình, biên lai) và không chuyển thêm tiền',
            'Liên hệ ngân hàng / người thân tin cậy hoặc gọi 111 để được hỗ trợ trực tiếp'
          ]
        };
      }

      return {
        success: true,
        reply:
          `Mình đọc kỹ những gì bạn vừa kể rồi 💙. Nghe bạn chia sẻ thêm, mình càng hiểu bạn đang cố gắng giữ bình tĩnh giữa một chuyện rất áp lực.\n\n` +
          `Ở đây không có gì phải vội hay ngại cả — bạn cứ nói thật với mình xem ngay lúc này điều khiến bạn **lo hoặc đau đầu nhất** là gì (chuyện tiền bạc/ngân hàng, chuyện bảo mật tài khoản, hay cách nói với người thân)? Mình sẽ gợi ý hướng gỡ sát nhất với tình huống của bạn nhé.`,
        emotion: 'CALM',
        riskLevel: 'LOW',
        needsHumanSupport: false,
        actions: []
      };
    }

    // ========================================================
    // 14. TÂM SỰ MỞ ĐẦU TỔNG QUÁT (ẤM ÁP, TỰ NHIÊN NHƯ BẠN THÂN)
    // ========================================================
    return {
      success: true,
      reply:
        `Cảm ơn bạn đã tin tưởng mở lòng với mình 💙.\n\n` +
        `Mình đang lắng nghe bạn rất kỹ đây. Dù chuyện bạn vừa gặp là rắc rối trên mạng, áp lực từ mọi người xung quanh hay một nỗi lo chưa biết kể cùng ai, ở đây hoàn toàn không có ai phán xét bạn cả.\n\n` +
        `Bạn kể rõ hơn một chút cho mình nghe nhé — chuyện gì vừa xảy ra và hiện tại bạn đang cảm thấy thế nào? Mình sẽ ngồi đây gỡ rối từng bước cùng bạn 🌿.`,
      emotion: 'CALM',
      riskLevel: 'LOW',
      needsHumanSupport: false,
      actions: []
    };
  }

  /**
   * Tạo ID duy nhất cho message
   */
  static generateId(): string {
    return `msg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  }
}
