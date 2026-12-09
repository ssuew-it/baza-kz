# Baza KZ — projekt (design)

Data: 2026-12-09 · Status: do akceptacji

## 1. Po co to jest

Komisja ds. Kontaktów Zewnętrznych Samorządu Studenckiego UEW prowadzi bazę partnerów (firm) i historii kontaktów z nimi w arkuszu Google. Osoba odpowiedzialna za obszar (Zuzia) chce, żeby działacze mogli **szybko zorientować się**, z kim Samorząd już rozmawiał, przy jakim projekcie, z jakim skutkiem i jak wyglądają współprace długoterminowe — w czytelnej, ładnej formie, na telefonie i komputerze.

Aplikacja jest **ładniejszą, bezpieczniejszą nakładką na arkusz**, nie pełnym CRM-em. Arkusz pozostaje jedynym źródłem danych i musi nadal wygodnie działać przy ręcznej edycji (będzie jej dużo).

Szkic odręczny: `D:\Downloads\BAZA KZ 26_27.pdf` (logowanie → „Co chcesz sprawdzić?” → Baza kontaktów / Współprace długoterminowe → karta firmy z historią kontaktu).

## 2. Cele, nie-cele, anty-cele

**Cele**
- Przeglądanie bazy firm z wyszukiwaniem po nazwie, branży i akronimie projektu (np. `JWK26`, `ME27`).
- Karta firmy z danymi i pełną historią kontaktu (wszystkie projekty), z kolorowym statusem.
- Widok współprac długoterminowych (opiekun, uczący się, mediapack, historia).
- Dodawanie i edycja firm, kontaktów i projektów z aplikacji przez osoby z rolą.
- Logowanie wyłącznie kontami `@samorzad.ue.wroc.pl`.
- PWA instalowalna na telefonie, z działającym mechanizmem push (na start: opcjonalne powiadomienie „nowy partner w bazie”).
- Utrudnienie wynoszenia danych kontaktowych i rozliczalność (kto co oglądał).

**Nie-cele (v1)**
- Przechowywanie plików (logo, mediapacki) w aplikacji — tylko linki do Dysku Google.
- Eksport danych, raporty, wykresy, lejek sprzedażowy, przypomnienia o follow-upach.
- Powiadomienia o zmianach zrobionych ręcznie w arkuszu (tylko o tych z aplikacji).
- Wersja angielska.

**Anty-cele (porażka, nawet jeśli „działa”)**
- Aplikacja staje się kopalnią kontaktów do skopiowania „dla siebie”.
- Arkusz robi się nieczytelny lub trudny w ręcznej edycji przez potrzeby aplikacji.
- Cała baza trafia jednorazowo do przeglądarki (np. jako JSON) i da się ją wyciągnąć z DevTools.

## 3. Ograniczenia

- Użytkownicy: wyłącznie działacze; każdy ma konto Google Workspace w domenie `samorzad.ue.wroc.pl`.
- Repozytorium w organizacji GitHub **ssuew-it**, hosting **Vercel**.
- Zero płatnej infrastruktury poza tym, co już jest (Vercel, Google Workspace).
- Przeglądarka **nie potrafi** zablokować zrzutów ekranu (ani na mobile, ani desktop) — ochrona danych opiera się na odstraszaniu i rozliczalności, nie na blokadzie.
- iOS: push działa tylko po dodaniu PWA do ekranu głównego (iOS 16.4+).
- Google Sheets API: limity rzędu ~300 odczytów/min na projekt — wymusza cache po stronie serwera.

## 4. Podejścia (rozważone)

| | Podejście | Plusy | Minusy |
|---|---|---|---|
| **A ✅ wybrane** | Next.js na Vercelu; arkusz jako jedyne źródło danych, czytany/zapisywany przez konto serwisowe; cache serwerowy | Arkusz zostaje w pełni edytowalny ręcznie; zero dodatkowych baz; PWA + push; GitHub + Vercel | Sheets to nie baza: brak transakcji, trzeba ostrożnie z równoległymi zapisami (przy kilku edytorach — akceptowalne) |
| B | Firestore/Postgres + synchronizacja z arkuszem | Szybkość, transakcje | Dwukierunkowa synchronizacja przy częstej edycji ręcznej = konflikty i rozjazdy danych; uderza w główny powód projektu |
| C | Google Apps Script przy arkuszu | Zero infrastruktury, wbudowany login domenowy | Słaby UI, brak porządnego PWA/push, nie pasuje do GitHub/Vercel |

Wybór: **A** (decyzja użytkownika).

## 5. Model danych — nowy arkusz

