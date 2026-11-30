const bases = {
  delivery: import.meta.env.VITE_DELIVERY_API_URL || "http://localhost:8081/api",
  driver: import.meta.env.VITE_DRIVER_API_URL || "http://localhost:8082/api",
  customer: import.meta.env.VITE_CUSTOMER_API_URL || "http://localhost:8083/api",
};

export async function apiRequest(service, path, options = {}) {
  const response = await fetch(`${bases[service]}${path}`, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = body.details && typeof body.details === "object" ? Object.values(body.details).join(" · ") : "";
    throw new Error([body.message || `Yêu cầu lỗi (${response.status})`, detail].filter(Boolean).join(": "));
  }
  return response.status === 204 ? null : response.json();
}
