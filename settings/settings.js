// Elements
const muazzinSelect = document.getElementById("muazzinSelect");
const azanToggle = document.getElementById("azanToggle");
const offsetInput = document.getElementById("offsetInput");
const saveBtn = document.getElementById("saveBtn");

// Load saved settings
chrome.storage.local.get(["muazzin", "azanEnabled", "offset"], (result) => {
  muazzinSelect.value = result.muazzin ?? "muazzin1";
  azanToggle.checked = result.azanEnabled ?? true;
  offsetInput.value = result.offset ?? 0;
});

// Save settings
saveBtn.addEventListener("click", () => {
  chrome.storage.local.set({
    muazzin: muazzinSelect.value,
    azanEnabled: azanToggle.checked,
    offset: Number(offsetInput.value)
  }, () => {
    alert("Settings saved!");
  });
});
