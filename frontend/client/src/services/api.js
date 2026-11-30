const customerBase = import.meta.env.VITE_CUSTOMER_API_URL || "http://localhost:8083/api";
const deliveryBase = import.meta.env.VITE_DELIVERY_API_URL || "http://localhost:8081/api";

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = body.details && typeof body.details === "object"
      ? Object.values(body.details).join(" · ") : "";
    throw new Error([body.message || `Yêu cầu lỗi (${response.status})`, detail].filter(Boolean).join(": "));
  }
  return response.status === 204 ? null : response.json();
}

export const customersApi = {
  list: () => request(`${customerBase}/customers`),
  create: (data) => request(`${customerBase}/customers`, { method: "POST", body: JSON.stringify(data) }),
};

export const deliveriesApi = {
  place: (data) => request(`${deliveryBase}/delivery-orders/place`, { method: "POST", body: JSON.stringify(data) }),
  track: (code) => request(`${deliveryBase}/delivery-orders/tracking/${encodeURIComponent(code)}`),
};
