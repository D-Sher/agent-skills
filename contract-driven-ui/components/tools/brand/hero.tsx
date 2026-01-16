export default function BrandHero({
  headline,
  subheadline,
  ctaLabel,
  ctaUrl
}: {
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaUrl: string;
}) {
  return (
    <div className="panel" style={{ background: "#0f172a", color: "white" }}>
      <h3>{headline}</h3>
      <p>{subheadline}</p>
      <a
        href={ctaUrl}
        style={{
          display: "inline-block",
          marginTop: 12,
          padding: "8px 16px",
          borderRadius: 999,
          background: "#38bdf8",
          color: "#0f172a",
          fontWeight: 600
        }}
      >
        {ctaLabel}
      </a>
    </div>
  );
}
