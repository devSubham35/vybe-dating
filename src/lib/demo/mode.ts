export const demoViewer = {
  id: "00000000-0000-4000-8000-000000000000",
  email: "alex@example.com",
  emailVerified: true,
  admin: true,
  banned: false,
};

export const demoCookie = "vybe-demo";
export const storageKey = "vybe-demo-v1";
export const inDemo =
  process.env.NODE_ENV === "development" &&
  typeof document !== "undefined" &&
  document.cookie.split("; ").includes(demoCookie + "=1");
