function isLocalDevelopmentHost(hostname: string) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    /^10\./.test(hostname) ||
    /^192\.168\./.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
  );
}

function getDefaultApiBaseUrl() {
  if (isLocalDevelopmentHost(window.location.hostname)) {
    return `http://${window.location.hostname === "::1" ? "localhost" : window.location.hostname}:4000/api`;
  }

  return "https://t-sum.onrender.com/api";
}

function normalizeApiBaseUrl(value: string) {
  const normalized = value.trim().replace(/\/+$/, "");

  // 배포 환경변수에 백엔드 origin만 입력해도 실제 API 경로로 연결되게 한다.
  // /api 외의 명시적인 경로를 사용하는 경우에는 해당 경로를 그대로 존중한다.
  try {
    const url = new URL(normalized);
    if (!url.pathname || url.pathname === "/") {
      url.pathname = "/api";
    }
    return url.toString().replace(/\/$/, "");
  } catch {
    return normalized === "" || normalized === "/" ? "/api" : normalized;
  }
}

export const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL || getDefaultApiBaseUrl()
);

const AUTH_TOKEN_KEY = "goldenCafe.authToken";

export function getStoredToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

export type TimeValue = "dawn" | "morning" | "lunch" | "afternoon" | "evening" | "night";

export const DEFAULT_CATEGORY_CODE = "COFFEE_BEVERAGE";

export type BusinessCategory = {
  code: string;
  name: string;
  label: string;
};

export type DataQuality = {
  score: number;
  grade: string;
  warnings: string[];
  factors?: Record<string, unknown>;
};

export type RecommendationItem = {
  rank: number;
  areaFeatureId?: string | null;
  districtId?: string | null;
  areaCode: string;
  areaName: string;
  score: number;
  baseScore?: number;
  reliabilityFactor?: number;
  recommendationTier?: string;
  reviewRequired?: boolean;
  dataQuality: DataQuality;
  metrics: {
    targetSalesRatio?: number;
    targetPopulation?: number;
    targetPopulationRatio?: number;
    conversionRate?: number;
    categoryConversionRate?: number;
    cafeConversionRate?: number;
    selectedTimeSalesRatio?: number;
    selectedTimePopulationRatio?: number;
    averagePrice?: number;
    averageOrderValue?: number;
    salesStability?: number;
    salesPeriodCount?: number;
    totalSalesAmount?: number;
    totalSalesCount?: number;
    totalPopulation?: number;
    targetConversionRate?: number;
  };
  scoreBreakdown?: Record<string, number>;
  cautions?: string[];
  reasons?: string[];
  strategyGuide?: string;
  aiReason?: {
    mode: string;
    text: string;
    error?: string;
    model?: string;
  };
};

export type RecommendationResponse = {
  criteria: {
    selectedTime: TimeValue;
    timeLabel: string;
    timeRange: string;
    targetAges: string[];
    weights: Record<string, number>;
    minQualityScore: number;
    useAdjustedScore: boolean;
    stableOnly?: boolean;
    reviewCandidateCount: number;
    excludedCandidateCount?: number;
    category?: BusinessCategory | null;
  };
  category?: BusinessCategory | null;
  items: RecommendationItem[];
  explanation?: {
    requestedAi: boolean;
    provider: string;
    model: string | null;
    mode: string;
    usedFallback: boolean;
  };
};

export type AreaDetail = RecommendationItem & {
  category?: BusinessCategory | null;
  timeSalesRatios: Record<TimeValue, number>;
  timePopulationRatios: Record<TimeValue, number>;
};

export type CompareResponse = {
  criteria: {
    selectedTime: TimeValue;
    timeLabel: string;
    timeRange: string;
    targetAges: string[];
    minQualityScore: number;
    category?: BusinessCategory | null;
  };
  category?: BusinessCategory | null;
  areas: AreaDetail[];
  summary: string;
};

export type AiMode = "openai" | "rule-fallback" | string;

export type AreaAiReport = {
  summary: string;
  strengths: string[];
  risks: string[];
  operationStrategy: string[];
  targetStrategy: string[];
  fieldChecklist: string[];
  finalOpinion: string;
};

