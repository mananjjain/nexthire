export default function BrandLogo({ className = "", compact = false, light = false }) {
  return (
    <img
      className={`brand-logo${compact ? " brand-logo-compact" : ""}${className ? ` ${className}` : ""}`}
      src={light ? "/nexthire-logo-light.svg" : "/nexthire-logo.svg"}
      alt="NextHire"
    />
  );
}
