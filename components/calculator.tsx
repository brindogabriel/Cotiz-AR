"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { USFlag, EUFlag, BRFlag } from "./flags"

interface Quote {
  moneda: string
  casa: string
  nombre: string
  compra: number
  venta: number
  fechaActualizacion: string
}

interface CalculatorProps {
  quote: Quote
  allQuotes: Quote[]
  currencyType: "dolares" | "euro" | "real"
}

const getFlagComponent = (currencyType: string) => {
  switch (currencyType) {
    case "euro":
      return <EUFlag className="w-8 h-6 rounded" />
    case "real":
      return <BRFlag className="w-8 h-6 rounded" />
    default:
      return <USFlag className="w-8 h-6 rounded" />
  }
}

export function Calculator({ quote, allQuotes, currencyType }: CalculatorProps) {
  const [amount, setAmount] = useState<string>("100")
  const [displayAmount, setDisplayAmount] = useState<string>("100")
  const [mode, setMode] = useState<"buy" | "sell">("sell")
  const [selectedCasa, setSelectedCasa] = useState<string>(quote.casa)

  useEffect(() => {
    setSelectedCasa(quote.casa)
  }, [quote])

  const formatInputNumber = (value: string) => {
    // Remover todo excepto números y coma
    const cleanValue = value.replace(/[^\d,]/g, "")

    // Separar parte entera y decimal
    const parts = cleanValue.split(",")
    let integerPart = parts[0].replace(/\D/g, "")
    const decimalPart = parts[1]?.slice(0, 2) // Máximo 2 decimales

    // Agregar puntos de miles
    if (integerPart) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    }

    // Reconstruir el número formateado
    if (decimalPart !== undefined) {
      return `${integerPart},${decimalPart}`
    }
    return integerPart
  }

  const parseFormattedNumber = (value: string): number => {
    // Remover puntos de miles y cambiar coma por punto para decimal
    const numericValue = value.replace(/\./g, "").replace(",", ".")
    return Number.parseFloat(numericValue) || 0
  }

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    const formatted = formatInputNumber(inputValue)
    setDisplayAmount(formatted)
    setAmount(formatted)
  }

  const handleQuickAmount = (quickAmount: string) => {
    const num = Number.parseInt(quickAmount)
    const formatted = num.toLocaleString("es-AR")
    setDisplayAmount(formatted)
    setAmount(formatted)
  }

  const currentQuote = allQuotes.find((q) => q.casa === selectedCasa) || quote
  const rate = mode === "buy" ? currentQuote.compra : currentQuote.venta
  const numericAmount = parseFormattedNumber(amount)

  const convertedAmount = numericAmount * (rate || 0)
  const reverseAmount = rate ? numericAmount / rate : 0

  const currencyConfig = {
    dolares: { symbol: "USD", name: "Dólares Estadounidenses" },
    euro: { symbol: "EUR", name: "Euros" },
    real: { symbol: "BRL", name: "Reales Brasileños" },
  }

  const config = currencyConfig[currencyType]
  const flag = getFlagComponent(currencyType)

  const accentColor =
    currencyType === "euro" ? "text-indigo-400" : currencyType === "real" ? "text-amber-400" : "text-emerald-400"

  const buttonActiveColor =
    currencyType === "euro" ? "bg-indigo-600" : currencyType === "real" ? "bg-amber-600" : "bg-emerald-600"

  const ringColor =
    currencyType === "euro"
      ? "focus:ring-indigo-500"
      : currencyType === "real"
        ? "focus:ring-amber-500"
        : "focus:ring-emerald-500"

  const formatARS = (value: number) => {
    return value.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 2,
    })
  }

  const formatForeign = (value: number) => {
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: config.symbol,
      minimumFractionDigits: 2,
    })
  }

  return (
    <section className="bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-800">
      <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
        {flag}
        Calculadora de Conversión
      </h2>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column - Inputs */}
        <div className="space-y-6">
          {/* Quote Selector - Solo mostrar si hay más de una cotización */}
          {allQuotes.length > 1 && (
            <div>
              <label className="block text-sm text-gray-400 mb-2 uppercase tracking-wider">Tipo de Cotización</label>
              <select
                value={selectedCasa}
                onChange={(e) => setSelectedCasa(e.target.value)}
                className={`w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 ${ringColor} focus:border-transparent transition-all`}
              >
                {allQuotes.map((q) => (
                  <option key={q.casa} value={q.casa}>
                    {q.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-400 mb-2 uppercase tracking-wider">Tipo de Operación</label>
            <div className="flex flex-col sm:flex-row bg-gray-800 rounded-xl p-1 gap-1">
              <button
                onClick={() => setMode("buy")}
                className={`flex-1 py-3 px-3 rounded-lg font-medium transition-all text-sm ${
                  mode === "buy" ? `${buttonActiveColor} text-white` : "text-gray-400 hover:text-white"
                }`}
              >
                <span className="block sm:hidden">Compra</span>
                <span className="hidden sm:block">{config.symbol} → ARS</span>
              </button>
              <button
                onClick={() => setMode("sell")}
                className={`flex-1 py-3 px-3 rounded-lg font-medium transition-all text-sm ${
                  mode === "sell" ? `${buttonActiveColor} text-white` : "text-gray-400 hover:text-white"
                }`}
              >
                <span className="block sm:hidden">Venta</span>
                <span className="hidden sm:block">ARS → {config.symbol}</span>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 sm:hidden">
              {mode === "buy" ? `Convertir ${config.symbol} a Pesos` : `Convertir Pesos a ${config.symbol}`}
            </p>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm text-gray-400 mb-2 uppercase tracking-wider">
              {mode === "buy" ? `Cantidad en ${config.symbol}` : "Cantidad en ARS"}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xl">$</span>
              <input
                type="text"
                inputMode="decimal"
                value={displayAmount}
                onChange={handleAmountChange}
                placeholder="0,00"
                className={`w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-16 py-4 text-2xl font-bold text-gray-100 focus:outline-none focus:ring-2 ${ringColor} focus:border-transparent transition-all`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">
                {mode === "buy" ? config.symbol : "ARS"}
              </span>
            </div>
          </div>

          {/* Quick Amounts */}
          <div>
            <label className="block text-sm text-gray-400 mb-2 uppercase tracking-wider">Montos Rápidos</label>
            <div className="flex flex-wrap gap-2">
              {(mode === "buy" ? ["100", "500", "1000", "5000"] : ["10000", "50000", "100000", "500000"]).map(
                (quickAmount) => (
                  <button
                    key={quickAmount}
                    onClick={() => handleQuickAmount(quickAmount)}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    ${Number.parseInt(quickAmount).toLocaleString("es-AR")}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Results */}
        <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700">
          <div className="mb-6">
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-1">
              Cotización {mode === "buy" ? "Compra" : "Venta"}
            </p>
            <p className={`text-3xl font-bold ${accentColor}`}>{formatARS(rate || 0)}</p>
            <p className="text-sm text-gray-500">por {config.symbol}</p>
          </div>

          <div className="h-px bg-gray-700 my-6"></div>

          {mode === "buy" ? (
            <div>
              <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">
                {formatForeign(numericAmount)} equivalen a
              </p>
              <p className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-2 break-all">
                {formatARS(convertedAmount)}
              </p>
              <p className="text-gray-400">Pesos Argentinos</p>
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">
                {formatARS(numericAmount)} equivalen a
              </p>
              <p className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-2 break-all">
                {formatForeign(reverseAmount)}
              </p>
              <p className="text-gray-400">{config.name}</p>
            </div>
          )}

          <div className="mt-6 p-4 bg-gray-900/50 rounded-xl">
            <p className="text-xs text-gray-500 flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              Los valores son referenciales. Consultá con tu operador para valores exactos.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
