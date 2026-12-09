import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FormConfirm from "../components/FormConfirm.jsx";
import FormEmbed from "../components/FormEmbed.jsx";
import { getConfirmAction, getKeepAction } from "../lib/action-links.js";
import { getConfirmationContent } from "../lib/confirmation-content.js";
import { getLastChanceContent } from "../lib/last-chance-content.js";
import { fillForReader, formatMergeValue } from "../lib/merge-tags.js";
import { isDefaultSignupText, localizeSignupError, readerCopy } from "../lib/reader-copy.js";
import { getReaderLanguage, pluralRu } from "../lib/reader-language.js";
import { renderEmail } from "../lib/render-email.js";
import { toSignupFormSettings } from "../lib/signup-form.js";
import { renderDonePage } from "../lib/signup-form-page.js";
import { prefillWelcome } from "../lib/welcome-content.js";

// A newsletter's language switches the words MailCheap writes for its readers to Russian; without one they stay English.

const UNSUBSCRIBE_URL = "https://mailcheap.test/unsubscribe?token=abc";
const ISSUE = { format: "rich", html: "<p>Hello</p>", subject: "Issue", unsubscribeUrl: UNSUBSCRIBE_URL };

test("a Russian newsletter's issue carries the approved footer, in the email and its plain text", () => {
	const { html, text } = renderEmail({ ...ISSUE, newsletter: { name: "Field notes", language: "ru" } });
	assert.match(html, /<html[^>]*lang="ru"/);
	assert.ok(html.includes("Вы получаете это письмо, потому что подписаны на «Field notes»."));
	assert.ok(html.includes(`href="${UNSUBSCRIBE_URL}"`));
	assert.match(html, />\s*Отписаться\s*</);
	assert.ok(text.includes("Вы получаете это письмо, потому что подписаны на «Field notes»."));
	assert.ok(text.includes(`Отписаться: ${UNSUBSCRIBE_URL}`));
	assert.doesNotMatch(html + text, /You're receiving|Unsubscribe/);
});

test("the Russian footer escapes the newsletter's name and has a wording for a newsletter with none", () => {
	const named = renderEmail({ ...ISSUE, newsletter: { name: "<b>A&B</b>", language: "ru" } });
	assert.ok(named.html.includes("«&lt;b&gt;A&amp;B&lt;/b&gt;»"));
	assert.ok(!named.html.includes("<b>A&B</b>"));

	const unnamed = renderEmail({ ...ISSUE, newsletter: { name: "  ", language: "ru" } });
	assert.ok(unnamed.html.includes("Вы получаете это письмо, потому что подписаны на эту рассылку."));
	assert.ok(unnamed.text.includes("Вы получаете это письмо, потому что подписаны на эту рассылку."));
});

test("a newsletter with no language, or English, sends the footer it always has", () => {
	const missing = renderEmail({ ...ISSUE, newsletter: { name: "Field notes" } });
	const english = renderEmail({ ...ISSUE, newsletter: { name: "Field notes", language: "en" } });
	assert.deepEqual(english, missing);
	assert.match(missing.html, /<html[^>]*lang="en"/);
	assert.match(missing.text, /Unsubscribe/);
	assert.doesNotMatch(missing.html, /[А-Яа-я]/);
	assert.equal(getReaderLanguage({ language: "fr" }), "en", "anything unknown is English");
});

test("the built-in confirmation, last-chance and welcome emails are written in Russian for a Russian newsletter", () => {
	const newsletter = { name: "Field notes", description: "One idea a week.", language: "ru" };
	const confirmation = getConfirmationContent(newsletter);
	assert.equal(confirmation.subject, "Подтвердите подписку на рассылку «Field notes»");
	assert.match(confirmation.html, /Вы запросили подписку на рассылку «Field notes»\./);

	const lastChance = getLastChanceContent(newsletter);
	assert.equal(lastChance.subject.includes("Field notes"), true);
	assert.match(lastChance.html, /Вы ещё хотите получать рассылку «Field notes»\?/);
	assert.match(lastChance.html, /последнее письмо рассылки «Field notes»/);

	const welcome = prefillWelcome({ subject: "", previewText: "", format: "rich", content: "" }, newsletter);
	assert.equal(welcome.subject, "Добро пожаловать в рассылку «Field notes»");
	assert.match(welcome.content, /Спасибо, что подписались на рассылку «Field notes»\./);
	assert.doesNotMatch(welcome.subject + welcome.content.replace("One idea a week.", ""), /Thanks|Welcome/);
});

test("an issue written as HTML and sent through the API gets the Russian footer too", () => {
	const html = "<!doctype html><html><body><p>Hello</p></body></html>";
	const { html: out, text } = renderEmail({ format: "html", html, subject: "Issue", newsletter: { name: "Field notes", language: "ru" }, unsubscribeUrl: UNSUBSCRIBE_URL });
	assert.ok(out.includes("Вы получаете это письмо, потому что подписаны на «Field notes»."));
	assert.ok(out.includes(`href="${UNSUBSCRIBE_URL}"`));
	assert.ok(text.includes("Отписаться"));
	assert.doesNotMatch(out + text, /You're receiving|Unsubscribe/);
	const english = renderEmail({ format: "html", html, subject: "Issue", newsletter: { name: "Field notes" }, unsubscribeUrl: UNSUBSCRIBE_URL });
	assert.match(english.text, /Unsubscribe/);
});

test("a newsletter's own confirmation email is never rewritten by the language", () => {
	const own = { subject: "Confirm please", format: "rich", html: '<p>Hi</p><div data-button=""><a href="{{confirm_url}}">Yes</a></div>' };
	const content = getConfirmationContent({ name: "Field notes", language: "ru", confirmation: own });
	assert.equal(content.subject, "Confirm please");
	assert.doesNotMatch(content.html, /[А-Яа-я]/);
});

test("the signup form's default button and placeholder follow the language; the owner's own text stays", () => {
	const russian = toSignupFormSettings({}, { language: "ru" });
	assert.equal(russian.buttonText, "Подписаться");
	assert.equal(russian.placeholder, "name@example.com");

	const saved = toSignupFormSettings({ buttonText: "Subscribe", placeholder: "you@example.com" }, { language: "ru" });
	assert.equal(saved.buttonText, "Подписаться", "a default saved in English still follows");
	assert.equal(toSignupFormSettings({ buttonText: "Join us" }, { language: "ru" }).buttonText, "Join us");
	assert.equal(toSignupFormSettings({}, {}).buttonText, "Subscribe");
	assert.ok(isDefaultSignupText(russian.buttonText, "button"));
});

test("signup errors show in Russian for a Russian newsletter and are left alone otherwise", () => {
	const english = "Enter a valid email";
	assert.equal(localizeSignupError(english, "ru"), "Введите корректный адрес");
	assert.equal(localizeSignupError(english, "en"), english);
	assert.equal(localizeSignupError("Something nobody translated", "ru"), "Something nobody translated");
	assert.match(localizeSignupError("Did you mean jane@gmail.com?", "ru"), /jane@gmail\.com/);
	assert.doesNotMatch(localizeSignupError("Did you mean jane@gmail.com?", "ru"), /Did you mean/);

	const page = renderDonePage({
		newsletter: { name: "Field notes", language: "ru" },
		done: { result: "failed", message: english },
	});
	assert.match(page, /lang="ru"/);
	assert.ok(page.includes("Введите корректный адрес"));
});

test("Russian counts take the form people say: 1, 2, 5, 11, 21", () => {
	const form = (n) => pluralRu(n, "one", "few", "many");
	assert.deepEqual([1, 2, 4, 5, 11, 12, 21, 22, 25, 101, 111].map(form), ["one", "few", "few", "many", "many", "many", "one", "few", "many", "one", "many"]);
});

test("a Russian newsletter's merge fields print dates and numbers the Russian way", () => {
	assert.equal(formatMergeValue("date", "1991-04-12", "ru"), "12 апреля 1991 г.");
	assert.equal(formatMergeValue("date", "1991-04-12"), "April 12, 1991");
	assert.match(formatMergeValue("number", 1250, "ru"), /^1\s250$/);
	assert.equal(formatMergeValue("number", 1250), "1,250");

	const filled = fillForReader({ subject: "S", html: "<p>{{dob}}</p>", text: "{{dob}}" }, { fields: { dob: "1991-04-12" } }, [{ key: "dob", label: "dob", type: "date" }], "ru");
	assert.ok(filled.html.includes("12 апреля 1991"));
});

test("the confirm page's button reads in Russian for a Russian newsletter", () => {
	const html = renderToStaticMarkup(createElement(FormConfirm, { token: "abc", newsletterName: "Field notes", fromEmail: "hi@example.com", language: "ru" }));
	assert.match(html, /<button[^>]*>Подтвердить подписку<\/button>/);
});

test("the embed form's field hints are in the newsletter's language", () => {
	const hints = (language) =>
		renderToStaticMarkup(createElement(FormEmbed, { newsletter: { _id: "64f1a2b3c4d5e6f7a8b9c0b1", name: "Field notes", language, signupForm: {} }, appUrl: "https://mailcheap.test" }));
	assert.match(hints("ru"), /placeholder="Подписаться"[^>]*>/);
	assert.match(hints("ru"), /placeholder="name@example.com"/);
	assert.match(hints("en"), /placeholder="Subscribe"/);
	assert.match(hints("en"), /placeholder="you@example.com"/);
});

test("the editors' Add button inserts the confirmation and keep buttons in the newsletter's language", () => {
	assert.equal(getConfirmAction("ru").buttonText, "Подтвердить подписку");
	assert.equal(getKeepAction("ru").buttonText, "Да, присылайте дальше");
	assert.equal(getConfirmAction().buttonText, "Confirm my subscription");
	assert.equal(getKeepAction("en").href, "{{keep_url}}");
});
