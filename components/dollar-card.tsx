"use client"

import { USFlag, EUFlag, BRFlag } from "./flags"

interface Quote {
  moneda: string
  casa: string
  nombre: string
  compra: number
  venta: number
  fechaActualizacion: string
}

interface DollarCardProps {
  quote: Quote
  isSelected: boolean
  onSelect: () => void
  currencyType: "dolares" | "euro" | "real"
}

const getFlagForCurrency = (currencyType: string) => {
  switch (currencyType) {
    case "euro":
      return <EUFlag className="w-8 h-6 rounded" />
    case "real":
      return <BRFlag className="w-8 h-6 rounded" />
    default:
      return <USFlag className="w-8 h-6 rounded" />
  }
}

const getIconForCasa = (casa: string, currencyType: string) => {
  if (currencyType === "euro") return "🇪🇺"
  if (currencyType === "real") return "🇧🇷"

  const icons: Record<string, string> = {
    blue: "💵",
    oficial: "🏛️",
    bolsa: "📈",
    contadoconliqui: "💹",
    tarjeta: "💳",
    mayorista: "🏭",
    cripto: "₿",
    solidario: "🌐",
  }
  return icons[casa] || "💰"
}

const getColorForCasa = (casa: string, currencyType: string) => {
  if (currencyType === "euro") {
    return {
      bg: "bg-indigo-900/30",
      border: "border-indigo-700",
      text: "text-indigo-400",
    }
  }
  if (currencyType === "real") {
    return {
      bg: "bg-amber-900/30",
      border: "border-amber-700",
      text: "text-amber-400",
    }
  }

  const colors: Record<string, { bg: string; border: string; text: string }> = {
    blue: {
      bg: "bg-blue-900/30",
      border: "border-blue-700",
      text: "text-blue-400",
    },
    oficial: {
      bg: "bg-emerald-900/30",
      border: "border-emerald-700",
      text: "text-emerald-400",
    },
    bolsa: {
      bg: "bg-purple-900/30",
      border: "border-purple-700",
      text: "text-purple-400",
    },
    contadoconliqui: {
      bg: "bg-orange-900/30",
      border: "border-orange-700",
      text: "text-orange-400",
    },
    tarjeta: {
      bg: "bg-pink-900/30",
      border: "border-pink-700",
      text: "text-pink-400",
    },
    mayorista: {
      bg: "bg-cyan-900/30",
      border: "border-cyan-700",
      text: "text-cyan-400",
    },
    cripto: {
      bg: "bg-yellow-900/30",
      border: "border-yellow-700",
      text: "text-yellow-400",
    },
  }
  return (
    colors[casa] || {
      bg: "bg-gray-800/50",
      border: "border-gray-700",
      text: "text-gray-400",
    }
  )
}

export function DollarCard({ quote, isSelected, onSelect, currencyType }: DollarCardProps) {
  const colors = getColorForCasa(quote.casa, currencyType)
  const flag = getFlagForCurrency(currencyType)

  const displayName = currencyType === "euro" ? "Euro" : currencyType === "real" ? "Real Brasileño" : quote.nombre

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatPrice = (price: number | null) => {
    if (price === null || price === undefined) return "N/A"
    return price.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 2,
    })
  }

  const selectedBorderColor =
    currencyType === "euro"
      ? "border-indigo-500 ring-2 ring-indigo-500/30"
      : currencyType === "real"
        ? "border-amber-500 ring-2 ring-amber-500/30"
        : "border-emerald-500 ring-2 ring-emerald-500/30"

  const selectedTextColor =
    currencyType === "euro" ? "text-indigo-400" : currencyType === "real" ? "text-amber-400" : "text-emerald-400"

  return (
    <button
      onClick={onSelect}
      className={`
        w-full text-left p-5 rounded-2xl border-2 transition-all duration-300
        ${colors.bg} ${isSelected ? selectedBorderColor : colors.border}
        hover:scale-[1.02] hover:shadow-xl cursor-pointer
      `}
    >
      <div className="flex items-center gap-3 mb-4">
        {flag}
        <div>
          <h3 className={`font-bold text-lg ${colors.text}`}>{displayName}</h3>
          <span className="text-xs text-gray-500 uppercase tracking-wider">{quote.casa || quote.moneda}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-3">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Compra</p>
          <p className="text-xl font-bold text-gray-100">{formatPrice(quote.compra)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Venta</p>
          <p className={`text-xl font-bold ${selectedTextColor}`}>{formatPrice(quote.venta)}</p>
        </div>
      </div>

      <p className="text-xs text-gray-600">Actualizado: {formatDate(quote.fechaActualizacion)}</p>

      {isSelected && (
        <div className="mt-3 pt-3 border-t border-gray-700">
          <p className={`text-xs ${selectedTextColor} flex items-center gap-1`}>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            Seleccionado para calcular
          </p>
        </div>
      )}
    </button>
  )
}
