"use client"

import { useState, useEffect } from "react"
import { DollarCard } from "./dollar-card"
import { Calculator } from "./calculator"
import { PriceChart } from "./price-chart"
import { CardSkeleton, CalculatorSkeleton } from "./card-skeleton"
import { USFlag, EUFlag, BRFlag } from "./flags"

interface Quote {
  moneda: string
  casa: string
  nombre: string
  compra: number
  venta: number
  fechaActualizacion: string
}

type CurrencyType = "dolares" | "euro" | "real"

export function DollarDashboard() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null)
  const [currencyType, setCurrencyType] = useState<CurrencyType>("dolares")

  const fetchQuotesByType = async (type: CurrencyType) => {
    const endpoints: Record<CurrencyType, string> = {
      dolares: "https://dolarapi.com/v1/dolares",
      euro: "https://dolarapi.com/v1/cotizaciones/eur",
      real: "https://dolarapi.com/v1/cotizaciones/brl",
    }

    const response = await fetch(endpoints[type])
    if (!response.ok) throw new Error("Error al obtener cotizaciones")
    const data = await response.json()

    // Euro y Real devuelven un objeto, dolares devuelve un array
    return Array.isArray(data) ? data : [data]
  }

  useEffect(() => {
    async function fetchQuotes() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchQuotesByType(currencyType)
        setQuotes(data)
        setSelectedQuote(data[0])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido")
      } finally {
        setLoading(false)
      }
    }
    fetchQuotes()
  }, [currencyType])

  const refreshQuotes = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchQuotesByType(currencyType)
      setQuotes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }

  const currencyConfig: Record<CurrencyType, { title: string; gradient: string; buttonColor: string }> = {
    dolares: {
      title: "Cotización del Dólar",
      gradient: "from-green-400 to-emerald-500",
      buttonColor: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/30",
    },
    euro: {
      title: "Cotización del Euro",
      gradient: "from-blue-400 to-indigo-500",
      buttonColor: "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-900/30",
    },
    real: {
      title: "Cotización del Real",
      gradient: "from-yellow-400 to-amber-500",
      buttonColor: "bg-amber-600 hover:bg-amber-700 shadow-amber-900/30",
    },
  }

  const config = currencyConfig[currencyType]

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <header className="text-center mb-8">
        <h1
          className={`text-4xl md:text-5xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent mb-3`}
        >
          {config.title}
        </h1>
        <p className="text-gray-400 text-lg">
          Valores actualizados en tiempo real - Argentina
        </p>
      </header>

      <div className="flex justify-center mb-6">
        <div className="flex flex-wrap justify-center gap-2 bg-gray-900 p-2 rounded-xl border border-gray-800">
          <button
            onClick={() => setCurrencyType("dolares")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all text-sm md:text-base ${
              currencyType === "dolares"
                ? "bg-emerald-600 text-white"
                : "text-gray-400 hover:text-white hover:bg-gray-800"
            }`}
          >
            <USFlag className="w-6 h-4 rounded" />
            Dólar USD
          </button>
          <button
            onClick={() => setCurrencyType("euro")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all text-sm md:text-base ${
              currencyType === "euro"
                ? "bg-indigo-600 text-white"
                : "text-gray-400 hover:text-white hover:bg-gray-800"
            }`}
          >
            <EUFlag className="w-6 h-4 rounded" />
            Euro EUR
          </button>
          <button
            onClick={() => setCurrencyType("real")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all text-sm md:text-base ${
              currencyType === "real"
                ? "bg-amber-600 text-white"
                : "text-gray-400 hover:text-white hover:bg-gray-800"
            }`}
          >
            <BRFlag className="w-6 h-4 rounded" />
            Real BRL
          </button>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-center mb-8">
        <button
          onClick={refreshQuotes}
          disabled={loading}
          className={`flex items-center gap-2 px-6 py-3 ${config.buttonColor} disabled:bg-gray-700 disabled:cursor-not-allowed rounded-xl font-medium transition-all duration-200 shadow-lg`}
        >
          <svg
            className={`w-5 h-5 ${loading ? "animate-spin" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {loading ? "Actualizando..." : "Actualizar cotizaciones"}
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-400 px-6 py-4 rounded-xl mb-8 text-center">
          {error}
        </div>
      )}

      {/* Quotes Grid with Loading State */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-12">
        {loading
          ? [...Array(currencyType === "dolares" ? 6 : 1)].map((_, i) => (
              <CardSkeleton key={i} currencyType={currencyType} />
            ))
          : quotes.map((quote, index) => (
              <DollarCard
                key={quote.casa || index}
                quote={quote}
                isSelected={selectedQuote?.casa === quote.casa}
                onSelect={() => setSelectedQuote(quote)}
                currencyType={currencyType}
              />
            ))}
      </div>

      {/* Price Chart */}
      <PriceChart currencyType={currencyType} />

      {/* Calculator Section */}
      {loading ? (
        <CalculatorSkeleton currencyType={currencyType} />
      ) : (
        selectedQuote && (
          <Calculator
            quote={selectedQuote}
            allQuotes={quotes}
            currencyType={currencyType}
          />
        )
      )}

      {/* Footer */}
      <footer className="text-center mt-12 text-gray-500 text-sm">
        <p>
          Datos proporcionados por &nbsp;
          <a
            href="https://dolarapi.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 transition-colors "
          >
            DolarApi.com
          </a>
        </p>
      </footer>
    </div>
  );
}
