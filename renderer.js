const { ipcRenderer } = require("electron");
const { marked } = require("marked");

// Window controls
const minBtn = document.getElementById("min-btn");
const maxBtn = document.getElementById("max-btn");
const closeBtn = document.getElementById("close-btn");

// Tabs
let tabs = [];
let activeTabId = null;
const tabsBar = document.getElementById("tabs-bar");

// File operations
const newBtn = document.getElementById("newBtn");
const openBtn = document.getElementById("openBtn");
const saveBtn = document.getElementById("saveBtn");
const pdfBtn = document.getElementById("pdfBtn");

// Components
const editor = document.getElementById("editor");
const preview = document.getElementById("preview");

// File Operations Events
//----------------------------
newBtn.addEventListener("click", () => createNewTab());
pdfBtn.addEventListener("click", () => {
  ipcRenderer.send("export-pdf");
});
openBtn.addEventListener("click", () => {
  ipcRenderer.send("open-document");
});
saveBtn.addEventListener("click", () => {
  const content = editor.value;
  ipcRenderer.send("save-document", content);
});

// Windows Operations Events
//----------------------------
minBtn.addEventListener("click", () => ipcRenderer.send("window-minimize"));
maxBtn.addEventListener("click", () => ipcRenderer.send("window-maximize"));
closeBtn.addEventListener("click", () => ipcRenderer.send("window-close"));

// Programs Events
//----------------------------
ipcRenderer.on("file-opened", (event, content) => {
  editor.value = content;
  preview.innerHTML = marked.parse(content);
});
editor.addEventListener("input", () => {
  const rawValue = editor.value;
  preview.innerHTML = marked.parse(rawValue);
});
ipcRenderer.on("file-opened", (event, { content, fileName }) => {
  createNewTab(fileName, content);
});

// Tabs Functions
//----------------------------

// Add a new tab
function createNewTab(title = "Sans titre", content = "") {
  const id = Date.now();
  const tab = { id, title, content };
  tabs.push(tab);
  switchTab(id);
  renderTabs();
}

// Display tabs
function renderTabs() {
  tabsBar.innerHTML = "";

  tabs.forEach((tab) => {
    const tabEl = document.createElement("div");
    tabEl.className = `tab ${tab.id === activeTabId ? "active" : ""}`;

    const titleSpan = document.createElement("span");
    titleSpan.textContent = tab.title;

    const closeBtn = document.createElement("span");
    closeBtn.className = "close-tab";
    closeBtn.textContent = " ✕";

    closeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      closeTab(tab.id);
    });

    tabEl.addEventListener("click", () => {
      switchTab(tab.id);
    });

    tabEl.appendChild(titleSpan);
    tabEl.appendChild(closeBtn);
    tabsBar.appendChild(tabEl);
  });
}

// Change current tab
function switchTab(id) {
  if (activeTabId) {
    const currentTab = tabs.find((tab) => tab.id === activeTabId);
    if (currentTab) {
      currentTab.content = editor.value;
    }
  }
  activeTabId = id;
  const nextTab = tabs.find((tab) => tab.id === id);
  if (nextTab) {
    editor.value = nextTab.content;
    preview.innerHTML = marked.parse(nextTab.content);
  }
  renderTabs();
}

// Close a tab
function closeTab(id) {
    const index = tabs.findIndex(t => t.id === id);
    if (index === -1) return;

    tabs.splice(index, 1);

    if (activeTabId === id) {
        if (tabs.length > 0) {
            switchTab(tabs[Math.max(0, index - 1)].id);
        } else {
            activeTabId = null;
            createNewTab();
        }
    }
    renderTabs();
}

// Initialize
createNewTab();
