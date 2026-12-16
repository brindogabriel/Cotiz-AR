"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { ArrowLeftRight, Info } from "lucide-react"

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

export function Calculator({ quote, allQuotes, currencyType }: CalculatorProps) {
  const [amount, setAmount] = useState("100")
  const [displayAmount, setDisplayAmount] = useState("100")
  const [mode, setMode] = useState<"buy" | "sell">("sell")
  const [selectedCasa, setSelectedCasa] = useState(quote.casa)

  useEffect(() => {
    setSelectedCasa(quote.casa)
  }, [quote.casa])

  const currencyConfig = {
    dolares: { code: "USD", name: "Dólares estadounidenses" },
    euro: { code: "EUR", name: "Euros" },
    real: { code: "BRL", name: "Reales brasileños" },
  } as const
  const config = currencyConfig[currencyType]

  const formatInputNumber = (value: string) => {
    const cleanValue = value.replace(/[^\d,]/g, "")
    const [rawInteger = "", decimalPart] = cleanValue.split(",")
    const integerPart = rawInteger.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    return decimalPart === undefined ? integerPart : `${integerPart},${decimalPart.slice(0, 2)}`
  }

  const parseFormattedNumber = (value: string) => {
    const parsed = Number.parseFloat(value.replace(/\./g, "").replace(",", "."))
    return Number.isFinite(parsed) ? parsed : 0
  }

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatInputNumber(event.target.value)
    setDisplayAmount(formatted)
    setAmount(formatted)
  }

  const handleQuickAmount = (value: string) => {
    const formatted = Number(value).toLocaleString("es-AR")
    setDisplayAmount(formatted)
    setAmount(formatted)
  }

  const eligibleQuotes = allQuotes.filter((item) => !["mayorista", "tarjeta", "solidario"].includes(item.casa) && item.compra > 0 && item.venta > 0)
  const currentQuote = eligibleQuotes.find((item) => item.casa === selectedCasa) || eligibleQuotes[0] || quote
  const rate = mode === "buy" ? currentQuote.compra : currentQuote.venta
  const numericAmount = parseFormattedNumber(amount)
  const convertedAmount = numericAmount * rate
  const reverseAmount = rate > 0 ? numericAmount / rate : 0

  const formatARS = (value: number) =>
    value.toLocaleString("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const formatForeign = (value: number) =>
    value.toLocaleString("es-AR", { style: "currency", currency: config.code, minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <section className="conversion-panel" aria-labelledby="conversion-title">
      <div className="conversion-heading">
        <span className="conversion-mark" aria-hidden="true"><ArrowLeftRight size={19} /></span>
        <div>
          <div className="eyebrow">CONVERSIÓN</div>
          <h3 id="conversion-title">Convertidor de monedas</h3>
          <p>Valores referenciales de {currentQuote.nombre}.</p>
        </div>
      </div>

      <div className="conversion-layout">
        {/* Left Column - Inputs */}
        <div className="conversion-controls">
          {/* Quote Selector - Solo mostrar si hay más de una cotización */}
          {eligibleQuotes.length > 1 && (
            <div className="conversion-field">
              <label htmlFor="conversion-quote">Tipo de cotización</label>
              <select id="conversion-quote" value={selectedCasa} onChange={(event) => setSelectedCasa(event.target.value)}>
                {eligibleQuotes.map((item) => <option key={item.casa} value={item.casa}>{item.nombre}</option>)}
              </select>
            </div>
          )}

          <div className="conversion-field">
            <span className="conversion-label">Operación</span>
            <div className="conversion-segment" role="group" aria-label="Tipo de conversión">
              <button type="button" aria-pressed={mode === "buy"} className={mode === "buy" ? "selected" : ""} onClick={() => setMode("buy")}>
                {config.code} a ARS
              </button>
              <button type="button" aria-pressed={mode === "sell"} className={mode === "sell" ? "selected" : ""} onClick={() => setMode("sell")}>
                ARS a {config.code}
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div className="conversion-field">
            <label htmlFor="conversion-amount">{mode === "buy" ? `Cantidad en ${config.code}` : "Cantidad en ARS"}</label>
            <div className="conversion-amount">
              <span aria-hidden="true">{mode === "buy" ? config.code : "ARS"}</span>
              <input id="conversion-amount" type="text" inputMode="decimal" value={displayAmount} onChange={handleAmountChange} placeholder="0,00" aria-label={mode === "buy" ? `Cantidad en ${config.code}` : "Cantidad en pesos argentinos"} />
            </div>
          </div>

          {/* Quick Amounts */}
          <div className="conversion-field">
            <span className="conversion-label">Montos rápidos</span>
            <div className="conversion-quick-amounts">
              {(mode === "buy" ? ["100", "500", "1000", "5000"] : ["10000", "50000", "100000", "500000"]).map((quickAmount) => (
                <button type="button" key={quickAmount} onClick={() => handleQuickAmount(quickAmount)}>
                  {mode === "buy" ? `${config.code} ` : "$"}{Number(quickAmount).toLocaleString("es-AR")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Results */}
        <div className="conversion-result" aria-live="polite">
          <div className="conversion-rate-label">Cotización {mode === "buy" ? "compra" : "venta"}</div>
          <div className="conversion-rate">{formatARS(rate)}</div>
          <div className="conversion-rate-caption">por 1 {config.code}</div>
          <div className="conversion-divider" />
          <div className="conversion-equation">{mode === "buy" ? formatForeign(numericAmount) : formatARS(numericAmount)} equivalen a</div>
          <div className="conversion-total">{mode === "buy" ? formatARS(convertedAmount) : formatForeign(reverseAmount)}</div>
          <div className="conversion-currency-name">{mode === "buy" ? "Pesos argentinos" : config.name}</div>
          <div className="conversion-disclaimer"><Info size={16} aria-hidden="true" /><span>Cálculo referencial según la cotización indicada. El importe real puede variar por comisiones y condiciones del operador.</span></div>
        </div>
      </div>
    </section>
  )
}
