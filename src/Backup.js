// Backup.js: saves all data to a file, and reads it back.
// It only deals with the file: SettingsScreen puts the data in the app.
//
//   Export -> iPhone share sheet -> "Save to Files" (or send it to yourself)
//   Import -> pick the .json file -> readBackupFile() returns its data
//
// Backups from the original app (FinanceApp) have the same format.

import { getTodayText } from "./Calculations.js";
import { convertOldData } from "./Storage.js";

// Creates the backup file and lets you save it.
export async function exportBackupFile(app_data) {
  const file_name = `trevofinance-backup-${getTodayText()}.json`;
  const backup_text = JSON.stringify(app_data, null, 2);
  const backup_file = new File([backup_text], file_name, {
    type: "application/json",
  });

  // On iPhone this opens the share sheet, where you can save it in Files.
  if (navigator.canShare && navigator.canShare({ files: [backup_file] })) {
    try {
      await navigator.share({ files: [backup_file] });
    } catch (share_error) {
      // AbortError = you closed the share sheet; that's not a problem
      if (share_error.name !== "AbortError") throw share_error;
    }
    return;
  }

  // On a computer: a normal download.
  const file_url = URL.createObjectURL(backup_file);
  const download_link = document.createElement("a");
  download_link.href = file_url;
  download_link.download = file_name;
  download_link.click();
  URL.revokeObjectURL(file_url);
}

// Reads a chosen backup file and returns its data.
// An old backup (without subservices or receipts) is converted too.
// Throws an error if the file is not a valid backup.
export async function readBackupFile(backup_file) {
  const data = JSON.parse(await backup_file.text());
  if (!Array.isArray(data.services) || !Array.isArray(data.payments)) {
    throw new Error("Not a backup file");
  }
  convertOldData(data);
  return data;
}
