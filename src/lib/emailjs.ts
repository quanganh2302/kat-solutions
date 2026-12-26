// Ba mã này vốn công khai (EmailJS gửi từ trình duyệt). Thiếu một mã thì coi như chưa bật biểu mẫu.
// Tên VITE_ dùng chung với portfolio; next.config.ts đưa chúng vào code phía trình duyệt.
const serviceId = process.env.VITE_EMAILJS_SERVICE_ID;
const templateId = process.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = process.env.VITE_EMAILJS_PUBLIC_KEY;

export const emailJs = serviceId && templateId && publicKey ? { serviceId, templateId, publicKey } : null;

// Template dùng chung với portfolio nên chỉ có ba trường này.
export const sendEmail = async (params: { name: string; email: string; message: string }) => {
  if (!emailJs) return false;
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ service_id: emailJs.serviceId, template_id: emailJs.templateId, user_id: emailJs.publicKey, template_params: params }),
  }).catch(() => null);
  return Boolean(response?.ok);
};
