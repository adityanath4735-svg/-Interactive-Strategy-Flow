export async function apiPost(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = data?.error || 'Request failed'
    const err = new Error(message)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

