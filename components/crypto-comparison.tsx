"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

type CryptoAsset = "usdt" | "usdc" | "usd"
type TradeMode = "comprar" | "vender"

interface ExchangeQuote {
  ask: number
  totalAsk: number
  bid: number
  totalBid: number
  time: number
}

interface CryptoData {
  [exchange: string]: ExchangeQuote
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const ASSET_CONFIG: Record<CryptoAsset, { label: string; color: string; bgColor: string; borderColor: string; textColor: string }> = {
  usdt: {
    label: "USDT",
    color: "#26a17b",
    bgColor: "bg-teal-900/30",
    borderColor: "border-teal-700",
    textColor: "text-teal-400",
  },
  usdc: {
    label: "USDC",
    color: "#2775ca",
    bgColor: "bg-blue-900/30",
    borderColor: "border-blue-700",
    textColor: "text-blue-400",
  },
  usd: {
    label: "USD",
    color: "#10b981",
    bgColor: "bg-emerald-900/30",
    borderColor: "border-emerald-700",
    textColor: "text-emerald-400",
  },
}

const EXCHANGE_NAMES: Record<string, string> = {
  buenbit: "BuenBit",
  ripio: "Ripio",
  ripioexchange: "Ripio Exchange",
  satoshitango: "SatoshiTango",
  universalcoins: "Universal Coins",
  decrypto: "Decrypto",
  letsbit: "LetsBit",
  binancep2p: "Binance P2P",
  fiwind: "Fiwind",
  lemoncash: "Lemon Cash",
  okexp2p: "OKEx P2P",
  vitawallet: "Vita Wallet",
  belo: "Belo",
  tiendacrypto: "TiendaCrypto",
  bybitp2p: "Bybit P2P",
  kucoinp2p: "KuCoin P2P",
  saldo: "Saldo",
  kriptonmarket: "Kripton Market",
  astropay: "AstroPay",
  bitgetp2p: "BitGet P2P",
  cryptomkt: "CryptoMKT",
  vibrant: "Vibrant",
  airtm: "AirTM",
  bybit: "Bybit",
  binance: "Binance",
  trubit: "Trubit",
  pluscrypto: "PlusCrypto",
  huobip2p: "Huobi P2P",
}

function getExchangeName(key: string): string {
  return EXCHANGE_NAMES[key] || key.charAt(0).toUpperCase() + key.slice(1)
}

interface RankedExchange {
  exchange: string
  name: string
  bid: number
  ask: number
  totalBid: number
  totalAsk: number
  time: number
}

function processData(data: CryptoData, mode: TradeMode): RankedExchange[] {
  return Object.entries(data)
    .filter(([, q]) => {
      if (mode === "comprar") return q.ask > 100
      return q.bid > 100
    })
    .map(([exchange, q]) => ({
      exchange,
      name: getExchangeName(exchange),
      bid: q.bid,
      ask: q.ask,
      totalBid: q.totalBid,
      totalAsk: q.totalAsk,
      time: q.time,
    }))
    .sort((a, b) => {
      if (mode === "comprar") return a.ask - b.ask
      return b.bid - a.bid
    })
}

interface HistoricalPoint {
  time: number
  price: number
}

interface ChartDataPoint {
  time: string
  [key: string]: string | number | undefined
}

function CryptoChart({
  assets,
  mode,
}: {
  assets: CryptoAsset[]
  mode: TradeMode
}) {
  const { data: usdtHist } = useSWR<HistoricalPoint[]>(
    `/api/crypto-history?asset=usdt&mode=${mode}`,
    fetcher,
    { revalidateOnFocus: false }
  )
  const { data: usdcHist } = useSWR<HistoricalPoint[]>(
    `/api/crypto-history?asset=usdc&mode=${mode}`,
    fetcher,
    { revalidateOnFocus: false }
  )
  const { data: usdHist } = useSWR<HistoricalPoint[]>(
    `/api/crypto-history?asset=usd&mode=${mode}`,
    fetcher,
    { revalidateOnFocus: false }
  )

  const histMap: Record<CryptoAsset, HistoricalPoint[] | undefined> = {
    usdt: usdtHist,
    usdc: usdcHist,
    usd: usdHist,
  }

  const chartData = useMemo(() => {
    const allTimes = new Set<number>()
    assets.forEach((asset) => {
      histMap[asset]?.forEach((p) => allTimes.add(p.time))
    })

    const sortedTimes = Array.from(allTimes).sort((a, b) => a - b)

    return sortedTimes.map((t) => {
      const point: ChartDataPoint = {
        time: new Date(t * 1000).toLocaleDateString("es-AR", {
          day: "2-digit",
          month: "short",
        }),
        fullTime: t,
      }
      assets.forEach((asset) => {
        const match = histMap[asset]?.find((p) => p.time === t)
        if (match) point[asset] = match.price
      })
      return point
    })
  }, [usdtHist, usdcHist, usdHist, assets])

  const isLoading = assets.some((a) => !histMap[a])

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
        Sin datos historicos disponibles
      </div>
    )
  }

  return (
    <div className="h-64 md:h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            {assets.map((asset) => (
              <linearGradient key={asset} id={`grad-${asset}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={ASSET_CONFIG[asset].color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={ASSET_CONFIG[asset].color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="time"
            stroke="#9ca3af"
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            tickLine={{ stroke: "#4b5563" }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#9ca3af"
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            tickLine={{ stroke: "#4b5563" }}
            tickFormatter={(v) => `$${Number(v).toLocaleString("es-AR")}`}
            domain={["dataMin - 30", "dataMax + 30"]}
            width={80}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #374151",
              borderRadius: "0.75rem",
              color: "#f3f4f6",
            }}
            labelStyle={{ color: "#9ca3af", marginBottom: "0.5rem" }}
            formatter={(value: number, name: string) => [
              `$${Number(value).toLocaleString("es-AR", { minimumFractionDigits: 2 })}`,
              ASSET_CONFIG[name as CryptoAsset]?.label || name,
            ]}
          />
          {assets.length > 1 && (
            <Legend
              wrapperStyle={{ paddingTop: "1rem" }}
              formatter={(value) => (
                <span style={{ color: ASSET_CONFIG[value as CryptoAsset]?.color || "#9ca3af", fontSize: 13 }}>
                  {ASSET_CONFIG[value as CryptoAsset]?.label || value}
                </span>
              )}
            />
          )}
          {assets.map((asset) => (
            <Area
              key={asset}
              type="monotone"
              dataKey={asset}
              name={asset}
              stroke={ASSET_CONFIG[asset].color}
              strokeWidth={2}
              fill={`url(#grad-${asset})`}
              dot={false}
              activeDot={{ r: 5, stroke: ASSET_CONFIG[asset].color, strokeWidth: 2, fill: "#1f2937" }}
              connectNulls
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function BestBadge({ rank }: { rank: number }) {
  if (rank === 0)
    return (
      <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-600/40">
        MEJOR
      </span>
    )
  if (rank === 1)
    return (
      <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-500/20 text-gray-400 border border-gray-600/40">
        2do
      </span>
    )
  return null
}

export function CryptoComparison() {
  const [selectedAssets, setSelectedAssets] = useState<CryptoAsset[]>(["usdt", "usdc"])
  const [mode, setMode] = useState<TradeMode>("comprar")
  const [activeAsset, setActiveAsset] = useState<CryptoAsset>("usdt")

  const { data: usdtData, isLoading: loadingUsdt } = useSWR<CryptoData>(
    "https://criptoya.com/api/usdt/ars/0.1",
    fetcher,
    { refreshInterval: 30000 }
  )
  const { data: usdcData, isLoading: loadingUsdc } = useSWR<CryptoData>(
    "https://criptoya.com/api/usdc/ars/0.1",
    fetcher,
    { refreshInterval: 30000 }
  )
  const { data: usdData, isLoading: loadingUsd } = useSWR<CryptoData>(
    "https://criptoya.com/api/usd/ars/0.1",
    fetcher,
    { refreshInterval: 30000 }
  )

  const dataMap: Record<CryptoAsset, CryptoData | undefined> = {
    usdt: usdtData,
    usdc: usdcData,
    usd: usdData,
  }
  const loadingMap: Record<CryptoAsset, boolean> = {
    usdt: loadingUsdt,
    usdc: loadingUsdc,
    usd: loadingUsd,
  }

  const ranked = useMemo(() => {
    const d = dataMap[activeAsset]
    if (!d) return []
    return processData(d, mode)
  }, [usdtData, usdcData, usdData, activeAsset, mode])

  const toggleAsset = (asset: CryptoAsset) => {
    setSelectedAssets((prev) =>
      prev.includes(asset)
        ? prev.length > 1
          ? prev.filter((a) => a !== asset)
          : prev
        : [...prev, asset]
    )
  }

  const formatPrice = (price: number) =>
    price.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const formatTime = (ts: number) =>
    new Date(ts * 1000).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })

  return (
    <section className="mb-12">
      {/* Section header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            Comparador Cripto
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Precio en ARS por exchange — actualizado cada 30 segundos
          </p>
        </div>

        {/* Buy / Sell toggle */}
        <div className="flex bg-gray-900 border border-gray-800 rounded-xl p-1 w-fit">
          <button
            onClick={() => setMode("comprar")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === "comprar"
                ? "bg-teal-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Comprar
          </button>
          <button
            onClick={() => setMode("vender")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === "vender"
                ? "bg-rose-600 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Vender
          </button>
        </div>
      </div>

      {/* Asset selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(["usdt", "usdc", "usd"] as CryptoAsset[]).map((asset) => {
          const cfg = ASSET_CONFIG[asset]
          const active = selectedAssets.includes(asset)
          return (
            <button
              key={asset}
              onClick={() => toggleAsset(asset)}
              style={active ? { borderColor: cfg.color, backgroundColor: `${cfg.color}22` } : undefined}
              className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                active
                  ? "text-white"
                  : "border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300"
              }`}
            >
              {cfg.label}
            </button>
          )
        })}
      </div>

      {/* Chart */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 md:p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-200">
            Precio historico &mdash;{" "}
            <span className={mode === "comprar" ? "text-teal-400" : "text-rose-400"}>
              {mode === "comprar" ? "Ask (precio de compra)" : "Bid (precio de venta)"}
            </span>
          </h3>
        </div>
        <CryptoChart assets={selectedAssets} mode={mode} />
        <p className="text-gray-600 text-xs text-center mt-3">Fuente: CriptoYa.com</p>
      </div>

      {/* Per-asset tab for the table */}
      <div className="flex gap-2 mb-4">
        {selectedAssets.map((asset) => {
          const cfg = ASSET_CONFIG[asset]
          return (
            <button
              key={asset}
              onClick={() => setActiveAsset(asset)}
              style={
                activeAsset === asset
                  ? { borderColor: cfg.color, backgroundColor: `${cfg.color}22`, color: cfg.color }
                  : undefined
              }
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${
                activeAsset === asset ? "" : "border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300"
              }`}
            >
              {cfg.label}
            </button>
          )
        })}
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-gray-800 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <div className="col-span-1 text-center">#</div>
          <div className="col-span-5">Exchange</div>
          <div className="col-span-3 text-right">
            {mode === "comprar" ? "Precio compra (Ask)" : "Precio venta (Bid)"}
          </div>
          <div className="col-span-3 text-right hidden sm:block">
            {mode === "comprar" ? "c/ comision" : "c/ comision"}
          </div>
        </div>

        {loadingMap[activeAsset] ? (
          <div className="divide-y divide-gray-800">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 px-4 py-3 animate-pulse">
                <div className="col-span-1 flex justify-center">
                  <div className="h-5 w-5 bg-gray-800 rounded" />
                </div>
                <div className="col-span-5">
                  <div className="h-5 bg-gray-800 rounded w-32" />
                </div>
                <div className="col-span-3">
                  <div className="h-5 bg-gray-800 rounded w-24 ml-auto" />
                </div>
                <div className="col-span-3 hidden sm:block">
                  <div className="h-5 bg-gray-800 rounded w-24 ml-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-gray-800/60">
            {ranked.map((row, i) => {
              const cfg = ASSET_CONFIG[activeAsset]
              const isTop = i < 3
              const price = mode === "comprar" ? row.ask : row.bid
              const total = mode === "comprar" ? row.totalAsk : row.totalBid
              return (
                <div
                  key={row.exchange}
                  className={`grid grid-cols-12 gap-2 px-4 py-3 items-center transition-colors hover:bg-gray-800/40 ${
                    isTop ? "bg-gray-800/20" : ""
                  }`}
                >
                  <div className="col-span-1 text-center">
                    {i === 0 ? (
                      <span className="text-yellow-400 font-bold text-sm">1</span>
                    ) : i === 1 ? (
                      <span className="text-gray-300 font-bold text-sm">2</span>
                    ) : i === 2 ? (
                      <span className="text-amber-700 font-bold text-sm">3</span>
                    ) : (
                      <span className="text-gray-600 text-sm">{i + 1}</span>
                    )}
                  </div>
                  <div className="col-span-5 flex items-center gap-2">
                    <span className={`text-sm font-medium ${isTop ? "text-gray-100" : "text-gray-300"}`}>
                      {row.name}
                    </span>
                    {i < 2 && <BestBadge rank={i} />}
                  </div>
                  <div className="col-span-3 text-right">
                    <span
                      className={`text-sm font-semibold tabular-nums`}
                      style={i === 0 ? { color: cfg.color } : undefined}
                    >
                      {formatPrice(price)}
                    </span>
                  </div>
                  <div className="col-span-3 text-right hidden sm:block">
                    <span className="text-xs text-gray-500 tabular-nums">
                      {formatPrice(total)}
                    </span>
                    <div className="text-[10px] text-gray-600 mt-0.5">{formatTime(row.time)}</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {!loadingMap[activeAsset] && ranked.length === 0 && (
          <div className="py-12 text-center text-gray-500 text-sm">
            Sin datos disponibles en este momento.
          </div>
        )}
      </div>

      {/* Cross-asset best deal summary */}
      {!loadingMap["usdt"] && !loadingMap["usdc"] && !loadingMap["usd"] && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(["usdt", "usdc", "usd"] as CryptoAsset[]).map((asset) => {
            const d = dataMap[asset]
            if (!d) return null
            const rows = processData(d, mode)
            const best = rows[0]
            if (!best) return null
            const cfg = ASSET_CONFIG[asset]
            const price = mode === "comprar" ? best.ask : best.bid
            return (
              <div
                key={asset}
                className={`rounded-xl border p-4 ${cfg.bgColor} ${cfg.borderColor}`}
              >
                <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${cfg.textColor}`}>
                  Mejor para {mode} {cfg.label}
                </div>
                <div className="text-lg font-bold text-white">{formatPrice(price)}</div>
                <div className="text-sm text-gray-400 mt-0.5">en {best.name}</div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