Struktura arkusza Zuzi (zakładka na projekt) zostaje zastąpiona; użytkownik dał pełną swobodę, pod warunkiem logicznej i uporządkowanej edycji ręcznej. Każda zakładka danych to **Tabela Google** (nagłówki, naprzemienne paski, listy rozwijane, filtry). Zakładki techniczne zaczynają się od `_` i są ukryte/chronione.

### `Firmy` — jeden wiersz = jedna firma
| Kolumna | Typ | Uwagi |
|---|---|---|
| ID | tekst | nadawany przez aplikację (`F-0001`); przy wierszu dodanym ręcznie bez ID aplikacja nadaje go przy pierwszym zapisie |
| Nazwa | tekst | unikalna; źródło listy rozwijanej w `Kontakty` |
| Branża | tekst | wolny tekst (wyszukiwane) |
| Logo | URL | link do pliku na Dysku lub zewnętrzny URL; brak → awatar z inicjałami |
| Strona www | URL | |
| Osoba kontaktowa | tekst | imię, nazwisko, stanowisko |
| Mail | tekst | **wrażliwe** |
| Telefon | tekst | **wrażliwe** |
| Inne kontakty | tekst | **wrażliwe** |
| Mediapack | URL | link do **folderu** na Dysku |
| Długoterminowa | checkbox | |
| Opiekun | tekst | |
| Uczący się | tekst | kilka osób po przecinku; domyślnie następcy, ale bez takiego założenia w logice |
| Wytyczne wizerunkowe | tekst | jak chcą być przedstawiani |
| Notatki | tekst | |
| Zmieniono / Zmienił | data / mail | wypełnia aplikacja przy zapisie |

### `Projekty` — jeden wiersz = jeden projekt
Akronim (`JWK26`, unikalny, źródło listy w `Kontakty`), Pełna nazwa, Rok akademicki (`2026/27`), Termin (tekst/data), Koordynator.

### `Kontakty` — jeden wiersz = jeden kontakt firma × projekt („Historia kontaktu”)
| Kolumna | Typ |
|---|---|
| ID | tekst (`K-0001`, jak w Firmach) |
| Firma | lista ← `Firmy.Nazwa` |
| Projekt | lista ← `Projekty.Akronim` |
| Data kontaktu | data |
| Kto kontaktował | tekst |
| Status | lista, kolorowa (5 wartości niżej) |
| Kontakt użyty | tekst (który kontakt z firmy był wykorzystany) — **wrażliwe** |
| Rodzaj współpracy | lista: finansowa / barterowa / barterowo-finansowa |
| Wartość współpracy | tekst (kwota lub ilość barteru) |
| Świadczenia | tekst (zobowiązania na okres) |
| Co ich interesuje | tekst |
| Wątpliwości | tekst (sytuacje budzące wątpliwości) |
| Informacja po współpracy | tekst (wolna notatka) |
| Zmieniono / Zmienił | data / mail |

**Statusy** (z arkusza Zuzi, z jej kolorami):
| Status | Znaczenie | Kolor |
|---|---|---|
| Udana współpraca | dogadany, przebiegła bez zarzutów | zielony `#B6D7A8` |
| Brak odpowiedzi | | fioletowo-szary `#8E7CC3` |
| Zainteresowany – nie na teraz | wstępnie tak, brak środków/czasu | żółty `#FFD966` |
| Nie jest zainteresowany | odpowiedział, nie na ten moment | jasnoczerwony `#EA9999` |
| BARDZO nie zainteresowany | nie dzwonić | czerwony `#FF0000` |

### `Dostęp` — osoby z uprawnieniami
Mail, Rola (`edytor` / `admin`), Uwagi. Każdy z domeny, kogo tu nie ma, jest **przeglądającym**.

### `Instrukcja`
Krótki opis zasad ręcznej edycji (jak dodać firmę/projekt/kontakt, że nazwę firmy wybiera się z listy, legenda statusów), kontakt do opiekunki bazy.

### Ukryte: `_Dziennik`, `_Push`, `_Ustawienia`
- `_Dziennik`: czas, mail, akcja (`odsłonięcie_kontaktu`, `zapis_firmy`, …), obiekt.
- `_Push`: mail, subskrypcja (JSON), rodzaje powiadomień, data.
- `_Ustawienia`: klucz/wartość (np. dzienny limit odsłonięć, mail w stopce).

**Widoki filtrów** w `Kontakty` per projekt (np. „tylko JWK26”) zastępują dawne zakładki projektowe przy pracy ręcznej.

**Klucz relacji:** `Kontakty.Firma` przechowuje **nazwę** firmy (czytelne ręcznie, wymuszone listą). Zmiana nazwy firmy w aplikacji aktualizuje też wszystkie jej wiersze w `Kontakty`. Instrukcja ostrzega, że ręczna zmiana nazwy wymaga poprawienia kontaktów; aplikacja pokazuje adminom ostrzeżenie o kontaktach wskazujących nieistniejącą firmę/projekt.

