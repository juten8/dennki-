import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Pinned server-side destination email (never accepted from client body)
const DEFAULT_RECIPIENT_EMAIL = 's.watanabe@p2cmx.com';
const STAFF_CONTACT_LABEL = 'ガイアプランニング（担当：鮎沢）';
const HOST_ORGANIZATION = 'Ｙ2Cサポート協同組合';

const ALLOWED_SERVICES: Record<string, string> = {
  electricity_high: '高圧電力（工場・大型施設・ビル）',
  electricity_low: '低圧電力（店舗・事業所・個人）',
  cashless: '店舗キャッシュレス決済導入',
  telecom: '通信・スマホ特別還元',
};

const ALLOWED_CONTACT_METHODS = new Set([
  'お電話',
  'メール',
  '対面',
  'オンライン（Google Meet）',
]);

const ALLOWED_TIME_SLOTS = new Set([
  '午前中（9:00〜12:00）',
  '12:00〜14:00',
  '14:00〜16:00',
  '16:00〜18:00',
  '18:00以降',
  '終日いつでも可',
]);

// Simple in-memory per-IP rate limiting (max 8 requests per 10 minutes)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 8;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function sanitizeLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLength);
}

function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRecipientEmail(): string {
  const configured = process.env.INQUIRY_RECIPIENT_EMAIL?.trim();
  if (configured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured)) {
    return configured;
  }
  return DEFAULT_RECIPIENT_EMAIL;
}

