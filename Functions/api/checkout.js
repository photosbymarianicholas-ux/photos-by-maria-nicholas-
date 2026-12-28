const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json" }
});

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_SECRET_KEY) return json({ error: "Online payments are not configured yet. Please contact the photographer to arrange payment." }, 503);
  const { booking_id } = await request.json().catch(() => ({}));
  if (!booking_id) return json({ error: "Booking ID is required." }, 400);

  const booking = await env.DB.prepare(
    `SELECT b.*, s.name AS service_name, s.price_cents
     FROM bookings b JOIN services s ON s.id=b.service_id WHERE b.id=?`
  ).bind(booking_id).first();
  if (!booking) return json({ error: "Booking not found." }, 404);

  const origin = new URL(request.url).origin;
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${origin}/?payment=success&booking=${booking_id}`);
  params.set("cancel_url", `${origin}/?payment=cancelled&booking=${booking_id}`);
  params.set("customer_email", booking.email);
  params.set("line_items[0][price_data][currency]", "usd");
  params.set("line_items[0][price_data][unit_amount]", String(booking.price_cents));
  params.set("line_items[0][price_data][product_data][name]", booking.service_name);
  params.set("line_items[0][quantity]", "1");
  params.set("metadata[booking_id]", booking_id);

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      "authorization": `Bearer ${env.STRIPE_SECRET_KEY}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: params
  });
  const session = await response.json();
  if (!response.ok) return json({ error: session.error?.message || "Unable to start checkout." }, 502);
  await env.DB.prepare("UPDATE bookings SET stripe_session_id=? WHERE id=?").bind(session.id, booking_id).run();
  return json({ checkout_url: session.url });
}
