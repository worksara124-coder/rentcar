/** Coordination entre l'intro de l'accueil et le Hero. */
export const INTRO_KEY = "rc-intro-seen";
export const INTRO_DONE_EVENT = "rentcar:intro-done";

/** Vrai si l'écran d'intro est présent et va être joué. */
export const introWillPlay = (): boolean => {
  if (typeof document === "undefined") return false;
  if (document.documentElement.classList.contains("intro-skip")) return false;
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return false;
  } catch {
    return false;
  }
  return Boolean(document.querySelector("[data-intro]"));
};

/** Script exécuté avant l'affichage : évite le flash de l'intro pour les visiteurs qui l'ont déjà vue. */
export const introBootScript = `try{var d=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("era-js");if(sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("intro-skip")}else if(/^\\/(fr|en)?\\/?$/.test(location.pathname)){d.classList.add("intro-logo-pending")}}catch(e){document.documentElement.classList.add("intro-skip")}`;
