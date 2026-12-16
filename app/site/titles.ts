import type { Language } from "./languages";

export const SITE_NAME = "Clavix Docs";

/** Nav and page titles, one record per language: a missing one fails `bun check`. */
export const TITLES: Record<Language, Record<string, string>> = {
  en: {
    overview: "Overview",
    quickstart: "Quickstart",
    concepts: "Concepts",
    "server-sign-in": "Sign in from your server",
    "sign-in-methods": "Sign-in methods",
    password: "Password sign-in",
    "magic-link": "Magic-link sign-in",
    "protect-api": "Protect your API",
    machine: "Machine-to-machine",
    devices: "Devices without a browser",
    exchange: "Token exchange",
    mcp: "MCP servers",
    "sign-out": "Sign out",
    "migrate-from-janus": "Migrate from janus",
    discovery: "Discovery",
    par: "PAR",
    authorize: "Authorize",
    token: "Token",
    userinfo: "UserInfo",
    jwks: "JWKS",
    revoke: "Revoke",
    "end-session": "End session",
    "device-authorization": "Device authorization",
    "protected-resource": "Protected resource metadata",
    troubleshooting: "Troubleshooting",
    changelog: "Changelog",
  },
  fr: {
    overview: "Aperçu",
    quickstart: "Démarrage rapide",
    concepts: "Concepts",
    "server-sign-in": "Connecter depuis votre serveur",
    "sign-in-methods": "Méthodes de connexion",
    password: "Connexion par mot de passe",
    "magic-link": "Connexion par lien magique",
    "protect-api": "Protéger votre API",
    machine: "Machine à machine",
    devices: "Appareils sans navigateur",
    exchange: "Échange de jetons",
    mcp: "Serveurs MCP",
    "sign-out": "Déconnexion",
    "migrate-from-janus": "Migrer depuis janus",
    discovery: "Découverte",
    par: "PAR",
    authorize: "Autorisation",
    token: "Jeton",
    userinfo: "UserInfo",
    jwks: "JWKS",
    revoke: "Révocation",
    "end-session": "Fin de session",
    "device-authorization": "Autorisation d'appareil",
    "protected-resource": "Métadonnées de la ressource protégée",
    troubleshooting: "Dépannage",
    changelog: "Journal des versions",
  },
};

export const GROUP_TITLES: Record<Language, Record<string, string>> = {
  en: {
    start: "Get started",
    guides: "Guides",
    reference: "Reference",
    more: "More",
  },
  fr: {
    start: "Pour commencer",
    guides: "Guides",
    reference: "Référence",
    more: "Plus",
  },
};

export const UI: Record<
  Language,
  {
    readonly soon: string;
    readonly docs: string;
    readonly languageMenu: string;
    readonly notFound: string;
    readonly notFoundText: string;
    readonly credits: string;
    readonly home: string;
    readonly error: string;
    readonly homeLabel: string;
  }
> = {
  en: {
    soon: "Soon",
    docs: "Docs",
    languageMenu: "Language",
    notFound: "Page not found",
    notFoundText: "This page does not exist, or is not written yet.",
    credits: "Icons: Font Awesome Free, licensed CC BY 4.0.",
    home: "Back to the docs",
    error: "Something went wrong",
    homeLabel: "Clavix Docs, home",
  },
  fr: {
    soon: "Bientôt",
    docs: "Docs",
    languageMenu: "Langue",
    notFound: "Page introuvable",
    notFoundText: "Cette page n'existe pas, ou n'est pas encore écrite.",
    credits: "Icônes : Font Awesome Free, sous licence CC BY 4.0.",
    home: "Retour à la documentation",
    error: "Une erreur est survenue",
    homeLabel: "Clavix Docs, accueil",
  },
};

export const LANGUAGE_LABEL: Record<Language, string> = {
  en: "English",
  fr: "Français",
};

export function pageTitle(id: string, language: Language): string {
  return TITLES[language][id] ?? id;
}

export function documentTitle(id: string, language: Language): string {
  return id === "overview"
    ? SITE_NAME
    : `${pageTitle(id, language)} | ${SITE_NAME}`;
}
