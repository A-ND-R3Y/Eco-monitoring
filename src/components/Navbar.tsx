import Link from "next/link";

export default function Navbar() {
  return (
    <nav style={{ padding: "10px", background: "#1e293b", color: "white" }}>
      <Link href="/" style={{ marginRight: 15 }}>
        {"\u0413\u043e\u043b\u043e\u0432\u043d\u0430"}
      </Link>
      <Link href="/about" style={{ marginRight: 15 }}>
        {
          "\u041f\u0440\u043e \u043f\u0440\u043e\u0454\u043a\u0442"
        }
      </Link>
      <Link href="/pollutants">
        {
          "\u0417\u0430\u0431\u0440\u0443\u0434\u043d\u044e\u0432\u0430\u0447\u0456"
        }
      </Link>
    </nav>
  );
}
