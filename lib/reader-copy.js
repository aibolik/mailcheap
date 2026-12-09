import en from "./locales/en.js";
import ru from "./locales/ru.js";
import { READER_LANGUAGES, getReaderLanguage } from "./reader-language.js";

const LOCALES = { en, ru };

// The words MailCheap writes for readers. language: "en", "ru", or a newsletter's language field, set or not.
export function readerCopy(language) {
	return LOCALES[getReaderLanguage({ language })];
}

// The signup form saves its button and placeholder with the rest of its settings, defaults included, so a default in
// either language is still a default. key: "button" or "placeholder".
export function isDefaultSignupText(value, key) {
	return READER_LANGUAGES.some((language) => LOCALES[language].signup[key] === value);
}

// Signup checks answer in English, for scripts and the API alike. Forms translate what they show their reader; a
// message without a translation shows as it is.
export function localizeSignupError(message, language) {
	const errors = readerCopy(language).signupErrors;
	if (!errors || !message) return message;
	if (Object.hasOwn(errors.messages, message)) return errors.messages[message];
	return message.replace(errors.suggestion.pattern, errors.suggestion.replacement);
}
