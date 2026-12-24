import { Sheet } from "lucide-react";

/**
 * Shown over a skeleton only when loading takes a noticeable moment (CSS delays, so it works before hydration):
 * data travelling from the Google sheet to the app, with a second line if the sheet is slow.
 */
export function SheetLoader() {
  return (
    <>
      <span className="sr-only" role="status">
        Wczytuję dane z arkusza Google
      </span>
      <div className="sheet-loader glass" aria-hidden="true">
        <div className="sheet-loader-track">
          <span className="sheet-loader-end sheet-loader-sheet">
            <Sheet />
          </span>
          <span className="sheet-loader-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="sheet-loader-end sheet-loader-app">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/baza-kz-white.svg" alt="" />
          </span>
        </div>
        <span className="sheet-loader-text">Wczytuję dane z arkusza Google</span>
        <span className="sheet-loader-slow">Arkusz odpowiada wolniej niż zwykle, jeszcze chwila</span>
      </div>
    </>
  );
}