function hasSmtpConfig(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function hasResendConfig(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function generateReferenceId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `GP-${y}${m}${d}-${rand}`;
}

interface ValidatedInquiry {
  targetServices: string[];
  companyName: string;
  representativeName: string;
  address: string;
  facilityName: string;
  companyUrl: string;
  contactName: string;
  contactKana: string;
  department: string;
  phone: string;
  email: string;
  preferredContactMethod: string;
  preferredTimeSlot: string;
  billStatus: 'あり' | 'なし';
  notes: string;
}

function buildEmailBodies(
  inquiry: ValidatedInquiry,
  referenceId: string,
  submittedAt: string
): { subject: string; text: string; html: string } {
  const servicesLabel = inquiry.targetServices
    .map((key) => ALLOWED_SERVICES[key] ?? key)
    .join(' / ');

  const subject = `【新規申請・試算依頼】${inquiry.companyName}（${referenceId}）`;

  const lines = [
    `事業資金直接口座還元 推進事務局 申請フォームより新規お問い合わせが届きました。`,
    ``,
    `■ 受付情報`,
    `受付番号：${referenceId}`,
    `受付日時：${submittedAt}`,
    `担当窓口：${STAFF_CONTACT_LABEL}`,
    `対象サービス：${servicesLabel}`,
    ``,
    `■ ① ご紹介企業情報`,
    `企業名 / 屋号：${inquiry.companyName}`,
    `代表者名：${inquiry.representativeName}`,
    `所在地住所：${inquiry.address}`,
    `高圧利用施設名 / 対象施設：${inquiry.facilityName}`,
    `企業URL：${inquiry.companyUrl || '（未入力）'}`,
    ``,
    `■ ② ご担当者情報`,
    `担当者名：${inquiry.contactName}`,
    `担当者名（フリガナ）：${inquiry.contactKana}`,
    `部署名：${inquiry.department || '（未入力）'}`,
    `連絡先電話番号：${inquiry.phone}`,
    `連絡先メールアドレス：${inquiry.email}`,
    ``,
    `■ ③ ご希望の連絡条件`,
    `ご希望の連絡方法：${inquiry.preferredContactMethod}`,
    `ご希望の連絡時間帯：${inquiry.preferredTimeSlot}`,
    ``,
    `■ ④ 明細状況・申し送り事項`,
    `電気利用量明細添付の有無：${inquiry.billStatus}`,
    `申し送り事項：`,
    inquiry.notes || '（なし）',
    ``,
    `---`,
    `※このメールにそのまま返信すると、申請者（${inquiry.email}）宛てに返信できます。`,
  ];

  const rows: Array<[string, string]> = [
    ['受付番号', referenceId],
    ['受付日時', submittedAt],
    ['担当窓口', STAFF_CONTACT_LABEL],
    ['対象サービス', servicesLabel],
    ['企業名 / 屋号', inquiry.companyName],
    ['代表者名', inquiry.representativeName],
    ['所在地住所', inquiry.address],
    ['高圧利用施設名 / 対象施設', inquiry.facilityName],
    ['企業URL', inquiry.companyUrl || '（未入力）'],
    ['担当者名', `${inquiry.contactName}（${inquiry.contactKana}）`],
    ['部署名', inquiry.department || '（未入力）'],
    ['連絡先電話番号', inquiry.phone],
    ['連絡先メールアドレス', inquiry.email],
    ['ご希望の連絡方法', inquiry.preferredContactMethod],
    ['ご希望の連絡時間帯', inquiry.preferredTimeSlot],
    ['電気利用量明細の有無', inquiry.billStatus],
    ['申し送り事項', inquiry.notes || '（なし）'],
  ];

  const tableRowsHtml = rows
    .map(
      ([label, val]) => `
        <tr>
          <th style="text-align:left;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;width:220px;font-size:13px;color:#334155;vertical-align:top;">${escapeHtml(label)}</th>
          <td style="padding:10px 12px;border:1px solid #e2e8f0;font-size:13px;color:#0f172a;white-space:pre-wrap;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:'Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,sans-serif;max-width:680px;margin:0 auto;color:#0f172a;">
      <div style="background:#0f1d3a;color:#ffffff;padding:18px 22px;border-radius:8px 8px 0 0;">
        <div style="font-size:12px;color:#fcd34d;font-weight:700;">事業資金直接口座還元 推進事務局</div>
        <div style="font-size:18px;font-weight:700;margin-top:4px;">新規試算・特別還元 申請通知</div>
      </div>
      <div style="padding:20px 22px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;background:#ffffff;">
        <p style="font-size:13px;line-height:1.7;margin:0 0 16px;">
          Webフォームより新規のご申請を受信しました。このメールにそのまま返信いただくと、申請者様（${escapeHtml(inquiry.email)}）へ返信できます。
        </p>
        <table style="width:100%;border-collapse:collapse;">
          ${tableRowsHtml}
        </table>
      </div>
    </div>
  `;

  return { subject, text: lines.join('\n'), html };
}

function buildAutoReplyBodies(
  inquiry: ValidatedInquiry,
  referenceId: string,
  submittedAt: string
): { subject: string; text: string } {
  const servicesLabel = inquiry.targetServices
    .map((key) => ALLOWED_SERVICES[key] ?? key)
    .join(' / ');

  const subject = `【受付完了】事業資金直接口座還元 試算・登録フォーム（${referenceId}）`;
  const text = [
    `${inquiry.companyName}`,
    `${inquiry.contactName} 様`,
    ``,
    `このたびは事業資金直接口座還元 推進事務局へご申請いただき、誠にありがとうございます。`,
    `以下の内容にて受付を完了いたしました。`,
    ``,
    `受付番号：${referenceId}`,
    `受付日時：${submittedAt}`,
    `対象サービス：${servicesLabel}`,
    `ご希望の連絡方法：${inquiry.preferredContactMethod}`,
    `ご希望の連絡時間帯：${inquiry.preferredTimeSlot}`,
    `電気利用量明細：${inquiry.billStatus}`,
    ``,
    `担当窓口：${STAFF_CONTACT_LABEL} および提携担当会社より、ご希望の連絡方法・時間帯に合わせて順次ご連絡いたします。`,
    ``,
    `----------------------------------------`,
    `事業資金直接口座還元 推進事務局`,
    `担当窓口：${STAFF_CONTACT_LABEL}`,
    `運営・受付窓口：${HOST_ORGANIZATION}`,
    `----------------------------------------`,
  ].join('\n');

  return { subject, text };
}

async function sendViaSmtp(
  recipient: string,
  inquiry: ValidatedInquiry,
  referenceId: string,
  submittedAt: string
): Promise<{ autoReplySent: boolean }> {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!.trim();
  const fromAddress = process.env.SMTP_FROM?.trim() || user;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure,
    auth: { user, pass },
  });

  const adminMail = buildEmailBodies(inquiry, referenceId, submittedAt);

  // 1. Send to business recipient s.watanabe@p2cmx.com with Reply-To set to applicant
  await transporter.sendMail({
    from: fromAddress,
    to: recipient,
    replyTo: inquiry.email,
    subject: adminMail.subject,
    text: adminMail.text,
    html: adminMail.html,
  });

  // 2. Send confirmation copy to applicant (non-fatal if blocked)
  let autoReplySent = false;
  try {
    const autoReply = buildAutoReplyBodies(inquiry, referenceId, submittedAt);
    await transporter.sendMail({
      from: fromAddress,
      to: inquiry.email,
      subject: autoReply.subject,
      text: autoReply.text,
    });
    autoReplySent = true;
  } catch {
    autoReplySent = false;
  }

  return { autoReplySent };
}