export type AreaAiReportResponse = {
  mode: AiMode;
  provider?: string;
  model?: string | null;
  error?: string;
  report: AreaAiReport;
};

export type CompareAiSummary = {
  overall: string;
  bestForStableChoice: string;
  bestForTargetDemand: string;
  bestForPremiumStrategy: string;
  risks: string[];
  finalRecommendation: string;
};

export type CompareAiSummaryResponse = {
  mode: AiMode;
  provider?: string;
  model?: string | null;
  error?: string;
  summary: CompareAiSummary;
};

export type ReliabilityAiExplanation = {
  plainSummary: string;
  whyLowOrHigh: string[];
  whatToCheck: string[];
  interpretationGuide: string;
};

export type ReliabilityAiExplanationResponse = {
  mode: AiMode;
  provider?: string;
  model?: string | null;
  error?: string;
  explanation: ReliabilityAiExplanation;
};

export type MetaResponse = {
  categories?: BusinessCategory[];
  timeOptions?: Array<{
    value: TimeValue;
    label: string;
    range: string;
  }>;
  [key: string]: unknown;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AuthResponse = {
  user: AuthUser;
  token: string;
};

export type SavedArea = {
  id: string;
  areaFeatureId: string;
  districtId: string;
  areaCode: string;
  areaName: string;
  createdAt: string;
  updatedAt?: string;
  businessCategory?: BusinessCategory | null;
  category?: BusinessCategory | null;
  metrics: {
    monthlySalesAmount?: number | null;
    monthlySalesCount?: number | null;
    totalSalesCount?: number | null;
    targetSalesRatio?: number | null;
    targetFootTraffic?: number | null;
    targetFootTrafficRatio?: number | null;
    cafeConversionRate?: number | null;
    conversionRate?: number | null;
    categoryConversionRate?: number | null;
    averageTicket?: number | null;
    recommendedTimeBand?: string | null;
  };
};

export type ComparisonItem = SavedArea & {
  id: string;
};

export type Comparison = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  items: ComparisonItem[];
};

type QueryValue = string | number | boolean | undefined | null;

export function buildQuery(params: Record<string, QueryValue | QueryValue[]>) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    if (Array.isArray(value)) {
      search.set(key, value.filter(Boolean).join(","));
      return;
    }
    search.set(key, String(value));
  });

  return search.toString();
}

