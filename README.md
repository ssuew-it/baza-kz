# Baza KZ

Baza kontaktów zewnętrznych Komisji ds. Kontaktów Zewnętrznych Samorządu Studenckiego UEW: partnerzy, historia kontaktów przy projektach i współprace długoterminowe.

Aplikacja jest nakładką na arkusz Google — **arkusz jest jedynym źródłem danych** i można go dalej edytować ręcznie (strona pokazuje zmiany po chwili, sama się odświeża).

- Logowanie tylko kontami `@samorzad.ue.wroc.pl` (Google).
- Role: każdy z domeny przegląda; **edytor** i **admin** wpisani w zakładce `Dostęp`.
- Dane kontaktowe (mail, telefon) odsłania się przyciskiem „Pokaż kontakt”; każde odsłonięcie trafia do ukrytej zakładki `_Dziennik`. Pod odsłoniętym kontaktem widać, kto i kiedy go odsłonił.
- PWA z powiadomieniami push (na start: „Nowy partner w bazie”).

Projekt i decyzje: [`docs/superpowers/specs/2026-12-09-baza-kz-design.md`](docs/superpowers/specs/2026-12-09-baza-kz-design.md).

## Uruchomienie

Konfiguracja Google Cloud, arkusza i Vercela krok po kroku: **[`docs/SETUP.md`](docs/SETUP.md)**.

```bash
npm install
cp .env.example .env.local   # uzupełnij wartości
npm run setup-sheet -- --admin twoj.mail@samorzad.ue.wroc.pl   # raz, na pustym arkuszu
npm run dev
```

Podgląd bez Google (fikcyjne dane, tylko lokalnie — w produkcji wyłączony):

```bash
DEMO_MODE=1 AUTH_SECRET=cokolwiek-dlugiego npm run dev
```

`DEMO_DELAY_MS=3000` dodatkowo udaje wolny arkusz (do oglądania ekranów ładowania).

## Komendy

| Komenda | Co robi |
|---|---|
| `npm run dev` | serwer deweloperski |
| `npm test` | testy (Vitest) |
| `npm run build` | build produkcyjny |
| `npm run setup-sheet -- --admin …` | tworzy strukturę pustego arkusza |
| `npm run repair-sheet` | przywraca listy rozwijane w arkuszu; z `-- --protect` także ochronę zakładek, z `-- --dry` tylko podgląd |

## Struktura

- `src/lib/sheets/` — kontrakt z arkuszem (`schema.ts`), parsowanie, jedyny moduł z dostępem do Google (`client.ts`), cache (`snapshot.ts`).
- `src/lib/domain/` — czyste funkcje: wyszukiwanie, historia, kafelki, wiersze do zapisu.
- `src/app/actions/` — akcje serwera (zapisy, odsłanianie kontaktów, push).
- `src/app/(app)/` — ekrany aplikacji.