async function sendViaResend(
  recipient: string,
  inquiry: ValidatedInquiry,
  referenceId: string,
  submittedAt: string
): Promise<{ autoReplySent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY!.trim();
  const fromAddress = process.env.SMTP_FROM?.trim() || 'onboarding@resend.dev';
  const adminMail = buildEmailBodies(inquiry, referenceId, submittedAt);

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [recipient],
      reply_to: inquiry.email,
      subject: adminMail.subject,
      text: adminMail.text,
      html: adminMail.html,
    }),
  });

  if (!response.ok) {
    throw new Error('Resend delivery failed');
  }

  let autoReplySent = false;
  if (fromAddress !== 'onboarding@resend.dev') {
    try {
      const autoReply = buildAutoReplyBodies(inquiry, referenceId, submittedAt);
      const replyRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [inquiry.email],
          subject: autoReply.subject,
          text: autoReply.text,
        }),
      });
      autoReplySent = replyRes.ok;
    } catch {
      autoReplySent = false;
    }
  }

  return { autoReplySent };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Public status endpoint (never exposes recipient email or secrets)
  app.get('/api/mail-status', (_req: Request, res: Response) => {
    res.json({
      serverDeliveryEnabled: hasSmtpConfig() || hasResendConfig(),
    });
  });

  // Inquiry submission endpoint
  app.post('/api/inquiries', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: '短時間に送信が集中しています。しばらく時間をおいて再度お試しください。',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ ok: false, error: '送信データの形式が正しくありません。' });
      return;
    }

    // Honeypot anti-bot field
    if (typeof body.websiteTrap === 'string' && body.websiteTrap.trim().length > 0) {
      res.status(400).json({ ok: false, error: '不正な送信が検出されました。' });
      return;
    }

    const rawServices = Array.isArray(body.targetServices) ? body.targetServices : [];
    const targetServices = rawServices.filter(
      (s): s is string => typeof s === 'string' && Object.prototype.hasOwnProperty.call(ALLOWED_SERVICES, s)
    );
    if (targetServices.length === 0) {
      res.status(400).json({ ok: false, error: 'ご相談対象サービスを1つ以上選択してください。' });
      return;
    }

    const companyName = sanitizeLine(body.companyName, 120);
    const representativeName = sanitizeLine(body.representativeName, 80);
    const address = sanitizeLine(body.address, 200);
    const facilityName = sanitizeLine(body.facilityName, 120);
    const companyUrl = sanitizeLine(body.companyUrl, 240);
    const contactName = sanitizeLine(body.contactName, 80);
    const contactKana = sanitizeLine(body.contactKana, 80);
    const department = sanitizeLine(body.department, 80);
    const phone = sanitizeLine(body.phone, 24);
    const email = sanitizeLine(body.email, 160);
    const preferredContactMethod = sanitizeLine(body.preferredContactMethod, 60);
    const preferredTimeSlot = sanitizeLine(body.preferredTimeSlot, 60);
    const billStatus = body.billStatus === 'あり' || body.billStatus === 'なし' ? body.billStatus : '';
    const notes = sanitizeMultiline(body.notes, 1500);
    const privacyAgreed = body.privacyAgreed === true;

    if (!companyName || !representativeName || !address || !facilityName) {
      res.status(400).json({ ok: false, error: '企業情報・利用施設名の必須項目をご入力ください。' });
      return;
    }

    if (companyUrl) {
      try {
        const parsed = new URL(companyUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          res.status(400).json({ ok: false, error: '企業URLは http:// または https:// でご入力ください。' });
          return;
        }
      } catch {
        res.status(400).json({ ok: false, error: '企業URLの形式が正しくありません。' });
        return;
      }
    }

    if (!contactName || !contactKana) {
      res.status(400).json({ ok: false, error: 'ご担当者名とフリガナをご入力ください。' });
      return;
    }

    if (!/^[0-9]{2,4}-[0-9]{2,4}-[0-9]{3,4}$/.test(phone)) {
      res.status(400).json({ ok: false, error: '電話番号は半角ハイフンありの形式でご入力ください。' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ ok: false, error: '正しいメールアドレスの形式でご入力ください。' });
      return;
    }

    if (!ALLOWED_CONTACT_METHODS.has(preferredContactMethod) || !ALLOWED_TIME_SLOTS.has(preferredTimeSlot)) {
      res.status(400).json({ ok: false, error: 'ご希望の連絡方法・時間帯を選択してください。' });
      return;
    }

    if (!billStatus) {
      res.status(400).json({ ok: false, error: '電気利用量明細添付の有無を選択してください。' });
      return;
    }

    if (!privacyAgreed) {
      res.status(400).json({ ok: false, error: '個人情報の取り扱い規約への同意が必要です。' });
      return;
    }

    const inquiry: ValidatedInquiry = {
      targetServices,
      companyName,
      representativeName,
      address,
      facilityName,
      companyUrl,
      contactName,
      contactKana,
      department,
      phone,
      email,
      preferredContactMethod,
      preferredTimeSlot,
      billStatus,
      notes,
    };

    const recipient = getRecipientEmail();
    const referenceId = generateReferenceId();
    const submittedAt = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });

    if (!hasSmtpConfig() && !hasResendConfig()) {
      res.status(503).json({
        ok: false,
        error: '現在メール送信機能の準備中です。管理者によるメール送信設定（SMTPまたはResend）の完了後に送信可能となります。',
      });
      return;
    }

    try {
      const result = hasSmtpConfig()
        ? await sendViaSmtp(recipient, inquiry, referenceId, submittedAt)
        : await sendViaResend(recipient, inquiry, referenceId, submittedAt);

      res.json({
        ok: true,
        delivered: true,
        referenceId,
        submittedAt,
        autoReplySent: result.autoReplySent,
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: '送信処理中にエラーが発生しました。しばらく時間をおいて再度お試しください。',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
