const viewTitles = {dashboard:"Overview",home:"Home",bookings:"Bookings",calendar:"Calendar",payments:"Payments",performance:"Performance",galleries:"Galleries",contact:"Contact"};
function showView(view){
  document.querySelectorAll(".app-view").forEach(el=>el.classList.toggle("active-view",el.id===view));
  document.querySelectorAll("[data-view]").forEach(el=>el.classList.toggle("active",el.dataset.view===view));
  $("#currentViewTitle").textContent=viewTitles[view]||"Overview";
  $("#sidebar").classList.remove("mobile-open");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{
  const link=e.target.closest("[data-view]");
  if(link){e.preventDefault();showView(link.dataset.view);}
});
const services = [
  {id:"contest",category:"livestock",name:"Individual Contest Coverage",price:15,desc:"One exhibitor, one contest, professionally edited digital images and a private gallery after the show."},
  {id:"showmanship",category:"livestock",name:"Showmanship Collection",price:25,desc:"One exhibitor, Showmanship coverage, professionally edited digital images and a private gallery after the show."},
  {id:"show-ring",category:"livestock",name:"The Show Ring",price:35,desc:"One scheduled class, professionally edited images and a private gallery after the show."},
  {id:"champion",category:"livestock",name:"The Champion Experience",price:75,desc:"Hot shots, show-ring action, pop-up portraits, candid moments and a private gallery."},
  {id:"portrait",category:"portraits",name:"The Portrait Experience",price:25,desc:"Pop-up studio session, individual portraits with your animal, edited digital images and a private gallery."},
  {id:"hotshots-1",category:"hotshots",name:"1 Digital Image",price:10,desc:"One selected hot shot digital image."},
  {id:"hotshots-3",category:"hotshots",name:"3 Digital Images",price:25,desc:"Three selected hot shot digital images."},
  {id:"hotshots-5",category:"hotshots",name:"5 Digital Images",price:35,desc:"Five selected hot shot digital images."},
  {id:"hotshots-gallery",category:"hotshots",name:"Full Individual Gallery",price:55,desc:"Full individual hot shots gallery with more than five digital images."}
];
const $ = s => document.querySelector(s);
let selectedService = services[0].id;
let monthCursor = new Date(); monthCursor.setDate(1);
let selectedDate = "";
let monthBookings = [];

