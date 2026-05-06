import { NextRequest, NextResponse } from "next/server"

// In-memory store: asset -> mode -> array of { time, price }
const store: Record<string, Record<string, Array<{ time: number; price: number }>>> = {}

const MAX_POINTS = 288 // ~24h at 5-min intervals

async function fetchBestPrice(asset: string, mode: "comprar" | "vender"): Promise<number | null> {
  try {
    const url = `https://criptoya.com/api/${asset}/ars/0.1`
    const res = await fetch(url, { next: { revalidate: 0 } })
    if (!res.ok) return null
    const data: Record<string, { ask: number; bid: number; totalAsk: number; totalBid: number; time: number }> =
      await res.json()

    const prices: number[] = []
    for (const quote of Object.values(data)) {
      const price = mode === "comprar" ? quote.ask : quote.bid
      if (price > 100) prices.push(price)
    }

    if (prices.length === 0) return null
    return mode === "comprar" ? Math.min(...prices) : Math.max(...prices)
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const asset = searchParams.get("asset") || "usdt"
  const mode = (searchParams.get("mode") || "comprar") as "comprar" | "vender"

  const key = `${asset}-${mode}`

  // Initialize store entry
  if (!store[asset]) store[asset] = {}
  if (!store[asset][mode]) store[asset][mode] = []

  const history = store[asset][mode]

  // Append a new point (fetch live price)
  const price = await fetchBestPrice(asset, mode)
  if (price !== null) {
    const now = Math.floor(Date.now() / 1000)
    // Only add if last point is more than 5 minutes old or no points yet
    const last = history[history.length - 1]
    if (!last || now - last.time > 300) {
      history.push({ time: now, price })
      if (history.length > MAX_POINTS) history.shift()
    }
  }

  return NextResponse.json(store[asset][mode] ?? [], {
    headers: { "Cache-Control": "no-store" },
  })
}
