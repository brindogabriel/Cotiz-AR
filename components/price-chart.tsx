"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

type CurrencyType = "dolares" | "euro" | "real"

interface HistoricalQuote {
  casa: string
  compra: number
  venta: number
  fecha: string
}

interface PriceChartProps {
  currencyType: CurrencyType
}

async function fetchHistoricalQuotes(url: string): Promise<HistoricalQuote[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Error ${res.status} al obtener el historial`)
  const data: unknown = await res.json()
  if (!Array.isArray(data)) throw new Error("Formato de historial inesperado")
  return data as HistoricalQuote[]
}

const casaNames: Record<string, string> = {
  blue: "Blue",
  oficial: "Oficial",
  bolsa: "MEP",
  contadoconliqui: "CCL",
  mayorista: "Mayorista · referencia",
  cripto: "Cripto",
}

const casaColors: Record<string, string> = {
  blue: "var(--brand)",
  oficial: "var(--blue)",
  bolsa: "var(--brand)",
  contadoconliqui: "var(--blue)",
  tarjeta: "var(--brand)",
  mayorista: "var(--blue)",
  cripto: "var(--brand)",
  solidario: "var(--blue)",
}

// ArgentinaDatos no publica historial de euro ni real; un endpoint null deja SWR sin petición.
const currencyConfig: Record<CurrencyType, { title: string; gradient: string; endpoint: string | null }> = {
  dolares: {
    title: "Variación del Dólar",
    gradient: "from-green-400 to-emerald-500",
    endpoint: "https://api.argentinadatos.com/v1/cotizaciones/dolares",
  },
  euro: {
    title: "Variación del Euro",
    gradient: "from-blue-400 to-indigo-500",
    endpoint: null,
  },
  real: {
    title: "Variación del Real",
    gradient: "from-yellow-400 to-amber-500",
    endpoint: null,
  },
}

export function PriceChart({ currencyType }: PriceChartProps) {
  const [selectedCasas, setSelectedCasas] = useState<string[]>(["blue", "oficial"])
  const [period, setPeriod] = useState(30)
  const config = currencyConfig[currencyType]

  const { data: historicalData, isLoading, error } = useSWR<HistoricalQuote[]>(
    config.endpoint,
    fetchHistoricalQuotes,
    { revalidateOnFocus: false }
  )

  const availableCasas = useMemo(() => {
    if (!historicalData) return []
    const casas = [...new Set(historicalData.map((item) => item.casa))]
    return casas.filter((casa) => casaNames[casa] && casa !== "tarjeta" && casa !== "solidario")
  }, [historicalData])
  const availableDays = useMemo(() => new Set(historicalData?.map((item) => item.fecha)).size, [historicalData])

  const chartData = useMemo(() => {
    if (!historicalData) return []

    // Obtener los últimos 30 días únicos
    const uniqueDates = [...new Set(historicalData.map((item) => item.fecha))]
      .sort()
      .slice(-period)

    return uniqueDates.map((fecha) => {
      const dayData: Record<string, string | number> = {
        date: new Date(fecha).toLocaleDateString("es-AR", {
          day: "2-digit",
          month: "short",
        }),
        fullDate: fecha,
      }

      selectedCasas.forEach((casa) => {
        const quote = historicalData.find(
          (item) => item.fecha === fecha && item.casa === casa
        )
        if (quote) {
          dayData[casa] = quote.venta
        }
      })

      return dayData
    })
  }, [historicalData, selectedCasas, period])

  const toggleCasa = (casa: string) => {
    setSelectedCasas((previous) => {
      if (previous.includes(casa)) return previous.length > 1 ? previous.filter((item) => item !== casa) : previous
      return [...previous, casa]
    })
  }

  // Solo mostrar el gráfico para dólares (euro y real no tienen endpoint histórico)
  if (currencyType !== "dolares") {
    return <div className="surface unavailable-panel" role="status">La fuente histórica disponible en este proyecto cubre únicamente cotizaciones del dólar.</div>
  }

  if (isLoading) {
    return (
      <div className="chart-surface">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-64 mb-6" />
          <div className="h-64 md:h-80 bg-gray-800 rounded" />
        </div>
      </div>
    )
  }

  if (error) {
    return <div className="surface unavailable-panel" role="alert">No se pudo cargar el historial de ArgentinaDatos. Probá actualizar más tarde.</div>
  }
  if (!historicalData || historicalData.length === 0) {
    return <div className="surface unavailable-panel" role="status">No hay registros históricos disponibles para el período.</div>
  }

  return (
    <div className="chart-surface">
      <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">
        {config.title} - Últimos {period} días
      </h2>
      <div className="currency-tabs" role="group" aria-label="Período histórico">
        {[7, 30, 90, 365].map((days) => <button key={days} type="button" className={`currency-tab ${period === days ? "active" : ""}`} aria-pressed={period === days} disabled={availableDays < days} onClick={() => setPeriod(days)}>{days === 365 ? "1 año" : `${days} días`}</button>)}
      </div>

      {/* Selector de tipos de dólar */}
      {availableCasas.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {availableCasas.map((casa) => (
<button
              key={casa}
              type="button"
              aria-pressed={selectedCasas.includes(casa)}
              onClick={() => toggleCasa(casa)}
              className={`chart-type-button ${selectedCasas.includes(casa) ? "selected" : ""}`}
            >
              {casaNames[casa]}
            </button>
          ))}
        </div>
      )}

      <div className="h-64 md:h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="date"
              stroke="var(--muted)"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              tickLine={{ stroke: "var(--border)" }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="var(--muted)"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              tickLine={{ stroke: "var(--border)" }}
              tickFormatter={(value) => `$${value}`}
              domain={["dataMin - 20", "dataMax + 20"]}
              width={70}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--surface-raised)",
                border: "1px solid var(--border)",
                borderRadius: "0.75rem",
                color: "var(--foreground)",
              }}
              labelStyle={{ color: "var(--muted)", marginBottom: "0.5rem" }}
              formatter={(value: number, name: string) => [
                `$${value?.toLocaleString("es-AR")}`,
                casaNames[name] || name,
              ]}
              labelFormatter={(label, payload) => {
                if (payload?.[0]?.payload?.fullDate) {
                  return new Date(payload[0].payload.fullDate).toLocaleDateString(
                    "es-AR",
                    { day: "numeric", month: "long", year: "numeric" }
                  )
                }
                return label
              }}
            />
            {selectedCasas.length > 1 && (
              <Legend
                wrapperStyle={{ paddingTop: "1rem" }}
                formatter={(value) => (
                  <span className="chart-legend-name">
                    {casaNames[value] || value}
                  </span>
                )}
              />
            )}
            {selectedCasas.map((casa) => (
              <Line
                key={casa}
                type="monotone"
                dataKey={casa}
                name={casa}
                stroke={casaColors[casa]}
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 6,
                  stroke: casaColors[casa],
                  strokeWidth: 2,
                  fill: "#1f2937",
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="chart-footer">
        Fuente: ArgentinaDatos.com
      </p>
    </div>
  )
}
