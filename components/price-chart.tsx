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
  tarjeta: "Tarjeta",
  mayorista: "Mayorista",
  cripto: "Cripto",
  solidario: "Solidario",
}

const casaColors: Record<string, string> = {
  blue: "#10b981",
  oficial: "#6366f1",
  bolsa: "#f59e0b",
  contadoconliqui: "#ec4899",
  tarjeta: "#8b5cf6",
  mayorista: "#06b6d4",
  cripto: "#ef4444",
  solidario: "#14b8a6",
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
  const config = currencyConfig[currencyType]

  const { data: historicalData, isLoading, error } = useSWR<HistoricalQuote[]>(
    config.endpoint,
    fetchHistoricalQuotes,
    { revalidateOnFocus: false }
  )

  const availableCasas = useMemo(() => {
    if (!historicalData) return []
    const casas = [...new Set(historicalData.map((item) => item.casa))]
    return casas.filter((casa) => casaNames[casa])
  }, [historicalData])

  const chartData = useMemo(() => {
    if (!historicalData) return []

    // Obtener los últimos 30 días únicos
    const uniqueDates = [...new Set(historicalData.map((item) => item.fecha))]
      .sort()
      .slice(-30)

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
  }, [historicalData, selectedCasas])

  const toggleCasa = (casa: string) => {
    setSelectedCasas((prev) =>
      prev.includes(casa)
        ? prev.filter((c) => c !== casa)
        : [...prev, casa]
    )
  }

  // Solo mostrar el gráfico para dólares (euro y real no tienen endpoint histórico)
  if (currencyType !== "dolares") {
    return null
  }

  if (isLoading) {
    return (
      <div className="bg-gray-900 rounded-2xl p-4 md:p-6 border border-gray-800 mb-12">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-64 mb-6" />
          <div className="h-64 md:h-80 bg-gray-800 rounded" />
        </div>
      </div>
    )
  }

  // Si hay error o no hay datos, no mostrar nada
  if (error || !historicalData || historicalData.length === 0) {
    return null
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-4 md:p-6 border border-gray-800 mb-12">
      <h2
        className={`text-xl md:text-2xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent mb-4`}
      >
        {config.title} - Últimos 30 días
      </h2>

      {/* Selector de tipos de dólar */}
      {availableCasas.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {availableCasas.map((casa) => (
            <button
              key={casa}
              type="button"
              onClick={() => toggleCasa(casa)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                selectedCasas.includes(casa)
                  ? "text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
              style={{
                backgroundColor: selectedCasas.includes(casa)
                  ? casaColors[casa]
                  : undefined,
              }}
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
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="date"
              stroke="#9ca3af"
              tick={{ fill: "#9ca3af", fontSize: 12 }}
              tickLine={{ stroke: "#4b5563" }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#9ca3af"
              tick={{ fill: "#9ca3af", fontSize: 12 }}
              tickLine={{ stroke: "#4b5563" }}
              tickFormatter={(value) => `$${value}`}
              domain={["dataMin - 20", "dataMax + 20"]}
              width={70}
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
                  <span className="text-gray-300 text-sm">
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

      <p className="text-gray-500 text-xs md:text-sm text-center mt-4">
        Fuente: ArgentinaDatos.com
      </p>
    </div>
  )
}
