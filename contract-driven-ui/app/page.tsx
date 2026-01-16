import Link from "next/link";

export default function HomePage() {
  return (
    <div className="panel">
      <h1>Contract-Driven UI MVP</h1>
      <p className="muted">
        Quick links to demo routes and the editor.
      </p>
      <div className="grid">
        <Link href="/customer-a">Go to /customer-a</Link>
        <Link href="/customer-a/admin">Go to /customer-a/admin</Link>
        <Link href="/editor">Open Editor</Link>
      </div>
    </div>
  );
}
