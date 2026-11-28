using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;

namespace ClearDarkDesktopSetup
{
    public class InstallerForm : Form
    {
        private Label lblTitle;
        private Label lblStatus;
        private ProgressBar progressBar;
        private Button btnClose;
        private string installDir;

        public InstallerForm()
        {
            this.Text = "Clear Dark Desktop — Setup & Launcher";
            this.Size = new Size(460, 220);
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = Color.FromArgb(14, 18, 28);
            this.ForeColor = Color.White;
            try { this.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            lblTitle = new Label
            {
                Text = "Clear Dark Desktop",
                Font = new Font("Segoe UI", 15, FontStyle.Bold),
                ForeColor = Color.FromArgb(166, 240, 255),
                Location = new Point(24, 20),
                AutoSize = true
            };

            lblStatus = new Label
            {
                Text = "Připravuji instalaci a konfiguraci...",
                Font = new Font("Segoe UI", 9.5f),
                ForeColor = Color.FromArgb(200, 215, 235),
                Location = new Point(26, 62),
                Size = new Size(400, 42)
            };

            progressBar = new ProgressBar
            {
                Location = new Point(26, 112),
                Size = new Size(392, 22),
                Minimum = 0,
                Maximum = 100,
                Value = 5
            };

            btnClose = new Button
            {
                Text = "Hotovo",
                Location = new Point(328, 148),
                Size = new Size(90, 28),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(30, 50, 80),
                ForeColor = Color.White,
                Visible = false
            };
            btnClose.FlatAppearance.BorderColor = Color.FromArgb(80, 170, 220);
            btnClose.Click += (s, e) => this.Close();

            this.Controls.Add(lblTitle);
            this.Controls.Add(lblStatus);
            this.Controls.Add(progressBar);
            this.Controls.Add(btnClose);

            installDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "ClearDarkDesktop"
            );

            this.Shown += async (s, e) => await RunInstallAsync();
        }

        private void SetProgress(int pct, string msg)
        {
            if (InvokeRequired)
            {
                Invoke(new Action(() => SetProgress(pct, msg)));
                return;
            }
            progressBar.Value = Math.Max(0, Math.Min(100, pct));
            lblStatus.Text = msg;
        }

        private void StopExistingInstances()
        {
            try
            {
                foreach (var proc in Process.GetProcessesByName("electron"))
                {
                    try
                    {
                        string path = "";
                        try { path = proc.MainModule.FileName; } catch { }
                        if (string.IsNullOrEmpty(path) || path.IndexOf("ClearDarkDesktop", StringComparison.OrdinalIgnoreCase) >= 0 || path.IndexOf("clear-dark-desktop", StringComparison.OrdinalIgnoreCase) >= 0)
                        {
                            proc.Kill();
                            proc.WaitForExit(2000);
                        }
                    }
                    catch { }
                }
            }
            catch { }
        }

        private void CreateShortcut(string shortcutPath, string targetPath, string arguments, string workDir, string iconPath)
        {
            try
            {
                Type t = Type.GetTypeFromProgID("WScript.Shell");
                if (t == null) return;
                dynamic shell = Activator.CreateInstance(t);
                dynamic shortcut = shell.CreateShortcut(shortcutPath);
                shortcut.TargetPath = targetPath;
                if (!string.IsNullOrEmpty(arguments)) shortcut.Arguments = arguments;
                shortcut.WorkingDirectory = workDir;
                if (!string.IsNullOrEmpty(iconPath) && File.Exists(iconPath)) shortcut.IconLocation = iconPath;
                shortcut.WindowStyle = 1;
                shortcut.Save();
            }
            catch { }
        }