function renderServices(){
  const category=$("#serviceCategory"), packageSelect=$("#servicePackage");
  const updateDescription=()=>{
    const s=services.find(item=>item.id===packageSelect.value);
    selectedService=s?.id||"";
    $("#serviceDescription").innerHTML=s?`<strong>$${s.price}</strong><span>${s.desc}</span>`:"";
  };
  const refresh=()=>{
    const options=services.filter(s=>s.category===category.value);
    packageSelect.innerHTML=options.map(s=>`<option value="${s.id}">${s.name} — $${s.price}</option>`).join("");
    updateDescription();
    $("#locationChoice").hidden=category.value!=="portraits";
    $("#sessionLocation").required=category.value==="portraits";
    if(category.value!=="portraits") $("#sessionLocation").value="";
  };
  category.addEventListener("change",refresh);
  packageSelect.addEventListener("change",updateDescription);
  refresh();
}
function localISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function renderCalendar(){
  const y=monthCursor.getFullYear(),m=monthCursor.getMonth();
  $("#monthLabel").textContent=monthCursor.toLocaleDateString(undefined,{month:"long",year:"numeric"});
  const first=new Date(y,m,1).getDay(), count=new Date(y,m+1,0).getDate(), today=localISO(new Date());
  const busy=new Set(monthBookings.map(b=>b.session_date));
  let html="";
  for(let i=0;i<first;i++) html+='<div></div>';
  for(let d=1;d<=count;d++){
    const date=localISO(new Date(y,m,d)), past=date<today;
    html+=`<button class="day ${date===selectedDate?"selected":""} ${busy.has(date)?"has-booking":""}" data-date="${date}" ${past?"disabled":""} aria-label="${date}${busy.has(date)?", booking request":""}">${d}</button>`;
  }
  $("#calendarDays").innerHTML=html;
  $("#calendarDays").querySelectorAll("[data-date]").forEach(b=>b.addEventListener("click",()=>chooseDate(b.dataset.date)));
  $("#calendarHint").textContent=busy.size ? `${busy.size} date(s) have booking requests this month. Requests are reviewed by Maria.` : "No booking requests are currently listed for this month.";
}
async function loadMonth(){
  try{
    const r=await fetch(`/api/bookings?month=${localISO(monthCursor).slice(0,7)}`);
    if(!r.ok) throw new Error();
    monthBookings=(await r.json()).bookings||[];
  }catch{monthBookings=[];}
  renderCalendar();
}
function chooseDate(date){
  selectedDate=date; $("#sessionDate").value=date;
  const busy=monthBookings.some(b=>b.session_date===date);
  $("#calendarHint").textContent=busy?"This date already has a booking request. You can still ask Maria about availability.":"Selected "+date+". Choose a time in the booking form.";
  renderCalendar(); loadTimes();
}
function loadTimes(){
  const date=$("#sessionDate").value, select=$("#sessionTime");
  if(!date){select.innerHTML='<option value="">I'm flexible — Maria can suggest a time</option>';return;}
  const taken=monthBookings.filter(b=>b.session_date===date).map(b=>b.session_time);
  const times=["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"];
  select.innerHTML='<option value="">I'm flexible — Maria can suggest a time</option>'+times.map(t=>`<option value="${t}" ${taken.includes(t)?"disabled":""}>${new Date(`2000-01-01T${t}:00`).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}${taken.includes(t)?" — requested":""}</option>`).join("");
}
$("#prevMonth").addEventListener("click",()=>{monthCursor.setMonth(monthCursor.getMonth()-1);loadMonth();});
$("#nextMonth").addEventListener("click",()=>{monthCursor.setMonth(monthCursor.getMonth()+1);loadMonth();});
$("#sessionDate").addEventListener("change",e=>{selectedDate=e.target.value;if(selectedDate)monthCursor=new Date(selectedDate+"T12:00:00");loadMonth();loadTimes();});
$("#bookingForm").addEventListener("submit",async e=>{
  e.preventDefault(); const msg=$("#bookingMessage"); msg.textContent="Sending your booking request…";
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  try{
    const response=await fetch("/api/bookings",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
    const result=await response.json(); if(!response.ok) throw new Error(result.error||"Could not submit booking.");
    msg.textContent="Thank you! Your request was received. Maria will follow up to confirm your session.";
    e.currentTarget.reset(); selectedDate=""; $("#serviceCategory").dispatchEvent(new Event("change")); await loadMonth(); $("#sessionTime").innerHTML='<option value="">I'm flexible — Maria can suggest a time</option>';
  }catch(err){msg.textContent=err.message+" If this is a preview, connect the Cloudflare database first.";}
});
$("#loadStats").addEventListener("click",async()=>{
  const msg=$("#adminMessage");msg.textContent="Loading…";
  try{
    const r=await fetch("/api/admin/summary",{headers:{"x-admin-token":$("#adminKey").value}});
    const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to load dashboard.");
    $("#stats").innerHTML=[
      ["Total bookings",d.total_bookings||0],["Confirmed",d.confirmed||0],["Paid bookings",d.paid_bookings||0],
      ["Paid revenue",new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format((d.paid_revenue_cents||0)/100)]
    ].map(([a,b])=>`<div class="stat"><span>${a}</span><strong>${b}</strong></div>`).join("");
    $("#upcoming").innerHTML=(d.upcoming||[]).map(b=>`<div class="booking-row"><span><strong>${b.customer_name}</strong><br>${b.service_name}</span><span>${b.session_date} · ${b.session_time}<br>${b.status} / ${b.payment_status}</span></div>`).join("")||"<p class='small muted'>No upcoming bookings.</p>";
    $("#upcomingWrap").hidden=false;
    $("#dashBookings").textContent=d.total_bookings||0;
    $("#dashConfirmed").textContent=d.confirmed||0;
    $("#dashRevenue").textContent=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format((d.paid_revenue_cents||0)/100);
    const next=(d.upcoming||[])[0];
    $("#dashNext").textContent=next?new Date(next.session_date+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}):"None yet";
    msg.textContent="";
  }catch(err){msg.textContent=err.message;}
});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("mobile-open"));
showView("dashboard");
$("#year").textContent=new Date().getFullYear();
renderServices();loadMonth();
const params=new URLSearchParams(location.search);
if(params.get("payment")==="success") alert("Thank you! Your payment was submitted. Maria will confirm your booking.");
if(params.get("payment")==="cancelled") alert("Checkout was cancelled. Your booking request may still be pending.");
