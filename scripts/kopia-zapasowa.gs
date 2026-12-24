/**
 * Kopia arkusza „Baza KZ” dwa razy w miesiącu (Google Apps Script). Instalacja: docs/SETUP.md, „Kopia zapasowa”.
 * Ma być OSOBNYM projektem na script.google.com, na koncie właściciela arkusza. Nie wklejaj go do samego
 * arkusza: każdy, kto edytuje arkusz, mógłby wtedy zmieniać kod działający z uprawnieniami właściciela.
 */
const ID_ARKUSZA = "WKLEJ_ID_ARKUSZA";
const FOLDER = "Baza KZ - kopie zapasowe"; // tworzony w folderze, w którym leży arkusz
const DNI_MIESIACA = [1, 15]; // jedna kopia w miesiącu: [1]
const PRZEDROSTEK = "Baza KZ kopia ";
const DNI = 180;
const ZAWSZE_ZOSTAW = 4;

/** Uruchom raz ręcznie: robi pierwszą kopię i ustawia powtarzanie w DNI_MIESIACA nad ranem. */
function zainstaluj() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  zrobKopie();
  DNI_MIESIACA.forEach((dzien) => ScriptApp.newTrigger("zrobKopie").timeBased().onMonthDay(dzien).atHour(4).create());
}

function zrobKopie() {
  const arkusz = DriveApp.getFileById(ID_ARKUSZA);
  const nadrzedne = arkusz.getParents();
  if (!nadrzedne.hasNext()) throw new Error("To konto nie widzi folderu, w którym leży arkusz.");
  const miejsce = nadrzedne.next();
  const znalezione = miejsce.getFoldersByName(FOLDER);
  const folder = znalezione.hasNext() ? znalezione.next() : miejsce.createFolder(FOLDER);
  const dzien = Utilities.formatDate(new Date(), "Europe/Warsaw", "yyyy-MM-dd");
  arkusz.makeCopy(PRZEDROSTEK + dzien, folder);
  usunStare(folder);
}

/** Do kosza trafiają tylko kopie zrobione przez ten skrypt, starsze niż DNI. */
function usunStare(folder) {
  const kopie = [];
  const pliki = folder.getFiles();
  while (pliki.hasNext()) {
    const plik = pliki.next();
    if (plik.getName().startsWith(PRZEDROSTEK)) kopie.push(plik);
  }
  const granica = Date.now() - DNI * 24 * 60 * 60 * 1000;
  kopie
    .sort((a, b) => b.getDateCreated() - a.getDateCreated())
    .slice(ZAWSZE_ZOSTAW)
    .filter((plik) => plik.getDateCreated().getTime() < granica)
    .forEach((plik) => plik.setTrashed(true));
}
