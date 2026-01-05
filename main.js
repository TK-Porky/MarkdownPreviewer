const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");

/**
 * This is the main Electron process. It creates a window and loads up the
 * application.
 */
function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    titleBarStyle: "hiddenInset",
    frame: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.loadFile("index.html");

  ipcMain.on("window-minimize", () => win.minimize());
  ipcMain.on("window-maximize", () => {
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.on("window-close", () => win.close());

  ipcMain.on("save-document", (event, content) => {
    dialog
      .showSaveDialog({
        title: "Enregistrer Votre Markdown",
        defaultPath: "mon-fichier.md",
        filters: [{ name: "Markdown", extensions: ["md"] }],
      })
      .then((file) => {
        if (!file.canceled && file.filePath) {
          fs.writeFile(file.filePath, content, (err) => {
            if (err) console.log(err);
            else console.log("Fichier sauvegardé !");
          });
        }
      });
  });

  ipcMain.on("open-document", (event) => {
    dialog
      .showOpenDialog({
        properties: ["openFile"],
        filters: [{ name: "Markdown", extensions: "md" }],
      })
      .then((result) => {
        if (!result.canceled && result.filePaths.length > 0) {
          const content = fs.readFileSync(result.filePaths[0], "utf-8");
          event.reply("file-opened", content);
        }
      });
  });

  ipcMain.on("export-pdf", (event) => {
    const pdfPath = path.join(app.getPath("desktop"), "mon-document.pdf");

    win.webContents
      .printToPDF({
        printBackground: true,
        marginsType: 1,
        pageSize: "A4",
      })
      .then((data) => {
        dialog
          .showSaveDialog({
            title: "Exporter en PDF",
            defaultPath: "document-export.pdf",
            filters: [{ name: "PDF Files", extensions: ["pdf"] }],
          })
          .then((result) => {
            if (!result.canceled && result.filePath) {
              fs.writeFile(result.filePath, data, (error) => {
                if (error) console.error(error);
                else console.log("PDF exporté avec succès !");
              });
            }
          });
      })
      .catch((error) => {
        console.log(error);
      });
  });
}

// When the app is ready, create the window
app.whenReady().then(createWindow);

// Close the app
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
