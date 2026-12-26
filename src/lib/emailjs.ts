// Ba mã này vốn công khai (EmailJS gửi từ trình duyệt). Thiếu một mã thì coi như chưa bật biểu mẫu.
// Tên VITE_ dùng chung với portfolio; next.config.ts đưa chúng vào code phía trình duyệt.
const serviceId = process.env.VITE_EMAILJS_SERVICE_ID;
const templateId = process.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = process.env.VITE_EMAILJS_PUBLIC_KEY;

export const emailJs = serviceId && templateId && publicKey ? { serviceId, templateId, publicKey } : null;
