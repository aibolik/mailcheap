// A newsletter's language is the one its readers get MailCheap's own words in. Missing, or anything else, is English, so
// a newsletter saved before the field existed stays as it was. Safe to import from the browser.
export const READER_LANGUAGES = ["en", "ru"];

export function getReaderLanguage(newsletter) {
	return newsletter?.language === "ru" ? "ru" : "en";
}

// A newsletter's name, or a whole sentence for when it has none: one stand-in noun can't fit every Russian case.
export function withNewsletterName(name, withName, withoutName) {
	const trimmed = String(name ?? "").trim();
	return trimmed ? withName(trimmed) : withoutName;
}

// Russian counts: 1, 21 and 101 take one; 2 to 4 and 22 to 24 take few; 0, 5 to 20 and 11 to 14 take many.
export function pluralRu(count, one, few, many) {
	const n = Math.abs(Number(count)) || 0;
	const mod10 = n % 10;
	const mod100 = n % 100;
	if (mod10 === 1 && mod100 !== 11) return one;
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
	return many;
}

// Open Graph's name for a language's locale; English keeps the en_US the pages always said.
export function readerOpenGraphLocale(language) {
	return language === "ru" ? "ru_RU" : "en_US";
}
