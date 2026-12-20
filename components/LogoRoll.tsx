import { Logo } from "@/components/Logo";

/** Talent Crafters logos rolling behind the interview phone. */
export function LogoRoll() {
  const logos = Array.from({ length: 8 }, (_, index) => (
    <span key={index} className="logo-roll-item">
      <Logo tagline={false} />
    </span>
  ));
  return (
    <div className="logo-roll" aria-hidden="true">
      <div className="logo-roll-track">{logos}</div>
      <div className="logo-roll-track reverse">{logos}</div>
      <div className="logo-roll-track">{logos}</div>
    </div>
  );
}
