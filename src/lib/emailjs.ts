// Ba mã này vốn công khai (EmailJS gửi từ trình duyệt). Thiếu một mã thì coi như chưa bật biểu mẫu.
const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

export const emailJs = serviceId && templateId && publicKey ? { serviceId, templateId, publicKey } : null;
