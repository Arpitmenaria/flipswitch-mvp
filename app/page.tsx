import Link from "next/link";

export default function Home() {
  return (
    <div className="card">
      <h1>Welcome to FlipSwitch</h1>
      <p>Go to the dashboard to manage flags.</p>
      <Link href="/dashboard/flags" className="btn" style={{display:'inline-block', marginTop:12}}>Open Dashboard</Link>
    </div>
  );
}
