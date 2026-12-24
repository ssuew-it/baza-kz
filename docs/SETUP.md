# Baza KZ — konfiguracja krok po kroku

Wszystko robisz zalogowany na **koncie instytucjonalnym w domenie `samorzad.ue.wroc.pl`** (to, na którym są inne projekty Samorządu).

## 1. Projekt Google Cloud

1. Wejdź na <https://console.cloud.google.com/> → wybór projektu → **Nowy projekt**.
   - Nazwa: `baza-kz`
   - Organizacja: `samorzad.ue.wroc.pl` (ważne — inaczej nie da się wybrać logowania „Internal”).
2. **APIs & Services → Library** → włącz **Google Sheets API** i **Google Drive API**.

## 2. Logowanie przez Google (OAuth)

1. **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding/Audience):
   - Typ użytkowników: **Internal** — tylko konta z domeny mogą się logować.
   - Nazwa aplikacji: `Baza KZ`, mail pomocy: konto instytucjonalne.
   - Zakresy: `openid`, `email`, `profile` (domyślne — nic więcej).
2. **Clients → Create client** → typ **Web application**, nazwa `Baza KZ`.
   - Authorized JavaScript origins: `http://localhost:3000` oraz adres produkcyjny (np. `https://baza-kz.vercel.app`).
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://<adres produkcyjny>/api/auth/callback/google`
3. Skopiuj **Client ID** → `AUTH_GOOGLE_ID`, **Client secret** → `AUTH_GOOGLE_SECRET`.

## 3. Konto serwisowe (dostęp aplikacji do arkusza)

1. **IAM & Admin → Service Accounts → Create service account**, nazwa `baza-kz-app`. Ról projektowych nie nadawaj.
2. Wejdź w konto → **Keys → Add key → Create new key → JSON**. Pobierze się plik — **nie wrzucaj go nigdzie** poza zmienne środowiskowe.
3. Z pliku JSON:
   - `client_email` → `GOOGLE_SA_EMAIL`
   - `private_key` → `GOOGLE_SA_PRIVATE_KEY` (w jednej linii, z `\n` — dokładnie tak, jak jest w pliku).

> Jeśli organizacja blokuje tworzenie kluczy (`iam.disableServiceAccountKeyCreation`), admin Workspace/Cloud musi zrobić wyjątek dla projektu `baza-kz`.

## 4. Arkusz i folder z logotypami

1. Na Dysku konta instytucjonalnego utwórz **pusty** arkusz „Baza KZ”. ID arkusza to część adresu między `/d/` a `/edit` → `GOOGLE_SHEET_ID`.
2. **Udostępnij** arkusz mailowi konta serwisowego (`GOOGLE_SA_EMAIL`) jako **Edytor** (odznacz „Powiadom”).
3. Udostępnij arkusz członkom Komisji KZ jako Edytorów (do pracy ręcznej).
4. Utwórz folder „Baza KZ – logotypy” i udostępnij go kontu serwisowemu jako **Czytelnik**. Logo firmy = link do pliku w tym folderze, wklejony w kolumnę `Logo`.

## 5. Pozostałe sekrety

```bash
npx auth secret                      # → AUTH_SECRET
npx web-push generate-vapid-keys     # → VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
```

`VAPID_SUBJECT` = `mailto:<mail konta instytucjonalnego>`.

## 6. Lokalnie

1. Skopiuj `.env.example` do `.env.local` i uzupełnij wszystkie wartości.
2. Zbuduj strukturę arkusza (tylko raz, na pustym arkuszu):

   ```bash
   npm run setup-sheet -- --admin twoj.mail@samorzad.ue.wroc.pl,zuza.mail@samorzad.ue.wroc.pl
   ```

   Skrypt tworzy zakładki Firmy / Projekty / Kontakty / Dostęp / Instrukcja (+ ukryte techniczne), listy rozwijane, kolory statusów, ochronę zakładek i widoki filtrów. Wpisuje projekty DA26, JWK26, TWE26 i podanych adminów.
3. `npm run dev` → <http://localhost:3000>.

## 7. Vercel

Projekt `baza-kz` w zespole **SSUEW IT**. Zmienne środowiskowe (Production + Preview + Development) — te same co w `.env.local`, plus w Production:

- `AUTH_URL=https://<adres produkcyjny>`

Przez CLI: `vercel env add NAZWA production` dla każdej zmiennej (klucz prywatny wklejaj w całości z `\n`).

## 8. Kopia zapasowa

Kopię arkusza robi 1. i 15. dnia miesiąca skrypt Google Apps Script na koncie właściciela arkusza. Kopie trafiają do folderu „Baza KZ - kopie zapasowe” obok arkusza, więc widzą je osoby z dostępem do folderu nadrzędnego. Starsze niż pół roku trafiają do kosza.

1. Zaloguj się na konto właściciela arkusza i wejdź na <https://script.google.com> → **Nowy projekt**.
2. Usuń przykładowy kod i wklej zawartość pliku [`scripts/kopia-zapasowa.gs`](../scripts/kopia-zapasowa.gs).
3. W pierwszej stałej wklej ID arkusza (część adresu między `/d/` a `/edit`). Zapisz projekt.
4. U góry wybierz funkcję `zainstaluj`, kliknij **Uruchom** i zaakceptuj uprawnienia.
5. Sprawdź, czy obok arkusza pojawił się folder „Baza KZ - kopie zapasowe” z pierwszą kopią. Nie udostępniaj go nikomu więcej.

Jeśli kopia się nie uda, Google wyśle mail na konto właściciela.
