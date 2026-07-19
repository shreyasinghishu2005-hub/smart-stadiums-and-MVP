const state = {
  scenario: "normal",
  mapMode: "crowd",
  selectedZone: "north-gate",
  optimizedSchedule: false,
  energyOptimized: false,
  tick: 0,
};

const zones = [
  {
    id: "north-gate",
    name: "North Gate",
    type: "Gate",
    baseDensity: 74,
    wait: 11,
    x: 40,
    y: 5,
    action: "Open lane N2 and redirect arrivals to East Plaza",
  },
  {
    id: "east-plaza",
    name: "East Plaza",
    type: "Concourse",
    baseDensity: 58,
    wait: 7,
    x: 76,
    y: 36,
    action: "Move two stewards from South Gate to kiosk row E",
  },
  {
    id: "south-gate",
    name: "South Gate",
    type: "Gate",
    baseDensity: 42,
    wait: 5,
    x: 42,
    y: 78,
    action: "Keep standard flow and reserve overflow lane S1",
  },
  {
    id: "west-stand",
    name: "West Stand",
    type: "Seating",
    baseDensity: 65,
    wait: 8,
    x: 5,
    y: 39,
    action: "Send mobile vendors to section W14 before halftime",
  },
  {
    id: "family-zone",
    name: "Family Zone",
    type: "Seating",
    baseDensity: 38,
    wait: 4,
    x: 10,
    y: 12,
    action: "Recommend Family Gate for late arrivals with children",
  },
  {
    id: "parking-p3",
    name: "Parking P3",
    type: "Parking",
    baseDensity: 81,
    wait: 15,
    x: 76,
    y: 7,
    action: "Route incoming cars to P5 and start shuttle loop",
  },
  {
    id: "vendor-row",
    name: "Vendor Row",
    type: "Food",
    baseDensity: 69,
    wait: 9,
    x: 72,
    y: 70,
    action: "Increase fryer output and open express beverage queue",
  },
  {
    id: "medical-bay",
    name: "Medical Bay",
    type: "Safety",
    baseDensity: 21,
    wait: 2,
    x: 12,
    y: 70,
    action: "Keep clear path from West Stand and check AED station",
  },
];

const scenarioEffects = {
  normal: {
    attendance: 48260,
    risk: "Medium",
    banner: "North Gate queue rising. Open overflow lane N2 and guide fans through East Plaza.",
    density: {},
  },
  gates: {
    attendance: 50340,
    risk: "Medium",
    banner: "Gate scanners predict 18 minute peak at North Gate. Activate N2 and family fast lane.",
    density: { "north-gate": 18, "parking-p3": 11, "south-gate": 8 },
  },
  halftime: {
    attendance: 51210,
    risk: "Medium",
    banner: "Halftime demand spike detected. Shift staff to Vendor Row and restrooms near West Stand.",
    density: { "vendor-row": 20, "west-stand": 12, "east-plaza": 10 },
  },
  weather: {
    attendance: 47180,
    risk: "High",
    banner: "Rain cell arriving in 22 minutes. Delay outdoor activations and move fans through covered East Plaza.",
    density: { "east-plaza": 18, "parking-p3": -7, "north-gate": 9 },
  },
  security: {
    attendance: 48990,
    risk: "High",
    banner: "Suspicious object alert near West Stand service door. Create 30 meter buffer and route fans through South Gate.",
    density: { "west-stand": 18, "medical-bay": 7, "south-gate": 12 },
  },
};