async function fetchJson<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "DELETE";
    body?: unknown;
    timeoutMs?: number;
    auth?: boolean;
  } = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15000;
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const token = getStoredToken();
  if (options.auth !== false && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || "GET",
      signal: controller.signal,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message || `API 요청 실패 (${response.status})`);
    }

    return data as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("API 응답 시간이 초과되었습니다.");
    }
    if (error instanceof TypeError) {
      throw new Error(`API 서버에 연결할 수 없습니다. 연결 주소를 확인해주세요. (${API_BASE_URL})`);
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function getRecommendations(params: {
  category?: string;
  time: TimeValue;
  targetAges: string[];
  useAdjustedScore: boolean;
  stableOnly?: boolean;
  minQualityScore: number;
  limit?: number;
}) {
  return fetchJson<RecommendationResponse>(
    `/recommendations?${buildQuery({
      category: params.category,
      time: params.time,
      targetAges: params.targetAges,
      useAdjustedScore: params.useAdjustedScore,
      stableOnly: params.stableOnly,
      minQualityScore: params.minQualityScore,
      limit: params.limit ?? 10,
    })}`
  );
}

export function getAreaDetail(
  areaCode: string,
  params: {
    category?: string;
    time: TimeValue;
    targetAges: string[];
    useAdjustedScore: boolean;
    minQualityScore: number;
    ai?: boolean;
  }
) {
  return fetchJson<AreaDetail>(
    `/areas/${encodeURIComponent(areaCode)}?${buildQuery({
      category: params.category,
      time: params.time,
      targetAges: params.targetAges,
      useAdjustedScore: params.useAdjustedScore,
      minQualityScore: params.minQualityScore,
      ai: params.ai ?? true,
    })}`,
    { timeoutMs: params.ai ? 25000 : 15000 }
  );
}

export function compareAreas(params: {
  category?: string;
  areaA: string;
  areaB: string;
  time: TimeValue;
  targetAges: string[];
  minQualityScore: number;
}) {
  return fetchJson<CompareResponse>(
    `/compare?${buildQuery({
      category: params.category,
      areaA: params.areaA,
      areaB: params.areaB,
      time: params.time,
      targetAges: params.targetAges,
      minQualityScore: params.minQualityScore,
    })}`
  );
}

export function getAreaAiReport(params: {
  areaFeatureId?: string | null;
  recommendationResultId?: string | null;
  context: {
    category?: BusinessCategory | null;
    score?: number;
    baseScore?: number;
    reliabilityFactor?: number;
    metrics?: RecommendationItem["metrics"];
    scoreBreakdown?: RecommendationItem["scoreBreakdown"];
    dataQuality?: RecommendationItem["dataQuality"];
    cautions?: string[];
    selectedTime?: TimeValue | string;
    targetAges?: string[];
  };
}) {
  return fetchJson<AreaAiReportResponse>("/ai/area-report", {
    method: "POST",
    body: params,
    timeoutMs: 60000,
  });
}

export function getAiCompareSummary(params: {
  comparisonId?: string | null;
  items: Array<{
    areaFeatureId?: string | null;
    districtName: string;
    category?: BusinessCategory | null;
    score?: number;
    metrics?: RecommendationItem["metrics"];
    dataQuality?: RecommendationItem["dataQuality"];
    scoreBreakdown?: RecommendationItem["scoreBreakdown"];
    cautions?: string[];
  }>;
}) {
  return fetchJson<CompareAiSummaryResponse>("/ai/compare-summary", {
    method: "POST",
    body: params,
    timeoutMs: 60000,
  });
}

export function getReliabilityAiExplanation(params: {
  districtName: string;
  category?: BusinessCategory | null;
  score?: number;
  baseScore?: number;
  dataQuality?: RecommendationItem["dataQuality"];
  reliabilityFactor?: number;
  cautions?: string[];
  metrics?: RecommendationItem["metrics"];
}) {
  return fetchJson<ReliabilityAiExplanationResponse>("/ai/reliability-explanation", {
    method: "POST",
    body: params,
    timeoutMs: 60000,
  });
}

export function getMeta() {
  return fetchJson<MetaResponse>("/meta", { auth: false });
}

export function register(params: { email: string; password: string; name?: string }) {
  return fetchJson<AuthResponse>("/auth/register", {
    method: "POST",
    body: params,
    auth: false,
  });
}

export function login(params: { email: string; password: string }) {
  return fetchJson<AuthResponse>("/auth/login", {
    method: "POST",
    body: params,
    auth: false,
  });
}

export function getMe() {
  return fetchJson<{ user: AuthUser }>("/auth/me");
}

export function getSavedAreas() {
  return fetchJson<{ items: SavedArea[] }>("/saved-areas");
}

export function saveArea(params: { areaFeatureId?: string | null; areaCode?: string }) {
  return fetchJson<{ item: SavedArea }>("/saved-areas", {
    method: "POST",
    body: params,
  });
}

export function deleteSavedArea(id: string) {
  return fetchJson<{ deleted: boolean; id: string }>(`/saved-areas/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getComparisons() {
  return fetchJson<{ items: Comparison[] }>("/comparisons");
}

export function createComparison(params: { name?: string } = {}) {
  return fetchJson<{ item: Comparison }>("/comparisons", {
    method: "POST",
    body: params,
  });
}

export function getComparison(comparisonId: string) {
  return fetchJson<{ item: Comparison }>(`/comparisons/${encodeURIComponent(comparisonId)}`);
}

export function addComparisonItem(
  comparisonId: string,
  params: { areaFeatureId?: string | null; areaCode?: string }
) {
  return fetchJson<{ item: Comparison }>(
    `/comparisons/${encodeURIComponent(comparisonId)}/items`,
    {
      method: "POST",
      body: params,
    }
  );
}

export function deleteComparisonItem(comparisonId: string, itemId: string) {
  return fetchJson<{ deleted: boolean; id: string }>(
    `/comparisons/${encodeURIComponent(comparisonId)}/items/${encodeURIComponent(itemId)}`,
    {
      method: "DELETE",
    }
  );
}
