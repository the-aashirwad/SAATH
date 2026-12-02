"use strict";



const CAMPUS_NAME = "Bennett University";   
const STORAGE_KEY = "saath.rides.v1";       
const USER_KEY = "saath.user.v1";           


const PLACES = [
  CAMPUS_NAME,
  "IGI Airport T3",
  "New Delhi Railway Station",
  "Hazrat Nizamuddin Station",
  "Anand Vihar ISBT",
  "Noida Sector 18",
  "Botanical Garden Metro",
  "Connaught Place"
];


const QUICK_FILTERS = [
  { label: "All", value: "" },
  { label: "Airport", value: "airport" },
  { label: "Railway station", value: "station" },
  { label: "Metro", value: "metro" },
  { label: "Bus terminal", value: "isbt" }
];





const $ = (id) => document.getElementById(id);


function escapeHTML(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}


function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysFromNow(count) {
  const date = new Date();
  date.setDate(date.getDate() + count);
  return toDateInputValue(date);
}

function money(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

function describeDay(dateString) {
  if (dateString === daysFromNow(0)) return "Today";
  if (dateString === daysFromNow(1)) return "Tomorrow";
  const date = new Date(`${dateString}T00:00`);
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function describeTime(timeString) {
  const date = new Date(`2000-01-01T${timeString}`);
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
}

function digitsOnly(text) {
  return String(text).replace(/\D/g, "");
}

function isValidPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);   
}

function whatsappLink(phone, message) {
  return `https://wa.me/91${digitsOnly(phone)}?text=${encodeURIComponent(message)}`;
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3500);
}

function setError(id, message) {
  const box = $(id);
  box.textContent = message;
  box.hidden = !message;
}




function makeSampleRides() {
  return [
    {
      id: "s1", from: CAMPUS_NAME, to: "IGI Airport T3", date: daysFromNow(1), time: "04:30",
      totalFare: 1400, seats: 3, name: "Aarav", phone: "", notes: "Early flight. One small bag each, please.",
      ownerId: "sample", sample: true, riders: [{ id: "sample-1", name: "Meera", phone: "" }]
    },
    {
      id: "s2", from: CAMPUS_NAME, to: "New Delhi Railway Station", date: daysFromNow(1), time: "14:00",
      totalFare: 900, seats: 3, name: "Ishita", phone: "", notes: "Train leaves at 5:15 pm.",
      ownerId: "sample", sample: true,
      riders: [{ id: "sample-2", name: "Kabir", phone: "" }, { id: "sample-3", name: "Tanya", phone: "" }]
    },
    {
      id: "s3", from: "Noida Sector 18", to: CAMPUS_NAME, date: daysFromNow(2), time: "19:30",
      totalFare: 600, seats: 2, name: "Rohan", phone: "", notes: "Coming back after the weekend.",
      ownerId: "sample", sample: true, riders: []
    },
    {
      id: "s4", from: CAMPUS_NAME, to: "Anand Vihar ISBT", date: daysFromNow(2), time: "06:15",
      totalFare: 1000, seats: 3, name: "Sara", phone: "", notes: "",
      ownerId: "sample", sample: true,
      riders: [{ id: "sample-4", name: "Dev", phone: "" }, { id: "sample-5", name: "Anaya", phone: "" }, { id: "sample-6", name: "Vihaan", phone: "" }]
    },
    {
      id: "s5", from: CAMPUS_NAME, to: "Botanical Garden Metro", date: daysFromNow(3), time: "09:00",
      totalFare: 500, seats: 2, name: "Neha", phone: "", notes: "Going to the metro for a day in the city.",
      ownerId: "sample", sample: true, riders: []
    },
    {
      id: "s6", from: "Hazrat Nizamuddin Station", to: CAMPUS_NAME, date: daysFromNow(4), time: "21:00",
      totalFare: 1100, seats: 3, name: "Arjun", phone: "", notes: "Train gets in at 8:40 pm.",
      ownerId: "sample", sample: true, riders: [{ id: "sample-7", name: "Zoya", phone: "" }]
    }
  ];
}

function loadRides() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    
  }
  return makeSampleRides();
}

function saveRides() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rides));
  } catch (error) {
    showToast("Your changes could not be saved. Browser storage may be blocked.");
  }
}

function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(USER_KEY));
    if (saved && saved.id) return saved;
  } catch (error) {
    
  }
  const fresh = { id: "u_" + Math.random().toString(36).slice(2, 10), name: "", phone: "" };
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(fresh));
  } catch (error) {
    
  }
  return fresh;
}

function rememberUser(name, phone) {
  user.name = name;
  user.phone = phone;
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
  
  }
}