## 6. Ekrany

Interfejs po polsku. Mobile-first (dolna nawigacja, duże kafelki), desktop z szerszą siatką.

```
[Logowanie]                [Start]                       [Baza kontaktów]
 ┌──────────────┐          Cześć, Ania 👋               🔍 firma / branża / projekt…
 │   (logo)     │          Co chcesz sprawdzić?         ┌────┐┌────┐┌────┐
 │   Baza KZ    │          ┌────────────┐┌──────────┐   │LOGO││LOGO││LOGO│
 │ [G Zaloguj]  │          │Współprace  ││ Baza KZ  │   │Nazwa│Nazwa│Nazwa│
 └──────────────┘          │długotermin.││          │   │●●○ ││●   ││●●  │  (kropki = statusy)
                           │ + opis     ││ + opis   │   └────┘└────┘└────┘
                           └────────────┘└──────────┘   Baza jest stale rozszerzana…
```

```
[Karta firmy]                                   [Współpraca długoterminowa]
(logo) NAZWA FIRMY                              (logo) NAZWA FIRMY
Branża · www                                    Opiekun: X · Uczą się: Y, Z
Osoba kontaktowa: …                             [Mediapack i wytyczne ↗]
Tel/Mail: [Pokaż kontakt]  (log + limit)        Wytyczne wizerunkowe: …
[Mediapack, logotypy ↗]                         Historia kontaktu (jak obok)
Historia kontaktu
 ▸ JWK26 · mar 2026 · ● Udana współpraca
 ▾ DA26 · paź 2026 · ● Brak odpowiedzi
     Co ich interesuje / Rodzaj / Wartość / Świadczenia
     Kontakt użyty [Pokaż] / Wątpliwości / Informacja po współpracy
[Edytuj] [+ Dodaj kontakt]   ← tylko edytor/admin
```

- **Start**: dwa kafelki z krótkimi opisami (jak na szkicu).
- **Baza kontaktów**: siatka kafelków (logo, nazwa, kolorowe kropki ostatnich statusów); wyszukiwarka filtruje po nazwie, branży i akronimie projektu; stopka „Baza jest stale rozszerzana. Nie widzisz jakiegoś kontaktu? Napisz na …” (mail z `_Ustawienia`).
- **Współprace długoterminowe**: kafelki z logo, opiekunem i uczącymi się; po kliknięciu karta firmy w wariancie długoterminowym.
- **Formularze** (edytor/admin): firma, kontakt (firma/projekt z list), projekt.
- **Ustawienia użytkownika**: włącz/wyłącz powiadomienia; instrukcja instalacji PWA (osobno iOS).

## 7. Bezpieczeństwo i ochrona danych

- **Logowanie**: Google OAuth (Auth.js); serwer odrzuca każdy mail spoza `@samorzad.ue.wroc.pl` (nie tylko parametr `hd`). Brak sesji = brak dostępu do czegokolwiek poza ekranem logowania.
- **Role** z zakładki `Dostęp`, sprawdzane po stronie serwera przy każdym zapisie.
- **Arkusz** udostępniony tylko kontu serwisowemu i Komisji; nigdy publicznie. Klucze tylko w zmiennych środowiskowych Vercela.
- **Dane wrażliwe** (mail, telefon, inne kontakty, kontakt użyty) **nie są wysyłane** do przeglądarki w widokach listy ani na karcie firmy domyślnie. Przycisk „Pokaż kontakt” → osobne żądanie do serwera → wpis w `_Dziennik` → **dzienny limit** odsłonięć na osobę (domyślnie 20, w `_Ustawienia`; edytorzy/admin bez limitu, ale logowani).
- **Brak eksportu**, brak widoku „lista wszystkich kontaktów”; dane przychodzą tylko dla jednej firmy naraz. Lista firm zawiera wyłącznie dane niewrażliwe.
- **Znak wodny**: półprzezroczysty, powtarzany na całym ekranie: imię, mail oglądającego i data — każdy zrzut wskazuje autora.
- **Utrudnienia drobne**: wyłączone zaznaczanie/kopiowanie tekstu na polach wrażliwych, `noindex`, brak cache przeglądarki dla odpowiedzi z danymi wrażliwymi. Komunikat w stopce, że dostęp jest logowany.

## 8. Wydajność i świeżość danych

- Serwer czyta całe zakładki `Firmy`/`Projekty`/`Kontakty` jednym wywołaniem `batchGet` i trzyma je w cache serwerowym z czasem życia ~60 s (zmiany ręczne widoczne po ≤1 min).
- Zapis z aplikacji natychmiast unieważnia cache.
- Zapis: przed aktualizacją wiersza serwer odnajduje go po ID (nie po numerze wiersza, bo ręczne sortowanie przesuwa wiersze); dodawanie przez `append`.
- Logo z Dysku podawane przez serwer (proxy z kontem serwisowym, z cache) — folder z logo nie musi być publiczny.