const alertsByScenario = {
  normal: [
    ["medium", "Camera N04", "Queue compression detected at North Gate lane N1."],
    ["low", "Sensor E12", "East Plaza flow stable with 26 percent spare capacity."],
    ["medium", "POS V07", "Vendor Row beverage demand running above model."],
  ],
  gates: [
    ["high", "Gate N2", "Scanner throughput below target for three consecutive minutes."],
    ["medium", "Parking P3", "Occupancy at 91 percent. Shuttle loop recommended."],
    ["low", "Gate S1", "South Gate has available capacity for redirected arrivals."],
  ],
  halftime: [
    ["medium", "Vendor Row", "Food queue wait projected to exceed 14 minutes."],
    ["medium", "Restroom W3", "Density rising after halftime whistle."],
    ["low", "Stand E", "Seat bowl flow normal."],
  ],
  weather: [
    ["high", "Weather API", "Lightning risk increasing after 20:10 local time."],
    ["medium", "East Plaza", "Covered area density trending upward."],
    ["medium", "Ops", "Outdoor merchandise kiosks should close in 12 minutes."],
  ],
  security: [
    ["critical", "Vision W08", "Unattended object near West Stand service door."],
    ["high", "Access C2", "Restricted corridor movement detected."],
    ["medium", "Medical Bay", "Medical response team staged and available."],
  ],
};

const forecasts = [
  ["Attendance", "51.2k peak attendance expected by kickoff", 86],
  ["Parking", "P3 reaches full capacity first; P5 has 42 percent reserve", 78],
  ["Food", "Beverage demand 19 percent above baseline during halftime", 72],
  ["Merchandise", "Home-team scarf stock will sell out near section E8", 64],
];

const optimizerBase = [
  ["Crowd staff", "Move 6 stewards to North Gate until 19:10."],
  ["Inventory", "Send 180 extra beverage units to Vendor Row."],
  ["Parking", "Open P5 shuttle loop and update roadside signs."],
  ["Security", "Assign camera operator to West Stand service corridor."],
];

const seats = [
  { id: "A1", tier: "premium", price: 240, tags: ["view"], taken: false },
  { id: "A2", tier: "premium", price: 240, tags: ["view"], taken: true },
  { id: "A3", tier: "premium", price: 220, tags: ["view"], taken: false },
  { id: "A4", tier: "premium", price: 220, tags: ["view"], taken: false },
  { id: "B1", tier: "standard", price: 140, tags: ["family"], taken: false },
  { id: "B2", tier: "standard", price: 140, tags: ["family"], taken: false },
  { id: "B3", tier: "standard", price: 130, tags: ["accessible"], taken: false },
  { id: "B4", tier: "standard", price: 130, tags: ["accessible"], taken: true },
  { id: "C1", tier: "budget", price: 80, tags: ["budget"], taken: false },
  { id: "C2", tier: "budget", price: 75, tags: ["budget"], taken: false },
  { id: "C3", tier: "budget", price: 70, tags: ["budget"], taken: true },
  { id: "C4", tier: "budget", price: 65, tags: ["budget"], taken: false },
  { id: "D1", tier: "standard", price: 110, tags: ["family", "budget"], taken: false },
  { id: "D2", tier: "standard", price: 110, tags: ["family"], taken: false },
  { id: "D3", tier: "standard", price: 125, tags: ["accessible"], taken: false },
  { id: "D4", tier: "standard", price: 125, tags: ["accessible"], taken: false },
];

const ticketQueue = [
  ["CITY-FINAL-A12-8841", "Valid", "Section A12, scanner confidence 98 percent"],
  ["CITY-FINAL-B07-1290", "Duplicate", "Already scanned at Gate E3"],
  ["CITY-RESALE-X99-7001", "Review", "Unusual resale path and device mismatch"],
];

const schedule = [
  {
    match: "Semi-final A",
    teams: "Coastal FC vs North City",
    time: "16:00",
    venue: "City Arena",
    note: "High attendance, clear weather window",
  },
  {
    match: "Semi-final B",
    teams: "Metro United vs Highland SC",
    time: "19:45",
    venue: "City Arena",
    note: "Travel buffer is tight for Highland SC",
  },
  {
    match: "Final",
    teams: "Winner A vs Winner B",
    time: "20:00",
    venue: "City Arena",
    note: "Broadcast priority and maximum security staffing",
  },
  {
    match: "Youth Showcase",
    teams: "Academy Select vs Regional XI",
    time: "13:00",
    venue: "Training Pitch",
    note: "Move if rain probability crosses 60 percent",
  },
];

