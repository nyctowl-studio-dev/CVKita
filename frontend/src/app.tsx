import { useEffect, useState } from 'preact/hooks';

interface HelloResponse {
  message: string;
  status: string;
}

export function App() {
  const [data, setData] = useState<HelloResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/hello')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: HelloResponse) => setData(json))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>CVKita — Hello World</h1>
      {error && <p style={{ color: 'red' }}>Gagal terhubung ke backend: {error}</p>}
      {data ? (
        <p>
          <strong>{data.message}</strong> (status: {data.status})
        </p>
      ) : (
        !error && <p>Menghubungkan ke backend...</p>
      )}
    </main>
  );
}