let rides = loadRides();
const user = loadUser();
const filters = { from: "", to: "", date: "", sort: "soonest", view: "all" };
let rideBeingJoined = null;   




function rideStart(ride) {
  return new Date(`${ride.date}T${ride.time}`);
}

function isPast(ride) {
  return rideStart(ride) < new Date();
}

function seatsLeft(ride) {
  return ride.seats - ride.riders.length;
}

// Everyone in the cab pays an equal share, rounded up to the next rupee
function shareFor(ride, people) {
  return Math.ceil(ride.totalFare / people);
}

function isMine(ride) {
  return ride.ownerId === user.id || ride.riders.some((rider) => rider.id === user.id);
}




function includesText(value, search) {
  return value.toLowerCase().includes(search.trim().toLowerCase());
}

function getVisibleRides() {
  let list = rides.filter((ride) => !isPast(ride));

  if (filters.view === "mine") list = list.filter(isMine);
  if (filters.from) list = list.filter((ride) => includesText(ride.from, filters.from));
  if (filters.to) list = list.filter((ride) => includesText(ride.to, filters.to));
  if (filters.date) list = list.filter((ride) => ride.date === filters.date);

  const bySoonest = (a, b) => rideStart(a) - rideStart(b);

  if (filters.sort === "cheapest") {
    const cost = (ride) => shareFor(ride, ride.riders.length + 1);
    list.sort((a, b) => cost(a) - cost(b) || bySoonest(a, b));
  } else if (filters.sort === "seats") {
    list.sort((a, b) => seatsLeft(b) - seatsLeft(a) || bySoonest(a, b));
  } else {
    list.sort(bySoonest);
  }
  return list;
}




function contactHTML(ride, isOwner, hasJoined) {
  if (hasJoined) {
    if (!ride.phone) {
      return `<p class="note">This is a sample ride, so there is no real number to message.</p>`;
    }
    const text = `Hi ${ride.name}, I joined your ride from ${ride.from} to ${ride.to} on Saath.`;
    return `<div class="contact"><a class="contact-link" href="${escapeHTML(whatsappLink(ride.phone, text))}" target="_blank" rel="noopener">Message ${escapeHTML(ride.name)} on WhatsApp</a></div>`;
  }

  if (isOwner) {
    const links = ride.riders
      .filter((rider) => rider.phone)
      .map((rider) => {
        const text = `Hi ${rider.name}, I'm the one who posted the ride from ${ride.from} to ${ride.to} on Saath.`;
        return `<a class="contact-link" href="${escapeHTML(whatsappLink(rider.phone, text))}" target="_blank" rel="noopener">Message ${escapeHTML(rider.name)}</a>`;
      })
      .join("");
    return links ? `<div class="contact">${links}</div>` : "";
  }

  return "";
}

function rideCardHTML(ride) {
  const left = seatsLeft(ride);
  const isOwner = ride.ownerId === user.id;
  const hasJoined = ride.riders.some((rider) => rider.id === user.id);
  const canJoin = !isOwner && !hasJoined && left > 0;

  
  const price = canJoin ? shareFor(ride, ride.riders.length + 2) : shareFor(ride, ride.riders.length + 1);
  const priceWhenFull = shareFor(ride, ride.seats + 1);
  const priceNote = priceWhenFull < price ? `<p class="price-note">${money(priceWhenFull)} each if every seat fills</p>` : "";

  
  let tag = "";
  if (isOwner) tag = `<span class="tag tag-own">Your ride</span>`;
  else if (hasJoined) tag = `<span class="tag tag-joined">You are in</span>`;
  else if (left === 0) tag = `<span class="tag">Full</span>`;

  
  let seatDots = "";
  for (let i = 0; i < ride.seats; i++) {
    seatDots += `<span class="seat ${i < ride.riders.length ? "is-filled" : ""}"></span>`;
  }

  const seatsText = left === 0 ? "Cab is full" : `${left} ${left === 1 ? "seat" : "seats"} left`;

  let action = "";
  const id = escapeHTML(ride.id);
  if (isOwner) action = `<button type="button" class="btn btn-outline-ink" data-action="cancel" data-id="${id}">Cancel ride</button>`;
  else if (hasJoined) action = `<button type="button" class="btn btn-outline-ink" data-action="leave" data-id="${id}">Leave ride</button>`;
  else if (canJoin) action = `<button type="button" class="btn btn-ink" data-action="join" data-id="${id}">Join this ride</button>`;

  const riderNames = ride.riders.map((rider) => escapeHTML(rider.name)).join(", ");

  return `
    <article class="ticket">
      <div class="ticket-main">
        ${tag}
        <p class="when">
          <span class="when-day">${escapeHTML(describeDay(ride.date))}</span>
          <span class="when-time">${escapeHTML(describeTime(ride.time))}</span>
        </p>
        <ol class="route" aria-label="Route">
          <li class="stop stop-from">${escapeHTML(ride.from)}</li>
          <li class="stop stop-to">${escapeHTML(ride.to)}</li>
        </ol>
        <p class="people">Cab fare ${money(ride.totalFare)}, posted by <strong>${escapeHTML(ride.name)}</strong></p>
        ${riderNames ? `<p class="people">Joined: ${riderNames}</p>` : ""}
        ${ride.notes ? `<p class="note">${escapeHTML(ride.notes)}</p>` : ""}
        ${contactHTML(ride, isOwner, hasJoined)}
      </div>
      <div class="ticket-stub">
        <div>
          <p class="price">${money(price)} <span class="price-unit">each</span></p>
          ${priceNote}
        </div>
        <div>
          <div class="seat-row" role="img" aria-label="${ride.riders.length} of ${ride.seats} seats taken">${seatDots}</div>
          <p class="seats-text">${seatsText}</p>
        </div>
        ${action ? `<div class="stub-actions">${action}</div>` : ""}
      </div>
    </article>`;
}

