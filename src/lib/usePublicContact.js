import { useEffect, useState } from "react";
import { getContactSettings, getVisibleContact } from "./contactService";
const empty = { email: "", phone: "", whatsapp: "", location: "", social: {}, cvUrl: "", cvFileName: "cv.pdf" };
let pending;
function load() {
  if (!pending) pending = getContactSettings().then(getVisibleContact).finally(() => { pending = undefined; });
  return pending;
}
export function usePublicContact() {
  const [contact, setContact] = useState(empty);
  useEffect(() => {
    let active = true;
    load().then(data => { if (active) setContact(data); }).catch(error => console.error("Contact settings:", error));
    return () => { active = false; };
  }, []);
  return contact;
}
export async function downloadPublicCV(contact) {
  if (!contact.cvUrl) return;
  const response = await fetch(contact.cvUrl);
  if (!response.ok) throw new Error("CV download failed");
  const blob = await response.blob();
  if (await blob.slice(0, 5).text() !== "%PDF-") throw new Error("Invalid PDF");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = contact.cvFileName || "cv.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
