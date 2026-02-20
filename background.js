// ===== AZAN REMINDER (JAKIM API) =====

let azanTimes = {};
let playedToday = {};
let currentDate = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

// Default zone (Kuala Lumpur)
let zone = "WLY01";

// ===============================
// FETCH JAKIM API
// ===============================
async function fetchAzanTimes() {
  try {
    console.log("🌍 Fetching JAKIM data...");

    const response = await fetch(
      `https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&period=today&zone=${zone}`,
      { cache: "no-store" }
    );

    if (!response.ok) throw new Error("Network response not OK");

    const data = await response.json();
    const prayer = data.prayerTime[0];

    azanTimes = {
      fajr: prayer.fajr,
      dhuhr: prayer.dhuhr,
      asr: prayer.asr,
      maghrib: prayer.maghrib,
      isha: prayer.isha
    };

    await chrome.storage.local.set({
      azanTimes,
      savedDate: currentDate
    });

    console.log("✅ JAKIM data saved:", azanTimes);
  } catch (error) {
    console.error("❌ Fetch failed:", error);
  }
}

// ===============================
// LOAD DAILY DATA
// ===============================
async function loadAzanTimes() {
  const stored = await chrome.storage.local.get(["azanTimes", "savedDate"]);

  if (stored.azanTimes && stored.savedDate === currentDate) {
    console.log("📦 Using cached JAKIM data");
    azanTimes = stored.azanTimes;
  } else {
    await fetchAzanTimes();
  }
}

// ===============================
// CHECK AZAN
// ===============================
async function checkAzan() {
  const now = new Date();
  const todayISO = now.toISOString().split("T")[0];

  // Reset daily
  if (todayISO !== currentDate) {
    console.log("🌙 Day changed → reset & refetch JAKIM");
    currentDate = todayISO;
    playedToday = {};
    await fetchAzanTimes();
  }

  // Ambil setting azanEnabled
  const { azanEnabled } = await chrome.storage.local.get("azanEnabled");
  if (!azanEnabled) return;

  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  console.log("🕌 Checking azan at", currentHour + ":" + currentMinute);

  Object.entries(azanTimes).forEach(([name, time]) => {
    if (!time) return;

    const [azanHour, azanMinute] = time.split(":").map(Number);

    const isSameHour = currentHour === azanHour;
    const isWithinMinute = Math.abs(currentMinute - azanMinute) <= 1;

    if (isSameHour && isWithinMinute && !playedToday[name]) {
      playedToday[name] = true;

      chrome.notifications.create({
        type: "basic",
        iconUrl: chrome.runtime.getURL("icons/icon.png"),
        title: "Waktu Azan",
        message: `Telah masuk waktu ${name}`
      });

      console.log("🔔 Azan triggered:", name);
    }
  });
}

// ===============================
// LOCATION CHANGE (future)
async function setZone(newZone) {
  zone = newZone;
  await fetchAzanTimes();
}

// ===============================
// STARTUP
// ===============================
chrome.runtime.onInstalled.addListener(async () => {
  await loadAzanTimes();
  chrome.alarms.create("azanCheck", { periodInMinutes: 1 });
});

chrome.runtime.onStartup.addListener(async () => {
  await loadAzanTimes();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "azanCheck") checkAzan();
});