function renderRides() {
  const list = getVisibleRides();
  $("rideGrid").innerHTML = list.map(rideCardHTML).join("");

  const seatsFree = list.reduce((total, ride) => total + seatsLeft(ride), 0);
  $("resultSummary").textContent = list.length === 0
    ? ""
    : `${list.length} ${list.length === 1 ? "ride" : "rides"}, ${seatsFree} ${seatsFree === 1 ? "seat" : "seats"} free`;

  const filtersOn = filters.from || filters.to || filters.date;
  $("emptyState").hidden = list.length > 0;
  if (list.length === 0) {
    if (filters.view === "mine" && !filtersOn) {
      $("emptyText").textContent = "You have not posted or joined a ride yet. Post a trip, or join one from All rides.";
    } else if (filtersOn) {
      $("emptyText").textContent = "No rides match these filters. Clear them, or post this trip and let others join you.";
    } else {
      $("emptyText").textContent = "No upcoming rides yet. Post the first one.";
    }
  }
}




function leaveRide(ride) {
  ride.riders = ride.riders.filter((rider) => rider.id !== user.id);
  saveRides();
  renderRides();
  showToast("You left the ride.");
}

function cancelRide(ride) {
  const joined = ride.riders.length;
  const question = joined > 0
    ? `Cancel this ride? ${joined} ${joined === 1 ? "student has" : "students have"} already joined.`
    : "Cancel this ride?";
  if (!confirm(question)) return;

  rides = rides.filter((item) => item.id !== ride.id);
  saveRides();
  renderRides();
  showToast("Ride cancelled.");
}


$("rideGrid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const ride = rides.find((item) => item.id === button.dataset.id);
  if (!ride) return;

  if (button.dataset.action === "join") openJoinDialog(ride);
  if (button.dataset.action === "leave") leaveRide(ride);
  if (button.dataset.action === "cancel") cancelRide(ride);
});






function updatePostPreview() {
  const fare = Number($("postFare").value);
  const seats = Number($("postSeats").value);
  $("postPreview").textContent = fare >= 50
    ? `If all ${seats} seats fill, each of you pays ${money(Math.ceil(fare / (seats + 1)))}.`
    : "";
}

function openPostDialog() {
  $("postForm").reset();
  $("postFrom").value = CAMPUS_NAME;
  $("postDate").min = daysFromNow(0);
  $("postDate").value = daysFromNow(0);
  $("postName").value = user.name;
  $("postPhone").value = user.phone;
  setError("postError", "");
  updatePostPreview();
  $("postDialog").showModal();
}

function validateNewRide(ride) {
  if (!ride.from || !ride.to) return "Enter where you are leaving from and where you are going.";
  if (ride.from.toLowerCase() === ride.to.toLowerCase()) return "From and To are the same place.";
  if (!Number.isFinite(ride.totalFare) || ride.totalFare < 50) return "Enter the total cab fare in rupees (at least ₹50).";
  if (ride.seats < 1 || ride.seats > 6) return "Offer between 1 and 6 seats.";
  if (!isValidPhone(ride.phone)) return "Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.";
  if (rideStart(ride) <= new Date()) return "That time has already passed. Pick a time in the future.";
  return "";
}

