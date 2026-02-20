// ===== POPUP SCRIPT =====
const toggle = document.getElementById("azanToggle");
const locationSelect = document.getElementById("locationSelect");

// 1️⃣ Load saved azan toggle
chrome.storage.local.get(["azanEnabled"], (result) => {
  toggle.checked = result.azanEnabled ?? true;
});

// 2️⃣ Save toggle when changed
toggle.addEventListener("change", () => {
  chrome.storage.local.set({ azanEnabled: toggle.checked });
});

// 3️⃣ Location select change
locationSelect.addEventListener("change", async (e) => {
  const selected = e.target.value;

  let zoneCode = "WLY01"; // default Kuala Lumpur
  if (selected === "Johor Bahru") zoneCode = "JHR01";
  if (selected === "Penang") zoneCode = "PNG01";

  // Simpan zone ke storage
  await chrome.storage.local.set({ zone: zoneCode });

  // Update background fetch
  chrome.runtime.getBackgroundPage((bg) => {
    if (bg.setZone) bg.setZone(zoneCode);
  });
});

// 4️⃣ Update current prayer dynamically
function updateCurrentPrayerDisplay() {
  chrome.storage.local.get(["azanTimes"], (data) => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    if (!data.azanTimes) return;

    const prayers = Object.entries(data.azanTimes);
    let currentPrayer = "Fajr";

    for (let [name, time] of prayers) {
      const [h, m] = time.split(":").map(Number);
      if (currentHour > h || (currentHour === h && currentMinute >= m)) {
        currentPrayer = name;
      }
    }

    document.getElementById("currentPrayer").innerText = capitalize(currentPrayer);
    document.getElementById("currentTime").innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Update every 1 min
setInterval(updateCurrentPrayerDisplay, 60000);
updateCurrentPrayerDisplay();
