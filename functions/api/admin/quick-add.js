const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json" }
});

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-admin-token");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return json({ error: "Unauthorized. Enter your admin access key." }, 401);
  const body = await request.json().catch(() => null);
  if (!body) return json({ error: "Invalid request." }, 400);
  const required = ["customer_name", "service_id", "service_name", "session_date", "session_time"];
  if (required.some(key => !String(body[key] || "").trim())) return json({ error: "Please enter the customer, package, date and time." }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.session_date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.session_time)) {
    return json({ error: "Please choose a valid date and time." }, 400);
  }
  const conflict = await env.DB.prepare(
    "SELECT id FROM bookings WHERE session_date=? AND session_time=? AND status!='cancelled' LIMIT 1"
  ).bind(body.session_date, body.session_time).first();
  if (conflict) return json({ error: "That date and time already has a booking. Please choose another time." }, 409);

  const price = Number.isFinite(Number(body.price_cents)) ? Math.max(0, Math.round(Number(body.price_cents))) : 0;
  await env.DB.prepare(
    "INSERT OR IGNORE INTO services (id, name, description, price_cents, active) VALUES (?, ?, ?, ?, 1)"
  ).bind(body.service_id, body.service_name, String(body.service_description || ""), price).run();

  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO bookings (id, customer_name, email, phone, service_id, session_date, session_time, notes, status) VALUES (?, ?, '', ?, ?, ?, ?, ?, 'confirmed')"
  ).bind(id, String(body.customer_name).trim(), String(body.phone || "").trim(), body.service_id,
    body.session_date, body.session_time, String(body.notes || "").trim()).run();
  return json({ booking_id: id, status: "confirmed", message: "Appointment added to the calendar." }, 201);
}
