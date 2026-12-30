const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }
});

export async function onRequestOptions() {
  return new Response(null, { headers: {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type"
  }});
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const month = url.searchParams.get("month");
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return json({ error: "A YYYY-MM month is required." }, 400);
  const { results } = await env.DB.prepare(
    "SELECT session_date, session_time, status FROM bookings WHERE substr(session_date,1,7)=? AND status!='cancelled'"
  ).bind(month).all();
  return json({ bookings: results });
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body) return json({ error: "Invalid request." }, 400);
  const required = ["customer_name", "email", "service_id"];
  if (required.some(k => !String(body[k] || "").trim())) return json({ error: "Please complete your name, email and package selection." }, 400);
  if (!/^\S+@\S+\.\S+$/.test(body.email)) return json({ error: "Enter a valid email address." }, 400);

  const service = await env.DB.prepare("SELECT id FROM services WHERE id=? AND active=1").bind(body.service_id).first();
  if (!service) return json({ error: "That service is not available." }, 400);

  const preferredDate = String(body.session_date || "").trim();
  const preferredTime = String(body.session_time || "").trim();
  if (preferredDate && preferredTime) {
    const conflict = await env.DB.prepare(
      "SELECT id FROM bookings WHERE session_date=? AND session_time=? AND status!='cancelled' LIMIT 1"
    ).bind(preferredDate, preferredTime).first();
    if (conflict) return json({ error: "That time was just requested. Please choose another time or leave the time flexible." }, 409);
  }
  const extraDetails = [
    body.session_location ? "Portrait location: " + body.session_location : "",
    body.inspiration_link ? "Pinterest inspiration: " + body.inspiration_link : ""
  ].filter(Boolean).join("\n");
  const notes = [String(body.notes || "").trim(), extraDetails].filter(Boolean).join("\n\n");

  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO bookings (id, customer_name, email, phone, service_id, session_date, session_time, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(id, body.customer_name.trim(), body.email.trim(), body.phone || "", body.service_id,
    preferredDate, preferredTime, notes).run();

  return json({ booking_id: id, message: "Your booking request has been received." }, 201);
}
