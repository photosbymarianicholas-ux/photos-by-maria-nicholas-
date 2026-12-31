(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const viewTitles = { dashboard:"Overview", home:"Home", bookings:"Bookings", calendar:"Calendar", payments:"Payments", performance:"Performance", galleries:"Galleries", contact:"Contact" };
  const services = [
    {id:"contest",category:"livestock",name:"Individual Contest Coverage",priceLabel:"$15",desc:"One exhibitor, one contest, professionally edited digital images and a private gallery after the show."},
    {id:"showmanship",category:"livestock",name:"Showmanship Collection",priceLabel:"$25",desc:"Showmanship coverage with professionally edited images and a private gallery after the show."},
    {id:"show-ring",category:"livestock",name:"The Show Ring",priceLabel:"$35",desc:"One scheduled class captured, with professionally edited images and a private gallery."},
    {id:"champion",category:"livestock",name:"The Champion Experience",priceLabel:"$75",desc:"Hot shots while preparing, show-ring action, a pop-up studio portrait package and candid moments throughout the show."},
    {id:"show-day",category:"livestock",name:"The Show Day Package",priceLabel:"$55",desc:"One scheduled show-ring class and a pop-up studio portrait session, with professionally edited digital images delivered in a private gallery."},
    {id:"hotshots-1",category:"livestock",name:"Hotshots Only — 1 Digital Image",priceLabel:"$10",desc:"One selected hot shot digital image."},
    {id:"hotshots-3",category:"livestock",name:"Hotshots Only — 3 Digital Images",priceLabel:"$25",desc:"Three selected hot shot digital images."},
    {id:"hotshots-5",category:"livestock",name:"Hotshots Only — 5 Digital Images",priceLabel:"$35",desc:"Five selected hot shot digital images."},
    {id:"hotshots-gallery",category:"livestock",name:"Hotshots Only — Full Individual Gallery",priceLabel:"$55",desc:"Your full individual hot shot gallery, with more than five digital images."},
    {id:"sports-athlete",category:"sports",name:"Individual Athlete Action Session",priceLabel:"Contact for pricing",desc:"Action photography focused on one athlete."},
    {id:"sports-team",category:"sports",name:"Team Photography",priceLabel:"Contact for pricing",desc:"Photography for your team."},
    {id:"sports-portrait",category:"sports",name:"Individual Sports Portraits",priceLabel:"Contact for pricing",desc:"Individual portraits celebrating your athlete."},
    {id:"sports-game",category:"sports",name:"Game / Tournament Coverage",priceLabel:"Contact for pricing",desc:"Action coverage during a game or tournament."},
    {id:"senior-portrait",category:"senior",name:"Senior Portrait Session",priceLabel:"Contact for pricing",desc:"A senior portrait session with location options."},
    {id:"senior-capgown",category:"senior",name:"Cap & Gown Session",priceLabel:"Contact for pricing",desc:"Celebrate graduation with cap-and-gown portraits."},
    {id:"senior-announcements",category:"senior",name:"Graduation Announcements",priceLabel:"Contact for pricing",desc:"Custom graduation announcement design and printing."},
    {id:"senior-custom",category:"senior",name:"Custom Senior Packages",priceLabel:"Contact for pricing",desc:"A senior package tailored to your ideas."},
    {id:"portrait",category:"portraits",name:"The Portrait Experience",priceLabel:"$25",desc:"A pop-up studio portrait session with individual portraits alongside your animal, edited and delivered in a private gallery."},
    {id:"portrait-individual",category:"portraits",name:"Individual Portraits",priceLabel:"Contact for pricing",desc:"A portrait session for one person."},
    {id:"portrait-family",category:"portraits",name:"Family Sessions",priceLabel:"Contact for pricing",desc:"Portraits of the people who mean the most."},
    {id:"portrait-couples",category:"portraits",name:"Couples",priceLabel:"Contact for pricing",desc:"A session celebrating you together."},
    {id:"portrait-children",category:"portraits",name:"Children",priceLabel:"Contact for pricing",desc:"Portraits capturing your child's personality."},
    {id:"portrait-special",category:"portraits",name:"Special Occasions",priceLabel:"Contact for pricing",desc:"Portraits for life's special milestones."},
    {id:"event-birthday",category:"events",name:"Birthday Parties",priceLabel:"Contact for pricing",desc:"Coverage of birthday celebrations."},
    {id:"event-special",category:"events",name:"Special Events",priceLabel:"Contact for pricing",desc:"Photography for your special event."},
    {id:"event-community",category:"events",name:"Community Events",priceLabel:"Contact for pricing",desc:"Capture the people and moments that bring the community together."},
    {id:"event-other",category:"events",name:"Other Event Coverage",priceLabel:"Contact for pricing",desc:"Tell Maria about the event you would like photographed."},
    {id:"print-photo",category:"printing",name:"Photo Prints",priceLabel:"Contact for pricing",desc:"Order prints of your photographs or have your own photos printed."},
    {id:"print-banners",category:"printing",name:"Banners",priceLabel:"Contact for pricing",desc:"Custom banners using your photos or design."},
    {id:"print-cards",category:"printing",name:"Business Cards",priceLabel:"Contact for pricing",desc:"Custom business card design and printing."},
    {id:"print-holiday",category:"printing",name:"Holiday Cards",priceLabel:"Contact for pricing",desc:"Personalized holiday cards using your photos."},
    {id:"print-graduation",category:"printing",name:"Graduation Announcements",priceLabel:"Contact for pricing",desc:"Custom graduation announcement design and printing."},
    {id:"print-custom",category:"printing",name:"Custom Printing Requests",priceLabel:"Contact for pricing",desc:"Have another print idea? Share the details with Maria."}
  ];
  let monthCursor = new Date(); monthCursor.setDate(1);
  let selectedDate = "";
  let monthBookings = [];

  function showView(view) {
    document.querySelectorAll(".app-view").forEach(el => el.classList.toggle("active-view", el.id === view));
    document.querySelectorAll("[data-view]").forEach(el => el.classList.toggle("active", el.dataset.view === view));
    const heading = $("#currentViewTitle");
    if (heading) heading.textContent = viewTitles[view] || "Overview";
    $("#sidebar")?.classList.remove("mobile-open");
    window.scrollTo({top:0,behavior:"smooth"});
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("[data-view]");
    if (!link) return;
    event.preventDefault();
    showView(link.dataset.view);
  });

  function renderPackages() {
    const category = $("#serviceCategory");
    const select = $("#servicePackage");
    if (!category || !select) return;
    const available = services.filter(service => service.category === category.value);
    select.innerHTML = available.map(service => '<option value="' + service.id + '">' + service.name + ' — ' + service.priceLabel + '</option>').join("");
    renderServiceDescription();
    updatePortraitLocation();
  }

  function renderServiceDescription() {
    const selected = services.find(service => service.id === $("#servicePackage")?.value);
    const description = $("#serviceDescription");
    if (description) description.textContent = selected ? selected.desc : "";
  }

  function updatePortraitLocation() {
    const wrap = $("#locationChoice");
    const location = $("#sessionLocation");
    const isPortrait = ["portraits","senior"].includes($("#serviceCategory")?.value);
    if (wrap) wrap.hidden = !isPortrait;
    if (location) {
      location.required = false;
      if (!isPortrait) location.value = "";
    }
  }

  function localISO(date) {
    return date.getFullYear() + "-" + String(date.getMonth()+1).padStart(2,"0") + "-" + String(date.getDate()).padStart(2,"0");
  }

  function renderCalendar() {
    const label = $("#monthLabel"), days = $("#calendarDays");
    if (!label || !days) return;
    const year = monthCursor.getFullYear(), month = monthCursor.getMonth();
    label.textContent = monthCursor.toLocaleDateString(undefined,{month:"long",year:"numeric"});
    const first = new Date(year,month,1).getDay(), count = new Date(year,month+1,0).getDate();
    const today = localISO(new Date());
    const busy = new Set(monthBookings.map(item => item.session_date).filter(Boolean));
    let html = "";
    for (let i=0;i<first;i++) html += "<div></div>";
    for (let day=1;day<=count;day++) {
      const date = localISO(new Date(year,month,day));
      const isPast = date < today;
      html += '<button type="button" class="day ' + (date===selectedDate?"selected ":"") + (busy.has(date)?"has-booking":"") + '" data-date="' + date + '"' + (isPast?" disabled":"") + ' aria-label="' + date + '">' + day + '</button>';
    }
    days.innerHTML = html;
    days.querySelectorAll("[data-date]").forEach(button => button.addEventListener("click", () => chooseDate(button.dataset.date)));
    const hint = $("#calendarHint");
    if (hint) hint.textContent = busy.size ? busy.size + " date(s) have booking requests this month. Requests are reviewed by Maria." : "No booking requests are currently listed for this month.";
  }

  async function loadMonth() {
    try {
      const response = await fetch("/api/bookings?month=" + localISO(monthCursor).slice(0,7));
      if (!response.ok) throw new Error("Calendar unavailable");
      const data = await response.json();
      monthBookings = data.bookings || [];
    } catch (_) { monthBookings = []; }
    renderCalendar();
  }

  function loadTimes() {
    const select = $("#sessionTime");
    if (!select) return;
    const flexible = '<option value="">I\'m flexible — Maria can suggest a time</option>';
    const date = $("#sessionDate")?.value;
    if (!date) { select.innerHTML = flexible; return; }
    const taken = monthBookings.filter(item => item.session_date === date).map(item => item.session_time);
    const times = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"];
    select.innerHTML = flexible + times.map(time => {
      const label = new Date("2000-01-01T" + time + ":00").toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
      return '<option value="' + time + '"' + (taken.includes(time)?" disabled":"") + '>' + label + (taken.includes(time)?" — already requested":"") + '</option>';
    }).join("");
  }

  function chooseDate(date) {
    selectedDate = date;
    if ($("#sessionDate")) $("#sessionDate").value = date;
    const hint = $("#calendarHint");
    if (hint) hint.textContent = "Selected " + date + ". You can choose a preferred time or leave it flexible.";
    renderCalendar();
    loadTimes();
  }

  function renderQuickPackages() {
    const category = $("#quickCategory"), select = $("#quickPackage");
    if (!category || !select) return;
    select.innerHTML = services.filter(service => service.category === category.value)
      .map(service => '<option value="' + service.id + '">' + service.name + ' — ' + service.priceLabel + '</option>').join("");
  }
  $("#quickCategory")?.addEventListener("change", renderQuickPackages);
  $("#quickAddForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget, message = $("#quickAddMessage");
    const token = data.admin_token || "";
    delete data.admin_token;
    if (!token) {
      message.textContent = "Please enter your Admin access key on the Performance page first.";
      return;
    }
    message.textContent = "Saving appointment…";
    const data = Object.fromEntries(new FormData(form).entries());
    const service = services.find(item => item.id === data.service_id);
    data.service_name = service?.name || data.service_id;
    data.service_description = service?.desc || "";
    data.price_cents = service?.priceLabel?.startsWith("$") ? Math.round(Number(service.priceLabel.replace("$","")) * 100) : 0;
    try {
      const response = await fetch("/api/admin/quick-add", {
        method:"POST", headers:{"content-type":"application/json","x-admin-token":token},
        body:JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save appointment.");
      message.textContent = "Appointment saved and added to your calendar!";
      form.reset();
      renderQuickPackages();
      monthCursor = new Date(data.session_date + "T12:00:00");
      await loadMonth();
      if ($("#loadStats")) $("#loadStats").click();
    } catch (error) { message.textContent = error.message; }
  });
  $("#serviceCategory")?.addEventListener("change", renderPackages);
  $("#servicePackage")?.addEventListener("change", renderServiceDescription);
  $("#prevMonth")?.addEventListener("click", () => { monthCursor.setMonth(monthCursor.getMonth()-1); loadMonth(); });
  $("#nextMonth")?.addEventListener("click", () => { monthCursor.setMonth(monthCursor.getMonth()+1); loadMonth(); });
  $("#sessionDate")?.addEventListener("change", event => {
    selectedDate = event.target.value;
    if (selectedDate) monthCursor = new Date(selectedDate + "T12:00:00");
    loadMonth();
    loadTimes();
  });
  $("#menuToggle")?.addEventListener("click", () => $("#sidebar")?.classList.toggle("mobile-open"));

  $("#bookingForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget, message = $("#bookingMessage");
    const packageSelect = $("#servicePackage");
    if (!packageSelect?.value) {
      if (message) message.textContent = "Please choose a photography package.";
      return;
    }
    if (message) message.textContent = "Sending your booking request…";
    const data = Object.fromEntries(new FormData(form).entries());
    data.service_id = packageSelect.value;
    try {
      const response = await fetch("/api/bookings",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not submit booking.");
      if (message) message.textContent = "Thank you! Your request was received. Maria will follow up to confirm your session.";
      form.reset();
      if ($("#serviceCategory")) $("#serviceCategory").value = "livestock";
      renderPackages();
      selectedDate = "";
      loadTimes();
      await loadMonth();
    } catch (error) {
      if (message) message.textContent = error.message + " If this is a preview, the booking database may need to be connected.";
    }
  });

  $("#loadStats")?.addEventListener("click", async () => {
    const message = $("#adminMessage");
    if (message) message.textContent = "Loading…";
    try {
      const response = await fetch("/api/admin/summary",{headers:{"x-admin-token":$("#adminKey")?.value || ""}});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load dashboard.");
      const stats = $("#stats");
      if (stats) stats.innerHTML = [
        ["Total bookings",data.total_bookings||0],["Confirmed",data.confirmed||0],["Paid bookings",data.paid_bookings||0],
        ["Paid revenue",new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format((data.paid_revenue_cents||0)/100)]
      ].map(([name,value]) => '<div class="stat"><span>' + name + '</span><strong>' + value + '</strong></div>').join("");
      const upcoming = $("#upcoming");
      if (upcoming) upcoming.innerHTML = (data.upcoming||[]).map(item => '<div class="booking-row"><span><strong>' + item.customer_name + '</strong><br>' + item.service_name + '</span><span>' + (item.session_date||"Flexible") + ' · ' + (item.session_time||"Flexible") + '<br>' + item.status + ' / ' + item.payment_status + '</span></div>').join("") || "<p class='small muted'>No upcoming bookings.</p>";
      if ($("#upcomingWrap")) $("#upcomingWrap").hidden = false;
      if ($("#dashBookings")) $("#dashBookings").textContent = data.total_bookings||0;
      if ($("#dashConfirmed")) $("#dashConfirmed").textContent = data.confirmed||0;
      if ($("#dashRevenue")) $("#dashRevenue").textContent = new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format((data.paid_revenue_cents||0)/100);
      const next = (data.upcoming||[])[0];
      if ($("#dashNext")) $("#dashNext").textContent = next ? new Date(next.session_date+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}) : "None yet";
      if (message) message.textContent = "";
    } catch (error) { if (message) message.textContent = error.message; }
  });

  if ($("#year")) $("#year").textContent = new Date().getFullYear();
  if ($("#serviceCategory")) renderPackages();
  renderQuickPackages();
  loadTimes();
  showView("dashboard");
  loadMonth();

  const params = new URLSearchParams(location.search);
  if (params.get("payment")==="success") alert("Thank you! Your payment was submitted. Maria will confirm your booking.");
  if (params.get("payment")==="cancelled") alert("Checkout was cancelled. Your booking request may still be pending.");
})();