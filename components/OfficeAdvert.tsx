import { Logo } from "@/components/Logo";

export function OfficeAdvert({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const tel = phone.replace(/[^\d+]/g, "");
  const wa = whatsapp.replace(/[^\d]/g, "");
  return (
    <aside className="office-advert">
      <div className="office-advert-brand">
        <Logo />
      </div>
      <div className="office-advert-copy">
        <p className="eyebrow">Need help with your CV or your next interview?</p>
        <h2>Talk to Talent Crafters.</h2>
        <p>Our recruitment team can help you prepare, polish your CV and find the right opportunity.</p>
      </div>
      <div className="office-advert-actions">
        {phone ? (
          <a className="office-phone" href={`tel:${tel}`}>
            <span>Call our office</span>
            <b>{phone}</b>
          </a>
        ) : null}
        {wa ? (
          <a className="btn ghost" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
            WhatsApp {whatsapp}
          </a>
        ) : null}
      </div>
    </aside>
  );
}
