export function CardSkeleton({ currencyType = "dolares" }: { currencyType?: "dolares" | "euro" | "real" }) {
  const colors = {
    dolares: "bg-emerald-900/20",
    euro: "bg-indigo-900/20",
    real: "bg-amber-900/20",
  }

  const borderColors = {
    dolares: "border-emerald-800/50",
    euro: "border-indigo-800/50",
    real: "border-amber-800/50",
  }

  const pulseColors = {
    dolares: "bg-emerald-800/30",
    euro: "bg-indigo-800/30",
    real: "bg-amber-800/30",
  }

  return (
    <div
      className={`
        w-full p-5 rounded-2xl border-2 animate-pulse
        ${colors[currencyType]} ${borderColors[currencyType]}
      `}
    >
      {/* Header with flag placeholder */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-8 h-6 rounded ${pulseColors[currencyType]}`} />
        <div className="flex-1">
          <div className={`h-5 rounded w-24 mb-2 ${pulseColors[currencyType]}`} />
          <div className={`h-3 rounded w-16 ${pulseColors[currencyType]}`} />
        </div>
      </div>

      {/* Price grid */}
      <div className="grid grid-cols-2 gap-4 mb-3">
        <div>
          <div className={`h-3 rounded w-12 mb-2 ${pulseColors[currencyType]}`} />
          <div className={`h-7 rounded w-20 ${pulseColors[currencyType]}`} />
        </div>
        <div>
          <div className={`h-3 rounded w-12 mb-2 ${pulseColors[currencyType]}`} />
          <div className={`h-7 rounded w-20 ${pulseColors[currencyType]}`} />
        </div>
      </div>

      {/* Footer date */}
      <div className={`h-3 rounded w-32 ${pulseColors[currencyType]}`} />
    </div>
  )
}

export function ChartSkeleton({ currencyType = "dolares" }: { currencyType?: "dolares" | "euro" | "real" }) {
  const pulseColors = {
    dolares: "bg-emerald-800/30",
    euro: "bg-indigo-800/30",
    real: "bg-amber-800/30",
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-4 md:p-6 border border-gray-800 mb-12 animate-pulse">
      {/* Title */}
      <div className={`h-7 rounded w-64 mb-6 ${pulseColors[currencyType]}`} />
      
      {/* Filter buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`h-8 w-16 rounded-lg ${pulseColors[currencyType]}`} />
        ))}
      </div>
      
      {/* Chart area */}
      <div className="h-64 md:h-80 w-full relative">
        <div className={`absolute inset-0 rounded-lg ${pulseColors[currencyType]}`} />
        {/* Fake chart lines */}
        <div className="absolute inset-0 flex items-end justify-around px-4 pb-4">
          {[...Array(7)].map((_, i) => (
            <div 
              key={i} 
              className="w-1 bg-gray-700/50 rounded-t"
              style={{ height: `${30 + Math.random() * 50}%` }}
            />
          ))}
        </div>
      </div>
      
      {/* Footer */}
      <div className={`h-3 rounded w-48 mx-auto mt-4 ${pulseColors[currencyType]}`} />
    </div>
  )
}

export function CalculatorSkeleton({ currencyType = "dolares" }: { currencyType?: "dolares" | "euro" | "real" }) {
  const pulseColors = {
    dolares: "bg-emerald-800/30",
    euro: "bg-indigo-800/30",
    real: "bg-amber-800/30",
  }

  const borderColors = {
    dolares: "border-emerald-800/50",
    euro: "border-indigo-800/50",
    real: "border-amber-800/50",
  }

  return (
    <div className={`bg-gray-900 rounded-2xl p-6 md:p-8 border ${borderColors[currencyType]} animate-pulse`}>
      {/* Title */}
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className={`w-8 h-6 rounded ${pulseColors[currencyType]}`} />
        <div className={`h-8 rounded w-48 ${pulseColors[currencyType]}`} />
      </div>

      {/* Toggle buttons */}
      <div className="flex justify-center mb-6">
        <div className={`h-12 w-64 rounded-xl ${pulseColors[currencyType]}`} />
      </div>

      {/* Input area */}
      <div className="mb-6">
        <div className={`h-4 rounded w-32 mb-2 ${pulseColors[currencyType]}`} />
        <div className={`h-16 rounded-xl ${pulseColors[currencyType]}`} />
      </div>

      {/* Quick amounts */}
      <div className="flex flex-wrap gap-2 justify-center mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`h-10 w-24 rounded-lg ${pulseColors[currencyType]}`} />
        ))}
      </div>

      {/* Result */}
      <div className={`h-32 rounded-xl ${pulseColors[currencyType]}`} />
    </div>
  )
}
