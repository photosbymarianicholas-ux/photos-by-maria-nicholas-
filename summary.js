const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json" }
});

export async function onRequestGet({ request, env }) {
  const token = request.headers.get("x-admin-token");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return json({ error: "Unauthorized." }, 401);

  const totals = await env.DB.prepare(`
    SELECT COUNT(*) AS total_bookings,
      SUM(CASE WHEN status='confirmed' THEN 1 ELSE 0 END) AS confirmed,
      SUM(CASE WHEN payment_status='paid' THEN 1 ELSE 0 END) AS paid_bookings
    FROM bookings
  `).first();
  const upcoming = await env.DB.prepare(`
    SELECT b.customer_name, b.session_date, b.session_time, b.status, b.payment_status, s.name AS service_name
    FROM bookings b JOIN services s ON s.id=b.service_id
    WHERE b.session_date >= date('now') AND b.status!='cancelled'
    ORDER BY b.session_date, b.session_time LIMIT 20
  `).all();
  const revenue = await env.DB.prepare(`
    SELECT COALESCE(SUM(s.price_cents),0) AS paid_revenue_cents
    FROM bookings b JOIN services s ON s.id=b.service_id WHERE b.payment_status='paid'
  `).first();
  return json({ ...totals, ...revenue, upcoming: upcoming.results });
}
