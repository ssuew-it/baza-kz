import { STATUSES } from "./schema";

/** Rows written to the „Instrukcja” tab (column A = heading/label, column B = text). */
export const INSTRUCTION_ROWS: string[][] = [
  ["Baza KZ: jak pracować z arkuszem", ""],
  ["", ""],
  ["Czym jest ten arkusz?", "To jedyne źródło danych aplikacji Baza KZ. Zmiana wpisana tutaj pojawi się w aplikacji najpóźniej po minucie."],
  ["Firmy", "Każdy wiersz to jedna firma. Kolumnę ID zostaw pustą, bo aplikacja nada ją sama. W kolumnach Logo i Mediapack wklejasz linki: do pliku z logo i do folderu na Dysku. Jeśli „Uczących się” jest kilku, oddziel ich przecinkami."],
  ["Osoby", "Każdy wiersz to jedna osoba kontaktowa w firmie. Firma może mieć kilka osób. Firmę wybierasz z listy, a ID zostaw puste. Imię i stanowisko widzi w aplikacji każdy, a mail, telefon i uwagi dopiero po kliknięciu „Pokaż kontakt”. Mail i telefon w zakładce Firmy to ogólny kontakt do firmy, np. do biura."],
  ["Projekty", "Każdy wiersz to jeden projekt. Akronim pisz wielkimi literami razem z rokiem, np. JWK26. Projekt „Samorząd” zostaw: wybiera się go przy kontaktach w imieniu całego Samorządu, poza konkretnym projektem."],
  ["Kontakty", "Każdy wiersz to jeden kontakt z firmą przy konkretnym projekcie. W aplikacji te wiersze składają się na „Historię kontaktu”. Firmę i projekt wybierasz z listy, a jeśli ich tam nie ma, najpierw dodaj je w zakładce Firmy albo Projekty. Datę wpisuj jako RRRR-MM-DD. Kolumnę ID zostaw pustą, aplikacja uzupełni ją przy pierwszej edycji wpisu."],
  ["Widoki filtrów", "Dane → Widoki filtrów → „tylko <AKRONIM>” pokazuje kontakty jednego projektu."],
  ["Zmiana nazwy firmy", "Najwygodniej zmienić ją w aplikacji, bo poprawi też wszystkie kontakty tej firmy. Jeśli zmieniasz nazwę ręcznie, popraw ją również w każdym jej wierszu w zakładce Kontakty."],
  ["Usuwanie", "Zamiast usuwać wiersz, zaznacz „Zarchiwizowana”. Firma albo projekt zniknie z aplikacji, a dane zostaną w arkuszu."],
  ["Zgłoszenia", "Działacze mogą zgłaszać w aplikacji firmy, których brakuje w bazie. Trafiają one do ukrytej zakładki _Zgloszenia, a edytorzy przyjmują je albo odrzucają w aplikacji, w Bazie pod przyciskiem „Zgłoszenia”."],
  ["Dostęp", "Bazę może przeglądać każdy z kontem w domenie @samorzad.ue.wroc.pl. Edytorów i adminów wpisuje admin w zakładce Dostęp. Osobie, która odeszła z Samorządu, ustaw rolę „zablokowany”, a straci dostęp najpóźniej po minucie."],
  ["", ""],
  ["Legenda statusów", ""],
  ...STATUSES.map((s) => [s.value, s.description]),
];