        private async Task RunInstallAsync()
        {
            try
            {
                await Task.Run(() =>
                {
                    SetProgress(10, "Ukončuji případnou běžící instanci...");
                    StopExistingInstances();

                    SetProgress(20, "Vytvářím cílovou složku: " + installDir);
                    Directory.CreateDirectory(installDir);

                    string tempZip = Path.Combine(Path.GetTempPath(), "ClearDarkDesktop_payload_" + Guid.NewGuid().ToString("N") + ".zip");
                    try
                    {
                        SetProgress(30, "Extrahuji instalační balíček...");
                        using (Stream resStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("ClearDarkDesktop.payload.zip"))
                        {
                            if (resStream == null) throw new Exception("Embedded payload not found.");
                            using (FileStream fs = new FileStream(tempZip, FileMode.Create, FileAccess.Write))
                            {
                                resStream.CopyTo(fs);
                            }
                        }

                        SetProgress(45, "Rozbaluji aplikaci a Electron runtime (může chvilku trvat)...");
                        using (ZipArchive archive = ZipFile.OpenRead(tempZip))
                        {
                            int total = archive.Entries.Count;
                            int done = 0;
                            foreach (ZipArchiveEntry entry in archive.Entries)
                            {
                                string destPath = Path.GetFullPath(Path.Combine(installDir, entry.FullName));
                                if (!destPath.StartsWith(Path.GetFullPath(installDir), StringComparison.OrdinalIgnoreCase)) continue;

                                if (string.IsNullOrEmpty(entry.Name))
                                {
                                    Directory.CreateDirectory(destPath);
                                }
                                else
                                {
                                    Directory.CreateDirectory(Path.GetDirectoryName(destPath));
                                    entry.ExtractToFile(destPath, true);
                                }
                                done++;
                                if (done % 30 == 0 || done == total)
                                {
                                    int pct = 45 + (int)((done / (double)Math.Max(1, total)) * 40);
                                    SetProgress(pct, string.Format("Rozbaluji soubory ({0}/{1})...", done, total));
                                }
                            }
                        }
                    }
                    finally
                    {
                        try { if (File.Exists(tempZip)) File.Delete(tempZip); } catch { }
                    }

                    SetProgress(88, "Konfiguruji spouštění po startu Windows...");
                    string appDir = Path.Combine(installDir, "app");
                    string electronExe = Path.Combine(installDir, "electron", "electron.exe");
                    string iconPath = Path.Combine(appDir, "assets", "icon.ico");
                    string vbsPath = Path.Combine(installDir, "ClearDarkDesktop-Launcher.vbs");

                    string vbsContent = "Set WshShell = CreateObject(\"WScript.Shell\")\r\n"
                        + "appDir = \"" + appDir.Replace("\"", "\"\"") + "\"\r\n"
                        + "electron = \"" + electronExe.Replace("\"", "\"\"") + "\"\r\n"
                        + "WshShell.CurrentDirectory = appDir\r\n"
                        + "WshShell.Run \"\"\"\" & electron & \"\"\" \"\"\" & appDir & \"\"\"\", 1, False\r\n";
                    File.WriteAllText(vbsPath, vbsContent, Encoding.Default);

                    // 1. HKCU Run registry key (works without admin rights on any PC!)
                    try
                    {
                        using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true))
                        {
                            if (key != null)
                            {
                                key.SetValue("ClearDarkDesktop", "wscript.exe \"" + vbsPath + "\"");
                            }
                        }
                    }
                    catch { }

                    // 2. Startup folder shortcut + Desktop & Start Menu shortcuts
                    string startupDir = Environment.GetFolderPath(Environment.SpecialFolder.Startup);
                    string desktopDir = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                    string startMenuDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Clear Dark Desktop");
                    Directory.CreateDirectory(startMenuDir);

                    CreateShortcut(Path.Combine(startupDir, "Clear Dark Desktop.lnk"), "wscript.exe", "\"" + vbsPath + "\"", appDir, iconPath);
                    CreateShortcut(Path.Combine(desktopDir, "Clear Dark Desktop.lnk"), "wscript.exe", "\"" + vbsPath + "\"", appDir, iconPath);
                    CreateShortcut(Path.Combine(startMenuDir, "Clear Dark Desktop.lnk"), "wscript.exe", "\"" + vbsPath + "\"", appDir, iconPath);

                    SetProgress(95, "Spouštím Clear Dark Desktop...");
                    var psi = new ProcessStartInfo
                    {
                        FileName = electronExe,
                        Arguments = "\"" + appDir + "\"",
                        WorkingDirectory = appDir,
                        UseShellExecute = false
                    };
                    Process.Start(psi);

                    SetProgress(100, "Hotovo! Aplikace běží a je nastavena pro automatické spuštění po zapnutí PC.");
                });

                btnClose.Visible = true;
                await Task.Delay(2500);
                this.Close();
            }
            catch (Exception ex)
            {
                SetProgress(0, "Chyba instalace: " + ex.Message);
                btnClose.Visible = true;
            }
        }

        [STAThread]
        public static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new InstallerForm());
        }
    }
}
