const { ipcRenderer } = require('electron');
const { marked } = require('marked');

// Window controls
const minBtn = document.getElementById('min-btn');
const maxBtn = document.getElementById('max-btn');
const closeBtn = document.getElementById('close-btn');

// Tabs
let tabs = [];
let activeTabId = null;
const tabsBar = document.getElementById('tabs-bar');

// File operations
const newBtn = document.getElementById('newBtn');
const openBtn = document.getElementById('openBtn');
const saveBtn = document.getElementById('saveBtn');
const pdfBtn = document.getElementById('pdfBtn');

// Components
const editor = document.getElementById('editor');
const preview = document.getElementById('preview');

// File Operations Events
//----------------------------
newBtn.addEventListener('click', () => createNewTab());
pdfBtn.addEventListener('click', () => {
    ipcRenderer.send('export-pdf');
});
openBtn.addEventListener('click', () => {
    ipcRenderer.send('open-document');
});
saveBtn.addEventListener('click', () => {
    const content = editor.value;
    ipcRenderer.send('save-document', content);
});

// Windows Operations Events
//----------------------------
minBtn.addEventListener('click', () => ipcRenderer.send('window-minimize'));
maxBtn.addEventListener('click', () => ipcRenderer.send('window-maximize'));
closeBtn.addEventListener('click', () => ipcRenderer.send('window-close'));

// Programs Events
//----------------------------
ipcRenderer.on('file-opened', (event, content) => {
    editor.value = content;
    preview.innerHTML = marked.parse(content);
});
editor.addEventListener('input', () => {
    const rawValue = editor.value;
    preview.innerHTML = marked.parse(rawValue);
});


// Tabs Functions
//----------------------------
function createNewTab(title = "Sans titre", content = "") {
    const id = Date.now();
    const tab = { id, title, content }
    tabs.push(tab);
    switchTab(id);
    renderTabs();
}

function renderTabs() {
    tabsBar.innerHTML = ''
    tabs.forEach(tab => {
        const tabEl = document.createElement('div');
        tabEl.className = `tab ${tab.id === activeTabId ? 'active' : ''}`;
        tabEl.innerHTML = `
            <span>${tab.title}</span>
            <button class="close-tab" onclick="closeTab(${tab.id}, event)>✕</button>
        `;
        tabEl.onclick = () => switchTab(tab.id);
        tabsBar.appendChild(tabEl);
    });
}

function switchTab(id) {
    if (activeTabId) {
        const currentTab = tabs.find(tab => tab.id === activeTabId);
        if (currentTab) {
            currentTab.content = editor.value;
        }
    }
    activeTabId = id;
    const nextTab = tabs.find(tab => tab.id === id);
    if (nextTab) {
        editor.value = nextTab.content;
        preview.innerHTML = marked.parse(nextTab.content);
    }
    renderTabs();
}

// Initialize 
createNewTab();