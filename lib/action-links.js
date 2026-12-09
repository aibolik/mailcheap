import { readerCopy } from "./reader-copy.js";

// The links MailCheap fills in for each reader as its own emails go out (lib/sending-rules.js): the confirmation email's
// button and the last-chance email's. A newsletter's own version of either keeps its link, so the cleaners and the
// editor's buttons take them as links (lib/clean-html.js, lib/buttons.js).
export const CONFIRM_URL_PLACEHOLDER = "{{confirm_url}}";
export const KEEP_URL_PLACEHOLDER = "{{keep_url}}";

export function isActionLink(href) {
	const value = String(href ?? "").trim();
	return value === CONFIRM_URL_PLACEHOLDER || value === KEEP_URL_PLACEHOLDER;
}

// What each editor's Add button inserts for the link a reader gets their own of: its label, and the button's text in the
// newsletter's language, like the built-in email it starts from. missing: shown when the email has lost its button.
export function getConfirmAction(language) {
	return {
		href: CONFIRM_URL_PLACEHOLDER,
		label: "Confirms their subscription",
		buttonText: readerCopy(language).confirmation.button,
		missing: "This email needs its button: new subscribers click it to confirm.",
	};
}

export function getKeepAction(language) {
	return {
		href: KEEP_URL_PLACEHOLDER,
		label: "Keeps them on your list",
		buttonText: readerCopy(language).lastChance.button,
		missing: "This email needs its button: a click on it keeps them on your list.",
	};
}
