export function WhatsAppFloat({ whatsapp, message }: { whatsapp: string; message: string }) {
  if (!whatsapp) return null;
  return (
    <a
      className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center text-2xl shadow-[0_10px_26px_rgba(37,211,102,.45)] z-[80] transition hover:scale-[1.08]"
      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noreferrer"
      title="Chat on WhatsApp"
    >
      🟢
    </a>
  );
}