## 9. Powiadomienia push

- Web Push (VAPID), service worker PWA. Subskrypcje w `_Push`.
- Ogólny moduł `notify(odbiorcy, rodzaj, treść)`, żeby kolejne rodzaje dopisywać jedną linijką.
- v1: rodzaj `nowy_partner` — wysyłany, gdy edytor doda firmę **z aplikacji**; domyślnie wyłączony, każdy włącza sam w ustawieniach.
- Wygasłe subskrypcje (410) są usuwane z `_Push`.

## 10. Wdrożenie i konfiguracja

- Repozytorium `ssuew-it/baza-kz` na GitHubie; projekt `baza-kz` w istniejącym zespole Vercel **SSUEW IT** (`ssuew-it`, plan Hobby — tak jak pozostałe projekty Samorządu: samorzad-uew, ssuew-analytics, adapciak…). Wdrożenie wzorowane na tych projektach.
- **Właściciel zasobów Google: instytucjonalne konto w domenie `samorzad.ue.wroc.pl`** (to, na którym leżą inne projekty). Na jego Dysku: arkusz Baza KZ i folder z logotypami — oba udostępnione kontu serwisowemu (arkusz: edytor, logotypy: czytelnik). Mediapacki to linki do folderów, gdziekolwiek leżą.
- Projekt Google Cloud zakładany z tego konta w organizacji domeny: ekran zgody OAuth typu **Internal** (tylko domena), klient OAuth, konto serwisowe z dostępem do Sheets API (i Drive API do proxy logo). Klucze/klienta zakłada użytkownik (ma uprawnienia); wykonawca daje instrukcję krok po kroku.
- Skrypt `setup` (uruchamiany jako konto serwisowe) wypełnia strukturą pusty arkusz utworzony przez konto instytucjonalne i udostępniony kontu serwisowemu — tworzy strukturę z p. 5 (Tabele, listy, formatowanie warunkowe statusów, widoki filtrów, ukryte zakładki, zakładka Instrukcja) — powtarzalnie, bez klikania.
- Zmienne środowiskowe: ID arkusza, dane konta serwisowego, klient OAuth, sekret Auth.js, klucze VAPID, dozwolona domena.

## 11. Decyzje pozostawione wykonawcy

- Konkretne biblioteki UI i stylistyka (spójna, czytelna, mobile-first; kolory statusów jak wyżej).
- Dokładny mechanizm cache (Next.js data cache / `use cache` z tagami).
- Format ID, szczegóły formularzy i walidacji.
- Wygląd znaku wodnego (byle czytelny i nie przeszkadzający w czytaniu).

## 12. Ustalenia po przeglądzie wykonawcy

**Odpowiedziane już przez stan projektu**
- **Migracja danych: brak.** Arkusz-wzór Zuzi („Baza poprojektowa”, zakładki DA26/JWK26/TWE26) zawiera tylko nagłówki — nowy arkusz startuje pusty, projekty DA26/JWK26/TWE26 zostaną wpisane do `Projekty` przez skrypt `setup`. Testy na danych przykładowych z seeda.

**Decyzje projektanta (do sprawdzenia przy czytaniu)**
- **Dziennik** zapisuje tylko odsłonięcia danych wrażliwych i zapisy z aplikacji — nie każde otwarcie karty (limity zapisu Sheets, rozrost logu). „Kto co oglądał” w celach oznacza: kto odsłonił które dane kontaktowe.
- **Ochrona zakładek w arkuszu**: `Firmy`, `Projekty`, `Kontakty` edytowalne dla Komisji; `Dostęp`, `_Dziennik`, `_Push`, `_Ustawienia` chronione (edycja tylko admin + konto serwisowe), żeby nikt nie nadał sobie roli ani nie wyczyścił dziennika.
- **Usuwanie**: w aplikacji brak twardego usuwania. Firmy i projekty mają kolumnę `Zarchiwizowana` (checkbox) — edytor może archiwizować, zarchiwizowane znikają z widoków, dane zostają. Twarde usuwanie tylko ręcznie w arkuszu.
- **Admin vs edytor w aplikacji**: v1 bez ekranów do zarządzania `Dostęp`/`_Ustawienia` — admin robi to w arkuszu. W aplikacji admin widzi dodatkowo ostrzeżenia o spójności danych.
- **Widoki filtrów**: przy dodaniu projektu z aplikacji serwer tworzy też widok filtra „tylko <AKRONIM>” w `Kontakty`.
