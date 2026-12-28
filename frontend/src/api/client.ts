export interface HelloResponse {
  message: string
  status: string
}

export async function fetchHello(signal?: AbortSignal): Promise<HelloResponse> {
  const res = await fetch('/api/hello', { signal })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  return res.json() as Promise<HelloResponse>
}
