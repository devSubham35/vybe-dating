const lastEmail = "verificationEmail";
const key = (address: string) =>
  "verificationResendAt:" + address.toLowerCase();

export function verificationEmail(accountEmail?: string) {
  if (accountEmail) return { address: accountEmail, locked: true };
  try {
    const signup = sessionStorage.getItem("verify");
    return {
      address: signup || sessionStorage.getItem(lastEmail) || "",
      locked: !!signup,
    };
  } catch {
    return { address: "", locked: false };
  }
}

export function verificationDeadline(address: string) {
  try {
    const saved = Number(sessionStorage.getItem(key(address)));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}

export function saveVerification(address: string) {
  const deadline = Date.now() + 120_000;
  try {
    sessionStorage.setItem(lastEmail, address);
    sessionStorage.setItem(key(address), String(deadline));
  } catch {
    // The form still keeps the deadline when storage is unavailable.
  }
  return deadline;
}

export function finishVerification(address: string) {
  try {
    const signup =
      sessionStorage.getItem("verify")?.toLowerCase() === address.toLowerCase();
    if (signup) sessionStorage.removeItem("verify");
    sessionStorage.removeItem(key(address));
    sessionStorage.removeItem(lastEmail);
    return signup;
  } catch {
    return false;
  }
}
