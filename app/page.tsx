"use client";

import { useMemo, useState } from "react";

type RequestState = {
  ok: boolean;
  status: number | null;
  url: string;
  data: unknown;
  error?: string;
};

type SearchRow = {
  boat_uid?: string;
  builder?: string;
  model?: string;
  year?: number;
  price?: {
    display?: string;
  };
  countries?: string[];
};

type StatsPayload = {
  data?: {
    sample_size?: number;
    average_price?: number;
    median_price?: number;
    average_year?: number;
    price_by_year?: Array<{
      year: number;
      count: number;
      median_price?: number;
    }>;
    country_breakdown?: Array<{
      country: string;
      count: number;
      percentage?: number;
    }>;
  };
};

const API_BASE_URL = process.env.NEXT_PUBLIC_BOATS_API_BASE_URL || "/boats-api";

const formatEuro = (value: unknown) => {
  if (typeof value !== "number") return "n/a";

  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
};

async function fetchJson(url: string): Promise<RequestState> {
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    return {
      ok: response.ok,
      status: response.status,
      url,
      data,
      error: response.ok ? undefined : `HTTP ${response.status}`,
    };
  } catch (error) {
    return {
      ok: false,
      status: null,
      url,
      data: null,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export default function Home() {
  const [query, setQuery] = useState("axopar");
  const [searchState, setSearchState] = useState<RequestState | null>(null);
  const [statsState, setStatsState] = useState<RequestState | null>(null);
  const [adminState, setAdminState] = useState<RequestState | null>(null);
  const [loading, setLoading] = useState(false);

  const cleanQuery = query.trim() || "axopar";
  const urls = useMemo(() => {
    const encodedQuery = encodeURIComponent(cleanQuery);

    return {
      search: `${API_BASE_URL}/api/v1/search?q=${encodedQuery}&per_page=3`,
      stats: `${API_BASE_URL}/api/v1/search/stats?q=${encodedQuery}`,
      admin: "/api/admin-analytics",
    };
  }, [cleanQuery]);

  const runPublicTests = async () => {
    setLoading(true);
    setSearchState(null);
    setStatsState(null);

    const [search, stats] = await Promise.all([
      fetchJson(urls.search),
      fetchJson(urls.stats),
    ]);

    setSearchState(search);
    setStatsState(stats);
    setLoading(false);
  };

  const runAdminTest = async () => {
    setAdminState(null);
    setAdminState(await fetchJson(urls.admin));
  };

  const stats = statsState?.data as StatsPayload | null;
  const boats = Array.isArray((searchState?.data as { data?: unknown })?.data)
    ? (((searchState?.data as { data: SearchRow[] }).data) as SearchRow[])
    : [];

  return (
    <main className="shell">
      <section className="intro">
        <div>
          <p className="label">Batoo API smoke test</p>
          <h1>Search e stats, in una pagina sola.</h1>
          <p className="copy">
            Questa demo usa un proxy same-origin <code>{API_BASE_URL}</code> e verifica che il backend
            production risponda sia alla ricerca sia alle statistiche di mercato.
          </p>
        </div>
        <div className="config">
          <span>Proxy pubblico</span>
          <strong>{API_BASE_URL}</strong>
          <span>Target atteso</span>
          <strong>https://batoo-api.65-108-208-5.nip.io</strong>
        </div>
      </section>

      <section className="controls" aria-label="API test controls">
        <label>
          Query
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="axopar"
          />
        </label>
        <button onClick={runPublicTests} disabled={loading}>
          {loading ? "Testing..." : "Test search + stats"}
        </button>
        <button className="secondary" onClick={runAdminTest}>
          Test admin analytics
        </button>
      </section>

      <section className="grid">
        <article className="panel">
          <PanelHeader title="Search" state={searchState} />
          <code className="endpoint">{urls.search}</code>
          {boats.length > 0 ? (
            <div className="list">
              {boats.map((boat) => (
                <div className="row" key={boat.boat_uid || `${boat.builder}-${boat.model}`}>
                  <div>
                    <strong>
                      {boat.builder || "Builder"} {boat.model || ""}
                    </strong>
                    <span>
                      {boat.year || "n/a"} · {(boat.countries || []).join(", ") || "country n/a"}
                    </span>
                  </div>
                  <b>{boat.price?.display || "price n/a"}</b>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState state={searchState} />
          )}
        </article>

        <article className="panel">
          <PanelHeader title="Stats" state={statsState} />
          <code className="endpoint">{urls.stats}</code>
          {stats?.data ? (
            <>
              <div className="metrics">
                <Metric label="Sample" value={stats.data.sample_size?.toLocaleString("it-IT") || "n/a"} />
                <Metric label="Average" value={formatEuro(stats.data.average_price)} />
                <Metric label="Median" value={formatEuro(stats.data.median_price)} />
                <Metric label="Avg year" value={stats.data.average_year?.toString() || "n/a"} />
              </div>
              <div className="smallTable">
                {(stats.data.country_breakdown || []).slice(0, 5).map((country) => (
                  <div key={country.country}>
                    <span>{country.country}</span>
                    <strong>
                      {country.count} listings
                      {typeof country.percentage === "number" ? ` · ${country.percentage}%` : ""}
                    </strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState state={statsState} />
          )}
        </article>

        <article className="panel wide">
          <PanelHeader title="Admin analytics" state={adminState} />
          <code className="endpoint">{urls.admin}</code>
          <p className="copy compact">
            Questo test usa una API route server-side e richiede <code>BATOO_ADMIN_API_KEY</code>.
            Se la variabile manca, il risultato atteso è <code>501</code>.
          </p>
          <JsonBlock state={adminState} />
        </article>
      </section>

      <section className="jsonGrid">
        <JsonBlock title="Search raw JSON" state={searchState} />
        <JsonBlock title="Stats raw JSON" state={statsState} />
      </section>
    </main>
  );
}

function PanelHeader({
  title,
  state,
}: {
  title: string;
  state: RequestState | null;
}) {
  const label = state ? (state.ok ? "OK" : "Error") : "Idle";

  return (
    <header className="panelHeader">
      <h2>{title}</h2>
      <span className={`status ${state?.ok ? "ok" : state ? "bad" : ""}`}>
        {label}
        {state?.status ? ` · ${state.status}` : ""}
      </span>
    </header>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function EmptyState({ state }: { state: RequestState | null }) {
  if (!state) return <p className="empty">Esegui il test per vedere la risposta.</p>;
  if (state.error) return <p className="empty error">{state.error}</p>;

  return <p className="empty">Nessun dato sintetico disponibile. Controlla il JSON raw.</p>;
}

function JsonBlock({
  title,
  state,
}: {
  title?: string;
  state: RequestState | null;
}) {
  return (
    <details className="json" open={Boolean(state?.error)}>
      <summary>{title || "Raw JSON"}</summary>
      <pre>
        {state
          ? JSON.stringify(
              {
                status: state.status,
                url: state.url,
                data: state.data,
                error: state.error,
              },
              null,
              2,
            )
          : "No request yet."}
      </pre>
    </details>
  );
}
