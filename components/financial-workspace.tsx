"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight, Banknote, Calculator, Check, ChevronDown, Clock3, Coins, History, Home, Menu, Moon, RefreshCw, ShieldCheck, ShoppingBag, Sun, TrendingUp, WalletCards, X } from "lucide-react"
import { Calculator as ConversionCalculator } from "@/components/calculator"
import { InternationalPurchaseCalculator } from "@/components/international-purchase-calculator"
import { PriceChart } from "@/components/price-chart"

interface Quote { moneda: string; casa: string; nombre: string; compra: number; venta: number; fechaActualizacion: string }
type CurrencyType = "dolares" | "euro" | "real"
type Section = "Inicio" | "Cotizaciones" | "Rendimientos" | "Compras en el exterior" | "Calculadoras" | "Historial"

const navItems: { name: Section; icon: typeof Home }[] = [
  { name: "Inicio", icon: Home }, { name: "Cotizaciones", icon: ArrowRightLeft }, { name: "Rendimientos", icon: TrendingUp },
  { name: "Compras en el exterior", icon: ShoppingBag }, { name: "Calculadoras", icon: Calculator }, { name: "Historial", icon: History },
]
const endpoints: Record<CurrencyType, string> = { dolares: "https://dolarapi.com/v1/dolares", euro: "https://dolarapi.com/v1/cotizaciones/eur", real: "https://dolarapi.com/v1/cotizaciones/brl" }
const money = (value: number, currency = "ARS") => new Intl.NumberFormat("es-AR", { style: "currency", currency, maximumFractionDigits: 2 }).format(value)
const numberValue = (value: string) => Number(value.replace(/\./g, "").replace(",", "."))
const rateDate = (value?: string) => value ? new Date(value).toLocaleString("es-AR", { dateStyle: "medium", timeStyle: "short" }) : "Sin fecha disponible"
const isNonNegativeNumber = (value: string) => value.trim() === "" || (Number.isFinite(numberValue(value)) && numberValue(value) >= 0)

async function loadQuotes(type: CurrencyType): Promise<Quote[]> {
  const response = await fetch(endpoints[type], { cache: "no-store" })
  if (!response.ok) throw new Error("No se pudieron actualizar las cotizaciones. Podés volver a intentar.")
  const data: unknown = await response.json()
  const rows = Array.isArray(data) ? data : [data]
  return rows.filter((row): row is Quote => row && typeof row === "object" && typeof row.venta === "number" && typeof row.compra === "number")
}

function formatLabel(name: string) { return name.replaceAll("contadoconliqui", "CCL").replaceAll("bolsa", "MEP").replace(/^./, (c) => c.toUpperCase()) }
const referenceOnlyQuotes = new Set(["mayorista", "tarjeta", "solidario"])
function isRetailQuote(quote: Quote) { return !referenceOnlyQuotes.has(quote.casa) && quote.compra > 0 && quote.venta > 0 }

