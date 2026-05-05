import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ padding: 32 }}>
      <h1>404: Сторінку не знайдено</h1>
      <p>
        Запитану сторінку не вдалося знайти. Можливо, адресу
        змінено або ресурс більше не доступний.
      </p>
      <Link href="/">Повернутися на головну</Link>
    </div>
  );
}
