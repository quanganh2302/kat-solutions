"use client";

import { useState, type FormEvent } from "react";
import { contactEmail } from "@/content/site";
import { emailJs } from "@/lib/emailjs";
import type { Locale } from "@/lib/i18n";

const inputClass = "mt-2 w-full rounded-lg border border-[#868da6] bg-white px-4 py-3 text-lg text-[#1a212d] outline-none placeholder:text-[#6a708d] focus:border-[#806400] focus:ring-2 focus:ring-[#fdda0d]/50";
const copy = {
  vi: { title: "Thông tin liên hệ", name: "Họ và tên", email: "Email", company: "Công ty (không bắt buộc)", topic: "Chủ đề (không bắt buộc)", message: "Nội dung", topicHint: "ERP, Web hoặc Computer Vision", messageHint: "Việc gì đang khiến bạn mất nhiều thời gian?", submit: "Gửi yêu cầu", sending: "Đang gửi…", sent: "Đã gửi. Cảm ơn bạn, chúng tôi sẽ phản hồi qua email.", failed: "Chưa gửi được. Bạn thử lại hoặc gửi thẳng tới", consent: "Bằng việc gửi biểu mẫu, bạn đồng ý để KAT Solutions liên hệ về yêu cầu này.", companyLine: "Công ty", topicLine: "Chủ đề" },
  en: { title: "Contact details", name: "Full name", email: "Email", company: "Company (optional)", topic: "Topic (optional)", message: "Message", topicHint: "ERP, Web, or Computer Vision", messageHint: "What takes up too much of your day?", submit: "Send request", sending: "Sending…", sent: "Sent. Thank you, we will reply by email.", failed: "We could not send this. Please try again or write to", consent: "By submitting this form, you agree that KAT Solutions may contact you about this request.", companyLine: "Company", topicLine: "Topic" },
} as const;

const ContactForm = ({ locale }: { locale: Locale }) => {
  const text = copy[locale];
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!emailJs || status === "sending") return;
    if (data.website) return setStatus("sent"); // Ô bẫy: người thật không thấy ô này, chỉ bot mới điền.
    setStatus("sending");
    // Template EmailJS (dùng chung với portfolio) chỉ có name, email, message nên công ty và chủ đề ghi vào đầu nội dung.
    const message = [data.company && `${text.companyLine}: ${data.company}`, data.topic && `${text.topicLine}: ${data.topic}`, `[KAT Solutions]\n${data.message}`].filter(Boolean).join("\n");
    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service_id: emailJs.serviceId, template_id: emailJs.templateId, user_id: emailJs.publicKey, template_params: { name: data.name, email: data.email, message } }),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("failed"); // Giữ nguyên nội dung khách đã viết để gửi lại.
    }
  };

  return <form onSubmit={submit} className="rounded-2xl border border-[#d8ddea] p-7 lg:p-[47px]">
    <h3 className="display text-xl font-semibold">{text.title}</h3>
    <div className="mt-8 grid gap-6 text-base leading-6 text-[#535a79] sm:grid-cols-2">
      <label>{text.name}<input name="name" required maxLength={100} autoComplete="name" className={inputClass} /></label>
      <label>{text.email}<input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="name@company.com" className={inputClass} /></label>
      <label>{text.company}<input name="company" maxLength={150} autoComplete="organization" className={inputClass} /></label>
      <label>{text.topic}<input name="topic" maxLength={150} placeholder={text.topicHint} className={inputClass} /></label>
      <label className="sm:col-span-2">{text.message}<textarea name="message" required maxLength={5000} rows={7} placeholder={text.messageHint} className={`${inputClass} resize-y`} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
    </div>
    <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
      <button type="submit" disabled={status === "sending"} className="focus-ring inline-flex h-12 cursor-pointer items-center rounded-[5px] bg-[#fdda0d] px-6 text-lg font-medium text-[#161927] transition-colors duration-300 hover:bg-[#ffe54d] disabled:cursor-wait disabled:opacity-60">{status === "sending" ? text.sending : text.submit}</button>
      <p className="max-w-[560px] flex-1 basis-64 text-base leading-6 text-[#6a708d]">{text.consent}</p>
    </div>
    <p role="status" className={`mt-5 text-base font-medium leading-6 empty:hidden ${status === "failed" ? "text-[#b42318]" : "text-[#12704a]"}`}>
      {status === "sent" && text.sent}
      {status === "failed" && <>{text.failed} <a href={`mailto:${contactEmail}`} className="underline">{contactEmail}</a>.</>}
    </p>
  </form>;
};

export default ContactForm;