const fanRecommendations = [
  ["Fastest entry", "Use South Gate now. It is 6 minutes faster than North Gate."],
  ["Food", "Order from East Plaza kiosk E4 for the shortest pickup window."],
  ["Merchandise", "Scarf stock is strongest near section B10."],
  ["Facility", "Closest low-wait restroom from West Stand is W2."],
];

function densityFor(zone) {
  const effect = scenarioEffects[state.scenario].density[zone.id] || 0;
  const wave = Math.round(Math.sin((state.tick + zone.baseDensity) / 2) * 3);
  return clamp(zone.baseDensity + effect + wave, 5, 99);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function bandForDensity(density) {
  if (density >= 90) return "critical";
  if (density >= 76) return "high";
  if (density >= 52) return "medium";
  return "low";
}

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function renderStadium() {
  const board = document.querySelector("#stadiumBoard");
  board.innerHTML = '<div class="pitch" aria-hidden="true"></div><div class="route-line" aria-hidden="true"></div>';

  zones.forEach((zone) => {
    const density = densityFor(zone);
    const button = document.createElement("button");
    button.className = `zone-button zone-${bandForDensity(density)}`;
    button.style.left = `${zone.x}%`;
    button.style.top = `${zone.y}%`;
    button.dataset.zone = zone.id;
    button.innerHTML = `
      <strong>${zone.name}</strong>
      <span>${zone.type} - ${density}% density</span>
      <span>${zone.wait + waitLift()} min wait</span>
    `;
    if (zone.id === state.selectedZone) {
      button.classList.add("selected");
    }
    button.addEventListener("click", () => {
      state.selectedZone = zone.id;
      renderAll();
    });
    board.appendChild(button);
  });
}

function waitLift() {
  if (state.scenario === "gates") return 4;
  if (state.scenario === "halftime") return 3;
  if (state.scenario === "weather") return 2;
  if (state.scenario === "security") return 5;
  return 0;
}

function renderMetrics() {
  const effect = scenarioEffects[state.scenario];
  const selected = zones.find((zone) => zone.id === state.selectedZone) || zones[0];
  const averageWait = Math.round(
    zones.reduce((total, zone) => total + zone.wait + waitLift(), 0) / zones.length
  );
  const revenue = 318000 + state.tick * 9500 + (state.scenario === "halftime" ? 84000 : 0);

  document.querySelector("#attendanceMetric").textContent = effect.attendance.toLocaleString("en-US");
  document.querySelector("#attendanceTrend").textContent =
    state.scenario === "weather" ? "-3 percent vs forecast" : "+8 percent vs forecast";
  document.querySelector("#waitMetric").textContent = `${averageWait} min`;
  document.querySelector("#waitTrend").textContent = `${selected.name} selected`;
  document.querySelector("#riskMetric").textContent = effect.risk;
  document.querySelector("#riskTrend").textContent = `${alertsByScenario[state.scenario].length} active alerts`;
  document.querySelector("#revenueMetric").textContent = currency(revenue);
  document.querySelector("#revenueTrend").textContent =
    state.scenario === "halftime" ? "Food demand up 24 percent" : "Food demand up 14 percent";
}

function renderSelectedZone() {
  const selected = zones.find((zone) => zone.id === state.selectedZone) || zones[0];
  document.querySelector("#selectedZoneName").textContent = selected.name;
  document.querySelector("#selectedZoneAction").textContent = selected.action;
}

function renderAlerts() {
  const feed = document.querySelector("#alertFeed");
  const alerts = alertsByScenario[state.scenario];
  feed.innerHTML = alerts
    .map(
      ([level, source, text]) => `
        <article class="feed-item">
          <span class="feed-type ${level}">${level}</span>
          <div>
            <strong>${source}</strong>
            <p>${text}</p>
          </div>
        </article>
      `
    )
    .join("");

  const highAlert = alerts.find(([level]) => level === "critical" || level === "high");
  const severity = highAlert ? highAlert[0] : "Medium";
  document.querySelector("#feedSeverity").textContent = severity[0].toUpperCase() + severity.slice(1);
}

function renderForecasts() {
  const list = document.querySelector("#forecastList");
  list.innerHTML = forecasts
    .map(
      ([name, description, value]) => `
        <article class="forecast-item">
          <strong>${name}</strong>
          <p>${description}</p>
          <div class="progress-track"><div class="progress-fill" style="width:${value}%"></div></div>
        </article>
      `
    )
    .join("");
}

function renderOptimizer() {
  const list = document.querySelector("#optimizerList");
  const scenarioLine =
    state.scenario === "security"
      ? ["Emergency routing", "Close West Stand service corridor and publish alternate route."]
      : state.scenario === "weather"
        ? ["Weather response", "Move exposed kiosks indoors and prepare covered concourses."]
        : ["Fan flow", "Publish route notification to app users in sections N and E."];
  const items = [scenarioLine, ...optimizerBase];
  list.innerHTML = items
    .map(
      ([name, description]) => `
        <article class="optimizer-item">
          <strong>${name}</strong>
          <p>${description}</p>
        </article>
      `
    )
    .join("");
}

function renderTicketing(bestSeatIds = ["B1", "B2"]) {
  const seatMap = document.querySelector("#seatMap");
  seatMap.innerHTML = seats
    .map((seat) => {
      const classes = ["seat"];
      if (seat.taken) classes.push("taken");
      if (seat.tier === "premium") classes.push("premium");
      if (bestSeatIds.includes(seat.id)) classes.push("best");
      return `<div class="${classes.join(" ")}" title="${currency(seat.price)}">${seat.id}</div>`;
    })
    .join("");

  document.querySelector("#ticketQueue").innerHTML = ticketQueue
    .map(
      ([code, status, detail]) => `
        <article class="ticket-row">
          <div>
            <strong>${code}</strong>
            <p>${detail}</p>
          </div>
          <span>${status}</span>
        </article>
      `
    )
    .join("");
}

function recommendSeats() {
  const priority = document.querySelector("#seatPriority").value;
  const groupSize = Number(document.querySelector("#groupSize").value);
  const budget = Number(document.querySelector("#seatBudget").value);
  const available = seats.filter((seat) => !seat.taken && seat.price <= budget);
  const scored = available
    .map((seat) => {
      let score = 100 - Math.abs(seat.price - budget) / 4;
      if (seat.tags.includes(priority)) score += 60;
      if (priority === "view" && seat.tier === "premium") score += 45;
      if (priority === "budget" && seat.price < 100) score += 40;
      return { ...seat, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored.slice(0, groupSize).map((seat) => seat.id);
  renderTicketing(best.length ? best : ["C1"]);
}

function scanTicket() {
  const input = document.querySelector("#ticketCode").value.trim().toUpperCase();
  const result = document.querySelector("#scanResult");
  let status = "Valid ticket";
  let detail = "Ticket pattern, gate history, and device fingerprint look consistent.";
  let className = "valid";

  if (!/^CITY-(FINAL|RESALE)-[A-Z][0-9]{2}-[0-9]{4}$/.test(input)) {
    status = "Invalid format";
    detail = "The code does not match this tournament's signed ticket pattern.";
    className = "danger";
  } else if (input.includes("B07") || input.endsWith("1290")) {
    status = "Duplicate ticket";
    detail = "This ticket was already scanned at Gate E3. Hold for supervisor review.";
    className = "danger";
  } else if (input.includes("RESALE") || input.includes("X99")) {
    status = "Review required";
    detail = "Resale chain and device fingerprint produce a medium fraud score.";
    className = "warning";
  }

  result.className = `scan-result ${className}`;
  result.innerHTML = `<strong>${status}</strong><span>${detail}</span>`;
}

function renderSchedule() {
  const list = document.querySelector("#scheduleList");
  const optimizedTimes = ["15:30", "18:50", "20:15", "12:15"];
  list.innerHTML = schedule
    .map((item, index) => {
      const time = state.optimizedSchedule ? optimizedTimes[index] : item.time;
      const tag = state.optimizedSchedule
        ? index === 1
          ? "Travel buffer fixed"
          : index === 3
            ? "Rain-safe slot"
            : "Optimized"
        : "Current";
      return `
        <article class="schedule-item">
          <div>
            <strong>${item.match} - ${item.teams}</strong>
            <p>${time} at ${item.venue}. ${item.note}</p>
          </div>
          <span class="schedule-tag">${tag}</span>
        </article>
      `;
    })
    .join("");
}

function renderReport() {
  const scenario = scenarioEffects[state.scenario];
  const scheduleLine = state.optimizedSchedule
    ? "Scheduling: Semi-final B moved earlier to restore team recovery and broadcast buffer."
    : "Scheduling: Current fixture plan is viable, but Semi-final B has a tight travel buffer.";
  document.querySelector("#opsReport").textContent = `AI post-match and operations brief

Current state: ${state.scenario.toUpperCase()} scenario with ${scenario.risk.toLowerCase()} operational risk.

Crowd: North Gate and Parking P3 remain the main pressure points. Suggested action is to open overflow lanes and publish app reroutes.

Security: Vision and access-control signals are being prioritized by severity. Human supervisors should confirm high-risk alerts before enforcement.

Commercial: Food and beverage demand is above baseline. Move mobile vendors toward high-density concourses before halftime.

${scheduleLine}

Next action: dispatch staff, refresh signage, and update fan assistant recommendations.`;
}

function renderFanAssistant() {
  const picks = document.querySelector("#fanPicks");
  picks.innerHTML = fanRecommendations
    .map(
      ([title, detail]) => `
        <article class="pick-item">
          <strong>${title}</strong>
          <p>${detail}</p>
        </article>
      `
    )
    .join("");

  const chat = document.querySelector("#chatWindow");
  if (!chat.dataset.ready) {
    addMessage(
      "bot",
      "Hi. I can help with gates, seats, food pickup, restrooms, merchandise, match timing, and route changes."
    );
    chat.dataset.ready = "true";
  }
}

function addMessage(role, text) {
  const chat = document.querySelector("#chatWindow");
  const message = document.createElement("div");
  message.className = `message ${role}`;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function assistantReply(text) {
  const query = text.toLowerCase();
  if (query.includes("gate") || query.includes("entry")) {
    return "Use South Gate right now. North Gate is congested and the dashboard recommends routing arrivals through East Plaza.";
  }
  if (query.includes("food") || query.includes("drink") || query.includes("order")) {
    return "East Plaza kiosk E4 has the shortest pickup window. Vendor Row is busy, so preorder pickup is better than walk-up.";
  }
  if (query.includes("seat") || query.includes("section")) {
    return "For a balanced view and lower crowding, section B12 is the best current recommendation.";
  }
  if (query.includes("restroom") || query.includes("toilet")) {
    return "Restroom W2 has the lowest wait near West Stand. Avoid W3 during halftime.";
  }
  if (query.includes("merch") || query.includes("scarf") || query.includes("shop")) {
    return "The merchandise kiosk near B10 has strong stock and lighter queueing than the main store.";
  }
  if (query.includes("match") || query.includes("score") || query.includes("time")) {
    return "Kickoff is scheduled for 20:00. If weather changes, the tournament ops panel will publish the revised time.";
  }
  if (query.includes("emergency") || query.includes("exit")) {
    return "Follow the nearest green exit signs. If you are near West Stand, route toward South Gate and avoid the service corridor.";
  }
  return "Best current advice: use South Gate, preorder from East Plaza E4, and watch for route notifications if North Gate density rises.";
}

function renderSustainability() {
  const energy = state.energyOptimized
    ? [
        ["Bowl lighting", "82 percent", "Dimmed non-broadcast zones while keeping pitch lighting stable."],
        ["HVAC", "68 percent", "Adjusted concourse cooling based on live density and weather."],
        ["Solar draw", "21 percent", "Battery discharge delayed until post-match peak."],
        ["Projected savings", "14.8 MWh", "Lower load without affecting safety or broadcast needs."],
      ]
    : [
        ["Bowl lighting", "96 percent", "Broadcast and seating zones running at event preset."],
        ["HVAC", "84 percent", "Concourse cooling follows standard occupancy plan."],
        ["Solar draw", "17 percent", "Battery discharge starts during halftime demand peak."],
        ["Projected savings", "7.1 MWh", "Optimization available for low-density concourses."],
      ];

  document.querySelector("#energyGrid").innerHTML = energy
    .map(
      ([name, value, detail]) => `
        <article class="energy-item">
          <strong>${name}</strong>
          <p>${value}</p>
          <p>${detail}</p>
        </article>
      `
    )
    .join("");

  const waste = [
    ["Smart bins", "North Gate bins at 74 percent. Dispatch cleaning in 18 minutes."],
    ["Recycling", "Projected diversion rate is 61 percent with current signage."],
    ["Carbon", "Event footprint forecast is 74 tCO2e, down 9 percent from baseline."],
    ["Water", "Restroom flow suggests 11 percent lower water use than comparable event."],
  ];

  document.querySelector("#sustainabilityList").innerHTML = waste
    .map(
      ([name, detail]) => `
        <article class="sustainability-item">
          <strong>${name}</strong>
          <p>${detail}</p>
        </article>
      `
    )
    .join("");
}

function renderBanner() {
  document.querySelector("#bannerText").textContent = scenarioEffects[state.scenario].banner;
}

function renderClock() {
  const minutes = 45 + state.tick * 3;
  const hour = 18 + Math.floor(minutes / 60);
  const minute = minutes % 60;
  document.querySelector("#systemClock").textContent =
    `Match day ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function renderAll() {
  renderClock();
  renderBanner();
  renderMetrics();
  renderStadium();
  renderSelectedZone();
  renderAlerts();
  renderForecasts();
  renderOptimizer();
  renderTicketing();
  renderSchedule();
  renderReport();
  renderFanAssistant();
  renderSustainability();
}

function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
      document.querySelector(`#${button.dataset.view}-view`).classList.add("active");

      const labels = {
        command: "AI Operations Dashboard",
        ticketing: "AI Ticketing and Seat Optimization",
        tournament: "Tournament Operations",
        fan: "Smart Fan Experience",
        sustainability: "Sustainability Management",
      };
      document.querySelector("#viewTitle").textContent = labels[button.dataset.view];
    });
  });

  document.querySelector("#scenarioSelect").addEventListener("change", (event) => {
    state.scenario = event.target.value;
    state.tick += 1;
    renderAll();
  });

  document.querySelector("#tickButton").addEventListener("click", () => {
    state.tick += 1;
    renderAll();
  });

  document.querySelectorAll(".segment").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".segment").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      state.mapMode = button.dataset.mapMode;
      const banner = {
        crowd: scenarioEffects[state.scenario].banner,
        security: "Security mode highlights camera, access-control, and emergency response alerts.",
        routes: "Route mode recommends lower-density gates and protected emergency paths.",
      };
      document.querySelector("#bannerText").textContent = banner[state.mapMode];
    });
  });

  document.querySelector("#dispatchButton").addEventListener("click", () => {
    const selected = zones.find((zone) => zone.id === state.selectedZone);
    document.querySelector("#bannerText").textContent = `Dispatch sent: ${selected.action}.`;
  });

  document.querySelector("#seatBudget").addEventListener("input", (event) => {
    document.querySelector("#budgetReadout").textContent = currency(Number(event.target.value));
  });

  document.querySelector("#recommendSeat").addEventListener("click", recommendSeats);
  document.querySelector("#scanTicket").addEventListener("click", scanTicket);

  document.querySelector("#optimizeSchedule").addEventListener("click", () => {
    state.optimizedSchedule = true;
    renderSchedule();
    renderReport();
  });

  document.querySelector("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#chatInput");
    const text = input.value.trim();
    if (!text) return;
    addMessage("user", text);
    input.value = "";
    window.setTimeout(() => addMessage("bot", assistantReply(text)), 250);
  });

  document.querySelector("#optimizeEnergy").addEventListener("click", () => {
    state.energyOptimized = true;
    renderSustainability();
    document.querySelector("#bannerText").textContent =
      "Energy optimizer applied: lighting and HVAC adjusted for live crowd density.";
  });
}

bindEvents();
renderAll();