$("postForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const ride = {
    id: "r_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    from: $("postFrom").value.trim(),
    to: $("postTo").value.trim(),
    date: $("postDate").value,
    time: $("postTime").value,
    totalFare: Number($("postFare").value),
    seats: Number($("postSeats").value),
    name: $("postName").value.trim(),
    phone: digitsOnly($("postPhone").value),
    notes: $("postNotes").value.trim(),
    ownerId: user.id,
    riders: []
  };

  const problem = validateNewRide(ride);
  if (problem) {
    setError("postError", problem);
    return;
  }

  rides.unshift(ride);
  saveRides();
  rememberUser(ride.name, ride.phone);

  $("postDialog").close();
  resetFilters();
  setView("all");
  showToast("Ride posted. You can find it under My rides too.");
  $("rides").scrollIntoView();
});

$("postFare").addEventListener("input", updatePostPreview);
$("postSeats").addEventListener("change", updatePostPreview);



function openJoinDialog(ride) {
  rideBeingJoined = ride.id;
  const share = shareFor(ride, ride.riders.length + 2);

  $("joinSummary").textContent =
    `${ride.from} to ${ride.to}, ${describeDay(ride.date)} at ${describeTime(ride.time)}. Your share: ${money(share)}.`;
  $("joinName").value = user.name;
  $("joinPhone").value = user.phone;
  setError("joinError", "");
  $("joinDialog").showModal();
}

$("joinForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const ride = rides.find((item) => item.id === rideBeingJoined);
  const name = $("joinName").value.trim();
  const phone = digitsOnly($("joinPhone").value);

  if (!ride) {
    $("joinDialog").close();
    return;
  }
  if (seatsLeft(ride) <= 0) {
    setError("joinError", "This ride just filled up.");
    return;
  }
  if (!name) {
    setError("joinError", "Enter your name.");
    return;
  }
  if (!isValidPhone(phone)) {
    setError("joinError", "Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.");
    return;
  }

  ride.riders.push({ id: user.id, name, phone });
  saveRides();
  rememberUser(name, phone);

  $("joinDialog").close();
  renderRides();
  showToast("You are in. Message the student who posted the ride to confirm the pickup.");
});


document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

["openPostBtn", "heroPostBtn", "emptyPostBtn"].forEach((id) => {
  $(id).addEventListener("click", openPostDialog);
});




function buildChips() {
  $("chips").innerHTML = QUICK_FILTERS
    .map((item) => `<button type="button" class="chip" data-value="${escapeHTML(item.value)}" aria-pressed="false">${escapeHTML(item.label)}</button>`)
    .join("");
}

function updateChips() {
  const current = filters.to.trim().toLowerCase();
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.value === current));
  });
}

function readFilters() {
  filters.from = $("fromFilter").value;
  filters.to = $("toFilter").value;
  filters.date = $("dateFilter").value;
  filters.sort = $("sortSelect").value;
  updateChips();
  renderRides();
}

function resetFilters() {
  $("fromFilter").value = "";
  $("toFilter").value = "";
  $("dateFilter").value = "";
  $("sortSelect").value = "soonest";
  filters.from = "";
  filters.to = "";
  filters.date = "";
  filters.sort = "soonest";
  updateChips();
  renderRides();
}

function setView(view) {
  filters.view = view;
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.setAttribute("aria-pressed", String(tab.dataset.view === view));
  });
  renderRides();
}

["fromFilter", "toFilter", "dateFilter"].forEach((id) => $(id).addEventListener("input", readFilters));
$("sortSelect").addEventListener("change", readFilters);
$("clearFilters").addEventListener("click", resetFilters);

$("chips").addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  $("toFilter").value = chip.dataset.value;
  readFilters();
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => setView(tab.dataset.view));
});

$("resetBtn").addEventListener("click", () => {
  if (!confirm("Remove every ride you added and bring back the sample rides?")) return;
  rides = makeSampleRides();
  saveRides();
  resetFilters();
  setView("all");
  showToast("Demo data restored.");
});




function startHeroDemo() {
  const fare = 1200;
  const steps = [
    { people: 1, caption: "You post the trip" },
    { people: 2, caption: "One student joins" },
    { people: 3, caption: "Another student joins" },
    { people: 4, caption: "The cab is full" }
  ];
  const seats = document.querySelectorAll("#demoSeats .seat");

  function show(index) {
    const step = steps[index];
    seats.forEach((seat, number) => seat.classList.toggle("is-filled", number < step.people));
    $("demoShare").textContent = money(Math.ceil(fare / step.people));
    $("demoCaption").textContent = step.caption;
  }

  
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    show(steps.length - 1);
    return;
  }

  let index = 0;
  show(index);
  setInterval(() => {
    index = (index + 1) % steps.length;
    show(index);
  }, 1600);
}




function init() {
  $("places").innerHTML = PLACES.map((place) => `<option value="${escapeHTML(place)}"></option>`).join("");
  $("dateFilter").min = daysFromNow(0);
  buildChips();
  updateChips();
  startHeroDemo();
  renderRides();
}

init();