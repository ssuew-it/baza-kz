import { STATUSES } from "./schema";

/** Rows written to the „Instrukcja” tab (column A = heading/label, column B = text). */
export const INSTRUCTION_ROWS: string[][] = [
  ["Baza KZ — jak pracować z arkuszem", ""],
  ["", ""],
  ["Czym jest ten arkusz?", "To jedyne źródło danych aplikacji Baza KZ. Zmiany wpisane tutaj pojawiają się w aplikacji najpóźniej po około minucie."],
  ["Firmy", "Jeden wiersz = jedna firma. Kolumnę ID zostaw pustą — aplikacja nada ją sama. Logo i Mediapack to linki (do pliku z logo i do folderu na Dysku). „Uczący się” — kilka osób oddziel przecinkami."],
  ["Projekty", "Jeden wiersz = jeden projekt. Akronim pisz wielkimi literami z rokiem, np. JWK26."],
  ["Kontakty", "Jeden wiersz = jeden kontakt z firmą przy danym projekcie (to jest „Historia kontaktu” w aplikacji). Firmę i projekt wybierasz z listy — jeśli ich nie ma, dodaj je najpierw w zakładkach Firmy / Projekty. Datę wpisuj jako RRRR-MM-DD. Kolumnę ID zostaw pustą — aplikacja nada ją przy pierwszej edycji wpisu."],
  ["Widoki filtrów", "Dane → Widoki filtrów → „tylko <AKRONIM>” pokazuje kontakty jednego projektu."],
  ["Zmiana nazwy firmy", "Najlepiej w aplikacji (zaktualizuje też kontakty). Jeśli zmieniasz ręcznie — popraw nazwę również we wszystkich jej wierszach w zakładce Kontakty."],
  ["Usuwanie", "Zamiast usuwać, zaznacz „Zarchiwizowana” — firma/projekt zniknie z aplikacji, a dane zostaną."],
  ["Dostęp", "Każdy z domeny @samorzad.ue.wroc.pl może przeglądać bazę. Edytorów i adminów wpisuje admin w zakładce Dostęp. Osobie, która odeszła z Samorządu, ustaw rolę „zablokowany” — straci dostęp najpóźniej po minucie."],
  ["", ""],
  ["Legenda statusów", ""],
  ...STATUSES.map((s) => [s.value, s.description]),
];
