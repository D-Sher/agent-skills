export default function AdminStats({
  title,
  items
}: {
  title: string;
  items: Array<{ label: string; value: string }>;
}) {
  return (
    <div className="panel" style={{ border: "1px solid #e2e8f0" }}>
      <h3>{title}</h3>
      <div className="grid">
        {items.map((item, index) => (
          <div key={`${item.label}-${index}`}>
            <div className="muted">{item.label}</div>
            <div style={{ fontSize: 20, fontWeight: 600 }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