export function FinancialWorkspace() {
  const [section, setSection] = useState<Section>("Inicio")
  const [currency, setCurrency] = useState<CurrencyType>("dolares")
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updated, setUpdated] = useState("")
  const [selected, setSelected] = useState<Quote | null>(null)
  const [dark, setDark] = useState(true)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [capital, setCapital] = useState("500.000")
  const [days, setDays] = useState("30")
  const [tna, setTna] = useState("")
  const [remuneratedLimit, setRemuneratedLimit] = useState("")
  const [plazoCapital, setPlazoCapital] = useState("500.000")
  const [plazoTna, setPlazoTna] = useState("")
  const [plazoDias, setPlazoDias] = useState("30")
  const [quoteA, setQuoteA] = useState("")
  const [quoteB, setQuoteB] = useState("")
  const [inflation, setInflation] = useState("")
  const [inflationCapital, setInflationCapital] = useState("100.000")

  const refresh = useCallback(async (type = currency) => {
    setLoading(true); setError("")
    try {
      const data = await loadQuotes(type)
      setQuotes(data)
      setSelected((current) => data.find((quote) => quote.casa === current?.casa && isRetailQuote(quote)) ?? data.find(isRetailQuote) ?? null)
      setUpdated(new Date().toISOString())
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Error inesperado al actualizar datos.") }
    finally { setLoading(false) }
  }, [currency])

  useEffect(() => { void refresh(currency) }, [currency, refresh])
  const retailQuotes = useMemo(() => quotes.filter(isRetailQuote), [quotes])
  const wholesaleReference = useMemo(() => quotes.find((quote) => quote.casa === "mayorista" && quote.venta > 0), [quotes])
  const best = useMemo(() => currency === "dolares" ? [...retailQuotes].sort((a, b) => a.venta - b.venta)[0] : undefined, [currency, retailQuotes])
  const parsedCapital = numberValue(capital)
  const parsedRate = numberValue(tna)
  const parsedLimit = numberValue(remuneratedLimit)
  const duration = Number(days)
  const validLimit = isNonNegativeNumber(remuneratedLimit)
  const interestBearingCapital = remuneratedLimit.trim() === "" ? parsedCapital : Math.min(parsedCapital, parsedLimit)
  const nonRemuneratedCapital = Math.max(0, parsedCapital - interestBearingCapital)
  const estimatedInterest = parsedCapital > 0 && tna.trim() !== "" && isNonNegativeNumber(capital) && isNonNegativeNumber(tna) && validLimit && parsedRate >= 0 && duration > 0 ? interestBearingCapital * parsedRate / 100 * duration / 365 : null
  const dBrecha = quoteA && quoteB && numberValue(quoteA) > 0 ? (numberValue(quoteB) - numberValue(quoteA)) / numberValue(quoteA) * 100 : null
  const validNumber = (value: string) => value === "" || (Number.isFinite(numberValue(value)) && numberValue(value) >= 0)

  function changeSection(item: Section) { setSection(item); setMobileMenu(false) }
  function SidebarNav({ compact = false }: { compact?: boolean }) {
    return <nav className={compact ? "mobile-nav-list" : "side-nav"} aria-label="Navegación principal">{navItems.map(({ name, icon: Icon }) => <button key={name} type="button" onClick={() => changeSection(name)} aria-current={section === name ? "page" : undefined} className={`nav-link ${section === name ? "nav-link-active" : ""}`}><Icon size={19} strokeWidth={1.8}/><span>{name}</span></button>)}</nav>
  }

  return (
    <div className={`app-shell ${dark ? "theme-dark" : "theme-light"}`}>
      <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
        <button
          className="brand"
          type="button"
          onClick={() => changeSection("Inicio")}
          aria-label="Cotiz-AR, ir al inicio"
        >
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          {!collapsed && (
            <span className="brand-name">
              Cotiz<span>-AR</span>
            </span>
          )}
        </button>
        {!collapsed && (
          <div className="workspace-label">TU CENTRO FINANCIERO</div>
        )}
        <SidebarNav />
        <div className="sidebar-bottom">
          <div className="source-status">
            <span className={`status-dot ${error ? "status-error" : ""}`} />
            {!collapsed && (
              <span>{error ? "Fuente con demora" : "Datos de mercado"}</span>
            )}
          </div>
          <button
            className="collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
          >
            <ChevronDown size={17} />
            {!collapsed && <span>Contraer menú</span>}
          </button>
        </div>
      </aside>
      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)}>
          <div
            className="mobile-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-head">
              <span className="brand-name">
                cotiz<span>-AR</span>
              </span>
              <button
                className="icon-button"
                onClick={() => setMobileMenu(false)}
                aria-label="Cerrar menú"
              >
                <X size={20} />
              </button>
            </div>
            <SidebarNav compact />
          </div>
        </div>
      )}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-start">
            <button
              className="mobile-menu-button icon-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Abrir menú"
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumb">
              <span>Tu espacio</span>
              <span className="breadcrumb-separator">/</span>
              <strong>{section}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="market-clock">
              <span className={`status-dot ${error ? "status-error" : ""}`} />
              <span>
                {loading
                  ? "Actualizando"
                  : error
                    ? "Actualización pendiente"
                    : "Mercado conectado"}
              </span>
            </div>
            <button
              className="icon-button theme-button"
              type="button"
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="refresh-button"
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              <span>{loading ? "Actualizando" : "Actualizar"}</span>
            </button>
          </div>
        </header>
        <div className="content-area">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                MERCADOS ARGENTINOS <span>•</span>{" "}
                {new Date().toLocaleDateString("es-AR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </div>
              <h1>
                {section === "Inicio" ? "Tu panorama financiero" : section}
              </h1>
              <p>
                {section === "Inicio"
                  ? "Una lectura clara del mercado, con datos y fuentes a la vista."
                  : section === "Rendimientos"
                    ? "Compará alternativas con información verificable, sin tasas inventadas."
                    : section === "Compras en el exterior"
                      ? "Estimaciones transparentes cuando existen reglas verificables."
                      : section === "Cotizaciones"
                        ? "Tipos de cambio disponibles y su última actualización."
                        : section === "Historial"
                          ? "Evolución histórica únicamente donde existe una fuente de datos."
                          : "Herramientas transparentes para explorar escenarios financieros."}
              </p>
            </div>
            <div className="source-chip">
              <ShieldCheck size={15} />
              <span>Fuentes identificadas</span>
            </div>
          </div>
          {error && (
            <div className="inline-alert" role="alert">
              <div>
                <strong>No se pudieron actualizar las cotizaciones</strong>
                <span>
                  {error}{" "}
                  {updated &&
                    `Última actualización correcta: ${rateDate(updated)}.`}
                </span>
              </div>
              <button onClick={() => void refresh()} className="retry-button">
                Reintentar
              </button>
            </div>
          )}
          {section === "Inicio" && (
            <>
              <section className="hero-panel">
                <div className="hero-copy">
                  <div className="hero-kicker">
                    <span className="hero-live-dot" /> VISTA DE MERCADO
                  </div>
                  <h2>
                    El mercado, sin
                    <br className="desktop-break" /> vueltas.
                  </h2>
                  <p>
                    Cotizaciones actualizadas y herramientas para tomar
                    decisiones con contexto.
                  </p>
                  <button
                    className="hero-action"
                    onClick={() => changeSection("Cotizaciones")}
                  >
                    Explorar cotizaciones <ArrowUpRight size={17} />
                  </button>
                </div>
                <div className="hero-rate">
                  <span className="hero-rate-label">
                    DÓLAR DE MENOR VENTA DISPONIBLE
                  </span>
                  {loading && !best ? (
                    <div className="rate-skeleton" />
                  ) : best ? (
                    <>
                      <strong>{money(best.venta)}</strong>
                      <span>
                        {formatLabel(best.casa)}{" "}
                        <span className="hero-rate-separator">·</span> venta
                      </span>
                      <small>
                        Fuente: DolarApi · {rateDate(best.fechaActualizacion)}
                      </small>
                    </>
                  ) : (
                    <>
                      <strong className="unavailable-value">Sin datos</strong>
                      <span>La fuente no respondió</span>
                    </>
                  )}
                </div>
                <div className="hero-watermark" aria-hidden="true">
                  $
                </div>
              </section>
              <section className="section-block">
                <div className="section-title-row">
                  <div>
                    <div className="eyebrow">TIPOS DE CAMBIO</div>
                    <h2>Un vistazo al dólar</h2>
                  </div>
                  <button
                    className="text-action"
                    onClick={() => changeSection("Cotizaciones")}
                  >
                    Ver todas <ArrowUpRight size={15} />
                  </button>
                </div>
                <QuoteGrid
                  quotes={retailQuotes}
                  loading={loading}
                  onChoose={(quote) => {
                    setSelected(quote);
                    setSection("Cotizaciones");
                  }}
                  limit={4}
                />
              </section>
              <div className="dashboard-lower">
                <section className="surface panel-yield">
                  <div className="panel-heading">
                    <div className="panel-icon">
                      <TrendingUp size={19} />
                    </div>
                    <div>
                      <h3>Rendimientos</h3>
                      <p>Comparación responsable</p>
                    </div>
                  </div>
                  <div className="empty-finance">
                    <div className="empty-icon">
                      <WalletCards size={21} />
                    </div>
                    <div>
                      <strong>Tasas no disponibles</strong>
                      <p>
                        No hay una fuente oficial verificada configurada para
                        billeteras o FCI.
                      </p>
                    </div>
                  </div>
                  <button
                    className="text-action"
                    onClick={() => changeSection("Rendimientos")}
                  >
                    Ver comparador <ArrowRightLeft size={15} />
                  </button>
                </section>
                <section className="surface panel-activity">
                  <div className="panel-heading">
                    <div className="panel-icon panel-icon-blue">
                      <Clock3 size={19} />
                    </div>
                    <div>
                      <h3>Actividad de datos</h3>
                      <p>Estado de las fuentes</p>
                    </div>
                  </div>
                  <div className="activity-row">
                    <span className="activity-dot" />
                    <div>
                      <strong>Cotizaciones</strong>
                      <span>
                        {updated
                          ? `Actualizado ${rateDate(updated)}`
                          : loading
                            ? "Consultando DolarApi…"
                            : "Sin actualización reciente"}
                      </span>
                    </div>
                    <span className="activity-source">DolarApi</span>
                  </div>
                  <div className="activity-row">
                    <span className="activity-dot activity-dot-muted" />
                    <div>
                      <strong>Historial del dólar</strong>
                      <span>Disponible según cobertura de ArgentinaDatos</span>
                    </div>
                    <span className="activity-source">ArgentinaDatos</span>
                  </div>
                  <div className="activity-row">
                    <span className="activity-dot activity-dot-muted" />
                    <div>
                      <strong>Tasas de rendimientos</strong>
                      <span>Sin fuente verificada configurada</span>
                    </div>
                    <span className="activity-source">No disponible</span>
                  </div>
                </section>
              </div>
              <section className="surface chart-section">
                <div className="section-title-row">
                  <div>
                    <div className="eyebrow">EVOLUCIÓN DISPONIBLE</div>
                    <h2>Seguimiento del dólar</h2>
                  </div>
                  <span className="history-window">
                    Últimos 30 registros disponibles
                  </span>
                </div>
                <PriceChart currencyType="dolares" />
              </section>
            </>
          )}
          {section === "Cotizaciones" && (
            <>
              <div className="currency-tabs" role="tablist" aria-label="Moneda">
                {(["dolares", "euro", "real"] as CurrencyType[]).map((type) => (
                  <button
                    key={type}
                    role="tab"
                    aria-selected={currency === type}
                    className={
                      currency === type ? "currency-tab active" : "currency-tab"
                    }
                    onClick={() => setCurrency(type)}
                  >
                    {type === "dolares"
                      ? "Dólar USD"
                      : type === "euro"
                        ? "Euro EUR"
                        : "Real BRL"}
                  </button>
                ))}
              </div>
              <div className="section-title-row quotes-heading">
                <div>
                  <h2>
                    {currency === "dolares"
                      ? "Cotizaciones del dólar"
                      : currency === "euro"
                        ? "Cotización del euro"
                        : "Cotización del real"}
                  </h2>
                  <p className="muted-copy">
                    {updated
                      ? `Actualizado ${rateDate(updated)} · Fuente: DolarApi`
                      : "Fuente: DolarApi"}
                  </p>
                </div>
                <span className="count-chip">
                  {retailQuotes.length}{" "}
                  {retailQuotes.length === 1 ? "cotización" : "cotizaciones"}
                </span>
              </div>
              <QuoteGrid
                quotes={retailQuotes}
                loading={loading}
                onChoose={setSelected}
              />
              {currency === "dolares" && wholesaleReference && (
                <div className="surface section-title-row" role="note">
                  <div>
                    <div className="eyebrow">
                      REFERENCIA ECONÓMICA · NO MINORISTA
                    </div>
                    <h3>Dólar mayorista</h3>
                    <p className="muted-copy">
                      No es una alternativa minorista de compra o venta.
                      DolarApi ·{" "}
                      {rateDate(wholesaleReference.fechaActualizacion)}
                    </p>
                  </div>
                  <strong>{money(wholesaleReference.venta)}</strong>
                </div>
              )}
              {currency === "dolares" && <SpreadPanel quotes={retailQuotes} />}
              <div className="source-footnote">
                <ShieldCheck size={16} />
                <span>
                  Datos servidos por{" "}
                  <a
                    href="https://dolarapi.com"
                    target="_blank"
                    rel="noreferrer"
                  >
                    DolarApi
                  </a>
                  . Valores referenciales, pueden diferir de los aplicados por
                  cada operador.
                </span>
              </div>
              {selected && isRetailQuote(selected) && (
                <ConversionCalculator
                  quote={selected}
                  allQuotes={retailQuotes}
                  currencyType={currency}
                />
              )}
            </>
          )}
          {section === "Rendimientos" && (
            <>
              <div className="notice-panel">
                <ShieldCheck size={19} />
                <div>
                  <strong>No hay tasas actuales verificadas</strong>
                  <p>
                    Las tasas, topes y condiciones de Mercado Pago, Ualá,
                    Personal Pay, Naranja X, bancos y FCI no están conectadas a
                    fuentes oficiales en este proyecto. No mostramos valores
                    estimados como si fueran datos vigentes.
                  </p>
                </div>
              </div>
              <div className="section-title-row">
                <div>
                  <div className="eyebrow">SIMULADOR MANUAL</div>
                  <h2>Explorá un escenario</h2>
                  <p className="muted-copy">
                    Ingresá la TNA publicada por la entidad. El resultado es una
                    aproximación matemática, no una oferta ni una ganancia
                    garantizada.
                  </p>
                </div>
              </div>
              <div className="simulator-layout">
                <div className="surface form-panel">
                  <Field
                    label="Capital en pesos"
                    id="capital"
                    value={capital}
                    onChange={setCapital}
                    prefix="$"
                  />
                  <Field
                    label="TNA publicada (%)"
                    id="tna"
                    value={tna}
                    onChange={setTna}
                    placeholder="Ingresá la tasa vigente"
                    suffix="%"
                  />
                  <Field
                    label="Tope remunerado (opcional)"
                    id="yield-limit"
                    value={remuneratedLimit}
                    onChange={setRemuneratedLimit}
                    prefix="$"
                    placeholder="Sin tope informado"
                  />
                  <label className="field-label" htmlFor="days">
                    Plazo de simulación
                  </label>
                  <select
                    id="days"
                    className="form-control"
                    value={days}
                    onChange={(event) => setDays(event.target.value)}
                  >
                    <option value="7">7 días</option>
                    <option value="30">30 días</option>
                    <option value="90">90 días</option>
                    <option value="365">365 días</option>
                  </select>
                  <p className="field-help">
                    La simulación aplica interés simple proporcional: capital ×
                    TNA × días / 365. No contempla impuestos, comisiones ni
                    variaciones futuras de tasa. La tasa y el tope son datos
                    ingresados manualmente; no se guardan ni se verifican.
                  </p>
                </div>
                <div className="surface result-panel">
                  <span className="eyebrow">RESULTADO ESTIMADO</span>
                  {estimatedInterest !== null &&
                  Number.isFinite(estimatedInterest) ? (
                    <>
                      <div className="result-amount">
                        {money(parsedCapital + estimatedInterest)}
                      </div>
                      <div className="result-subline">
                        Capital final estimado en {duration} días
                      </div>
                      <div className="result-breakdown">
                        <span>Capital inicial</span>
                        <strong>{money(parsedCapital)}</strong>
                        <span>Capital dentro del tope</span>
                        <strong>{money(interestBearingCapital)}</strong>
                        <span>Saldo sobre el tope</span>
                        <strong>{money(nonRemuneratedCapital)}</strong>
                        <span>Interés estimado</span>
                        <strong>{money(estimatedInterest)}</strong>
                      </div>
                    </>
                  ) : (
                    <div className="result-empty">
                      <Coins size={25} />
                      <p>
                        Completá un capital, una TNA y un plazo para ver una
                        estimación.
                      </p>
                    </div>
                  )}
                  <div className="result-warning">
                    Estimación ilustrativa. La tasa puede cambiar y el resultado
                    real depende del producto y sus condiciones.
                  </div>
                </div>
              </div>
            </>
          )}
          {section === "Compras en el exterior" && (
            <InternationalPurchaseCalculator
              quotes={quotes}
              updatedAt={updated}
            />
          )}
          {section === "Calculadoras" && (
            <>
              <div className="calculator-tabs">
                <a href="#conversion">Conversión</a>
                <a href="#yield-calculator">Rendimientos</a>
                <a href="#fixed-term">Plazo fijo</a>
                <a href="#inflation">Inflación</a>
                <a href="#gap">Brecha</a>
              </div>
              <section
                id="conversion"
                className="section-block calculator-block"
              >
                <div className="eyebrow">CONVERSIÓN</div>
                <h2>Pesos y moneda extranjera</h2>
                {retailQuotes.length > 0 && selected ? (
                  <ConversionCalculator
                    quote={isRetailQuote(selected) ? selected : retailQuotes[0]}
                    allQuotes={retailQuotes}
                    currencyType={currency}
                  />
                ) : (
                  <div className="surface unavailable-panel">
                    <Banknote size={21} />
                    <span>
                      {loading
                        ? "Cargando cotizaciones…"
                        : "Cotizaciones no disponibles. La conversión requiere un tipo de cambio actual."}
                    </span>
                  </div>
                )}
                <div className="currency-tabs compact-tabs">
                  {(["dolares", "euro", "real"] as CurrencyType[]).map(
                    (type) => (
                      <button
                        key={type}
                        className={
                          currency === type
                            ? "currency-tab active"
                            : "currency-tab"
                        }
                        onClick={() => setCurrency(type)}
                      >
                        {type === "dolares"
                          ? "USD"
                          : type === "euro"
                            ? "EUR"
                            : "BRL"}
                      </button>
                    ),
                  )}
                </div>
              </section>
              <section
                id="yield-calculator"
                className="section-block calculator-block"
              >
                <div className="eyebrow">RENDIMIENTO ESTIMADO</div>
                <h2>Interés según TNA</h2>
                <SimulatorFields
                  capital={capital}
                  setCapital={setCapital}
                  tna={tna}
                  setTna={setTna}
                  days={days}
                  setDays={setDays}
                  interest={estimatedInterest}
                />
              </section>
              <section
                id="fixed-term"
                className="section-block calculator-block"
              >
                <div className="eyebrow">PLAZO FIJO TRADICIONAL</div>
                <h2>Interés proporcional estimado</h2>
                <div className="surface calculator-form-grid">
                  <Field
                    label="Capital inicial"
                    id="fixed-capital"
                    value={plazoCapital}
                    onChange={setPlazoCapital}
                    prefix="$"
                  />
                  <Field
                    label="TNA (%)"
                    id="fixed-rate"
                    value={plazoTna}
                    onChange={setPlazoTna}
                    suffix="%"
                    placeholder="Tasa informada por el banco"
                  />
                  <Field
                    label="Plazo (días)"
                    id="fixed-days"
                    value={plazoDias}
                    onChange={setPlazoDias}
                    suffix="días"
                  />
                  <div className="inline-calculation">
                    <span>Interés estimado</span>
                    <strong>
                      {plazoCapital.trim() !== "" &&
                      validNumber(plazoCapital) &&
                      plazoTna.trim() !== "" &&
                      validNumber(plazoTna) &&
                      validNumber(plazoDias) &&
                      numberValue(plazoCapital) > 0 &&
                      numberValue(plazoTna) >= 0 &&
                      numberValue(plazoDias) > 0
                        ? money(
                            (((numberValue(plazoCapital) *
                              numberValue(plazoTna)) /
                              100) *
                              numberValue(plazoDias)) /
                              365,
                          )
                        : "—"}
                    </strong>
                    <span>
                      Capital final:{" "}
                      {plazoCapital.trim() !== "" &&
                      validNumber(plazoCapital) &&
                      plazoTna.trim() !== "" &&
                      validNumber(plazoTna) &&
                      validNumber(plazoDias) &&
                      numberValue(plazoCapital) > 0 &&
                      numberValue(plazoTna) >= 0 &&
                      numberValue(plazoDias) > 0
                        ? money(
                            numberValue(plazoCapital) *
                              (1 +
                                ((numberValue(plazoTna) / 100) *
                                  numberValue(plazoDias)) /
                                  365),
                          )
                        : "—"}
                    </span>
                  </div>
                </div>
                <p className="field-help">
                  Cálculo lineal sin renovación, impuestos ni comisiones. Un
                  plazo fijo UVA requiere datos UVA que no están disponibles
                  aquí.
                </p>
              </section>
              <section
                id="inflation"
                className="section-block calculator-block"
              >
                <div className="eyebrow">PODER ADQUISITIVO</div>
                <h2>Actualización por inflación</h2>
                <div className="surface calculator-form-grid">
                  <Field
                    label="Monto de referencia"
                    id="inflation-capital"
                    value={inflationCapital}
                    onChange={setInflationCapital}
                    prefix="$"
                  />
                  <Field
                    label="Inflación acumulada (%)"
                    id="inflation-rate"
                    value={inflation}
                    onChange={setInflation}
                    suffix="%"
                    placeholder="Ingresá un dato publicado"
                  />
                  <div className="inline-calculation">
                    <span>Valor equivalente estimado</span>
                    <strong>
                      {inflation.trim() !== "" &&
                      validNumber(inflation) &&
                      validNumber(inflationCapital)
                        ? money(
                            numberValue(inflationCapital) *
                              (1 + numberValue(inflation) / 100),
                          )
                        : "—"}
                    </strong>
                    <span>
                      Calculado con el porcentaje acumulado ingresado.
                    </span>
                  </div>
                </div>
                <p className="field-help">
                  No conectamos aún una serie oficial de IPC. Ingresá el
                  porcentaje publicado por INDEC u otra fuente verificable; no
                  se aplica una tasa ficticia.
                </p>
              </section>
              <section id="gap" className="section-block calculator-block">
                <div className="eyebrow">BRECHA CAMBIARIA</div>
                <h2>Diferencia entre dos valores</h2>
                <div className="surface compare-form">
                  <Field
                    label="Valor base"
                    id="calc-quote-a"
                    value={quoteA}
                    onChange={setQuoteA}
                    prefix="$"
                  />
                  <Field
                    label="Valor a comparar"
                    id="calc-quote-b"
                    value={quoteB}
                    onChange={setQuoteB}
                    prefix="$"
                  />
                  <div className="compare-result">
                    <span>Brecha porcentual</span>
                    <strong>
                      {dBrecha !== null && Number.isFinite(dBrecha)
                        ? `${dBrecha.toLocaleString("es-AR", { maximumFractionDigits: 2 })}%`
                        : "—"}
                    </strong>
                    <small>
                      {quoteA && quoteB
                        ? `Diferencia absoluta: ${money(numberValue(quoteB) - numberValue(quoteA))}`
                        : "Completá ambos valores"}
                    </small>
                  </div>
                </div>
              </section>
            </>
          )}
          {section === "Historial" && (
            <>
              <div className="notice-panel">
                <History size={19} />
                <div>
                  <strong>Historial según disponibilidad de la fuente</strong>
                  <p>
                    Los registros históricos se consultan a ArgentinaDatos. Si
                    el servicio no entrega datos, no se generan valores de
                    ejemplo ni series simuladas.
                  </p>
                </div>
              </div>
              <section className="surface chart-section history-chart">
                <div className="section-title-row">
                  <div>
                    <div className="eyebrow">DÓLAR · ARGENTINADATOS</div>
                    <h2>Variación histórica</h2>
                  </div>
                  <span className="history-window">Cobertura disponible</span>
                </div>
                <PriceChart currencyType="dolares" />
              </section>
              <div className="surface history-note">
                <Clock3 size={18} />
                <p>
                  La serie histórica visible corresponde a la cobertura que
                  publique la fuente. No se infiere historial de euro, real,
                  inflación o rendimientos si no hay datos verificables.
                </p>
              </div>
            </>
          )}
          <footer className="page-footer">
            <span>Cotiz-AR · Información financiera referencial</span>
            <span>
              Las cotizaciones y estimaciones no constituyen asesoramiento
              financiero.
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function QuoteGrid({ quotes, loading, onChoose, limit }: { quotes: Quote[]; loading: boolean; onChoose: (quote: Quote) => void; limit?: number }) {
  if (loading && quotes.length === 0) return <div className="quote-grid">{[0,1,2,3].slice(0, limit ?? 4).map((n) => <div className="quote-card quote-skeleton" key={n}><span/><span/><span/></div>)}</div>
  if (!quotes.length) return <div className="surface unavailable-panel"><Banknote size={20}/><span>No hay cotizaciones disponibles en este momento. Probá actualizar nuevamente.</span></div>
  return <div className="quote-grid">{quotes.slice(0, limit).map((quote) => <button key={`${quote.moneda}-${quote.casa}`} className="quote-card" onClick={() => onChoose(quote)}><div className="quote-card-head"><span className="quote-symbol">{quote.casa === "blue" ? "B" : quote.casa === "oficial" ? "O" : quote.casa === "bolsa" ? "M" : quote.casa === "contadoconliqui" ? "C" : quote.casa?.slice(0, 1).toUpperCase() || "₳"}</span><span className="quote-name">{formatLabel(quote.nombre || quote.casa)}</span><ArrowUpRight size={15} className="quote-open"/></div><strong className="quote-price">{money(quote.venta)}</strong><div className="quote-bottom"><span>Compra <b>{money(quote.compra)}</b></span><span>{rateDate(quote.fechaActualizacion)}</span></div><span className="quote-source">DolarApi · referencial</span></button>)}</div>
}

function SpreadPanel({ quotes, expanded = false }: { quotes: Quote[]; expanded?: boolean }) {
  const available = quotes.filter((quote) => quote.venta > 0)
  const low = [...available].sort((a, b) => a.venta - b.venta)[0]
  const high = [...available].sort((a, b) => b.venta - a.venta)[0]
  if (!low || !high || low.casa === high.casa) return <div className="surface unavailable-panel"><ArrowRightLeft size={19}/><span>Se necesitan al menos dos cotizaciones para calcular una brecha.</span></div>
  const difference = high.venta - low.venta
  const percentage = difference / low.venta * 100
  return <section className={`surface spread-panel ${expanded ? "spread-expanded" : ""}`}><div className="spread-heading"><div><div className="eyebrow">BRECHA ENTRE COTIZACIONES</div><h3>Diferencia observada</h3></div><span className="informational-badge">Informativa</span></div><div className="spread-values"><div><span>Menor venta · {formatLabel(low.casa)}</span><strong>{money(low.venta)}</strong></div><ArrowRightLeft className="spread-arrow" size={21}/><div><span>Mayor venta · {formatLabel(high.casa)}</span><strong>{money(high.venta)}</strong></div><div className="spread-result"><strong>{percentage.toLocaleString("es-AR", { maximumFractionDigits: 2 })}%</strong><span>{money(difference)} de diferencia</span></div></div><p>Comparación matemática de los valores publicados. No contempla comisiones, impuestos, límites ni disponibilidad operativa.</p></section>
}

function Field({ label, id, value, onChange, prefix, suffix, placeholder }: { label: string; id: string; value: string; onChange: (value: string) => void; prefix?: string; suffix?: string; placeholder?: string }) {
  return <div className="field-wrap"><label className="field-label" htmlFor={id}>{label}</label><div className="input-shell">{prefix && <span>{prefix}</span>}<input id={id} type="text" inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder || "0"} aria-invalid={value.trim() !== "" && !isNonNegativeNumber(value)}/>{suffix && <span>{suffix}</span>}</div></div>
}

function SimulatorFields({ capital, setCapital, tna, setTna, days, setDays, interest }: { capital: string; setCapital: (value: string) => void; tna: string; setTna: (value: string) => void; days: string; setDays: (value: string) => void; interest: number | null }) {
  return <div className="simulator-layout"><div className="surface form-panel"><Field label="Capital en pesos" id="capital-inline" value={capital} onChange={setCapital} prefix="$"/><Field label="TNA publicada (%)" id="tna-inline" value={tna} onChange={setTna} placeholder="Ingresá la tasa" suffix="%"/><label className="field-label" htmlFor="days-inline">Plazo de simulación</label><select id="days-inline" className="form-control" value={days} onChange={(event) => setDays(event.target.value)}><option value="7">7 días</option><option value="30">30 días</option><option value="90">90 días</option><option value="365">365 días</option></select></div><div className="surface result-panel"><span className="eyebrow">INTERÉS SIMPLE ESTIMADO</span><div className="result-amount">{interest !== null && Number.isFinite(interest) ? money(interest) : "—"}</div><p className="result-subline">Interés antes de impuestos y comisiones</p><div className="result-warning">Estimación matemática: capital × TNA × días / 365. No es una tasa de mercado ni una ganancia garantizada.</div></div></div>
}
