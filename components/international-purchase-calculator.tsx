"use client"

import { useMemo, useState } from "react"
import { Info, ShieldCheck } from "lucide-react"

interface Quote {
  casa: string
  nombre: string
  compra: number
  venta: number
  fechaActualizacion: string
}

interface InternationalPurchaseCalculatorProps {
  quotes: Quote[]
  updatedAt: string
}

const platformsByType = {
  videojuegos: ["Steam", "PlayStation", "Xbox", "Epic Games", "Otra plataforma"],
  digital: ["Netflix", "Spotify", "YouTube Premium", "Otro servicio"],
  other: ["Otra compra internacional"],
} as const

const paymentMethods = [
  "Tarjeta bancaria argentina",
  "ARQ · tarjeta Local",
  "ARQ · tarjeta Global",
  "AstroPay · tarjeta Local",
  "AstroPay · tarjeta Global",
  "Pago con dólares propios",
] as const

function formatARS(value: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(value)
}

function parseAmount(value: string) {
  const parsed = Number(value.replace(/\./g, "").replace(",", "."))
  return Number.isFinite(parsed) ? parsed : 0
}

export function InternationalPurchaseCalculator({ quotes, updatedAt }: InternationalPurchaseCalculatorProps) {
  const [amount, setAmount] = useState("10")
  const [purchaseType, setPurchaseType] = useState<keyof typeof platformsByType>("videojuegos")
  const [platform, setPlatform] = useState<string>(platformsByType.videojuegos[0])
  const [paymentMethod, setPaymentMethod] = useState<(typeof paymentMethods)[number]>(paymentMethods[0])
  const amountUSD = parseAmount(amount)
  const officialQuote = useMemo(() => quotes.find((quote) => quote.casa === "oficial" && quote.venta > 0), [quotes])
  const baseARS = officialQuote && amountUSD > 0 ? amountUSD * officialQuote.venta : null
  const quoteUpdatedAt = officialQuote?.fechaActualizacion || updatedAt

  function changePurchaseType(type: keyof typeof platformsByType) {
    setPurchaseType(type)
    setPlatform(platformsByType[type][0])
  }

  return (
    <section className="section-block" aria-labelledby="purchase-tool-title">
      <div className="section-title-row">
        <div>
          <div className="eyebrow">ESTIMADOR DE COSTOS</div>
          <h2 id="purchase-tool-title">Compras en el exterior</h2>
          <p>Compará la referencia en pesos y revisá qué conceptos todavía requieren confirmación.</p>
        </div>
        <span className="informational-badge"><ShieldCheck size={15} /> Sin reglas fiscales verificadas</span>
      </div>

      <div className="simulator-layout">
        <div className="surface form-panel">
          <label className="field-label" htmlFor="purchase-usd">Importe en USD</label>
          <div className="conversion-amount"><span aria-hidden="true">USD</span><input id="purchase-usd" inputMode="decimal" autoComplete="off" value={amount} onChange={(event) => setAmount(event.target.value)} aria-invalid={amount.trim() !== "" && amountUSD <= 0} aria-describedby="purchase-amount-help" /></div>
          <p className="field-help" id="purchase-amount-help">Ingresá un monto mayor que cero; podés usar coma para decimales.</p>

          <label className="field-label" htmlFor="purchase-type">Tipo de compra</label>
          <select id="purchase-type" className="form-control" value={purchaseType} onChange={(event) => changePurchaseType(event.target.value as keyof typeof platformsByType)}>
            <option value="videojuegos">Videojuegos</option>
            <option value="digital">Suscripciones y servicios digitales</option>
            <option value="other">Otras compras internacionales</option>
          </select>

          <label className="field-label" htmlFor="purchase-platform">Plataforma o servicio <span>(opcional)</span></label>
          <select id="purchase-platform" className="form-control" value={platform} onChange={(event) => setPlatform(event.target.value)}>
            {platformsByType[purchaseType].map((option) => <option key={option} value={option}>{option}</option>)}
          </select>

          <label className="field-label" htmlFor="purchase-payment">Medio de pago</label>
          <select id="purchase-payment" className="form-control" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as (typeof paymentMethods)[number])}>
            {paymentMethods.map((method) => <option key={method} value={method}>{method}</option>)}
          </select>
        </div>

        <div className="surface result-panel" aria-live="polite">
          <div className="eyebrow">REFERENCIA, NO TOTAL A PAGAR</div>
          <div className="result-breakdown"><span>Importe original</span><strong>{amountUSD > 0 ? `USD ${amountUSD.toLocaleString("es-AR", { maximumFractionDigits: 2 })}` : "—"}</strong><span>Cotización oficial de venta</span><strong>{officialQuote ? formatARS(officialQuote.venta) : "No disponible"}</strong><span>Subtotal antes de impuestos y comisiones</span><strong>{baseARS !== null ? formatARS(baseARS) : "No disponible"}</strong></div>
          <div className="conversion-divider" />
          <div className="result-breakdown"><span>Impuestos, percepciones y comisiones</span><strong>No verificados</strong><span>Costo final para {paymentMethod}</span><strong>No disponible</strong></div>
          <div className="notice-panel"><Info size={17} /><p>No hay reglas verificadas para combinar el tipo de compra, la plataforma y este medio de pago. No se aplican porcentajes ni se asume compatibilidad.</p></div>
          <p className="muted-copy">{officialQuote ? `Fuente de la cotización base: DolarApi · ${officialQuote.nombre} · ${quoteUpdatedAt ? new Date(quoteUpdatedAt).toLocaleString("es-AR") : "sin fecha informada"}` : "La cotización oficial de venta no está disponible ahora."}</p>
        </div>
      </div>
      <p className="muted-copy">El subtotal es una referencia matemática previa a impuestos, percepciones, comisiones y condiciones del emisor. No representa el importe final del resumen ni asesoramiento fiscal.</p>
    </section>
  )
}
