import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { activate, anonymous, as, callApi, catchRedirect, form, signIn, startTestApp } from "./helpers/app.mjs";
import { runWithRequest } from "./stubs/next-headers.mjs";
import { flushAfter } from "./stubs/next-server.mjs";
import { sent as sesEmails } from "./stubs/ses.mjs";

// The language is a newsletter setting that the dashboard, REST and MCP share, and the emails a signup sends follow it.
let app;
let m;
let nextId = 0;
let nextIp = 0;

before(async () => {
	app = await startTestApp();
	m = {
		apiKeys: await import("../app/(app)/api-keys/actions.js"),
		newsletters: await import("../app/(app)/newsletters/actions.js"),
		archive: await import("../app/archive/actions.js"),
		mcpRoute: await import("../app/mcp/route.js"),
	};
});

after(() => app?.stop());

async function customer(email, fields = {}) {
	const user = await signIn(email);
	await activate(user);
	const slug = email.split("@")[0];
	const url = await as(user, () =>
		catchRedirect(m.newsletters.saveNewsletter(null, form({ name: "Field notes", slug, fromEmail: `hello@${slug}.mailcheapmail.com`, postalAddress: "1 Main St, Paris", archiveEnabled: "on", ...fields })))
	);
	user.slug = slug;
	user.newsletterId = url.split("/").at(-1);
	user.key = (await as(user, () => m.apiKeys.createApiKey(null, form({ name: "Agent", level: "full" })))).key;
	return user;
}

async function callTool(key, name, args = {}) {
	const request = new Request("http://localhost:3000/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2025-06-18",
			authorization: `Bearer ${key}`,
		},
		body: JSON.stringify({ jsonrpc: "2.0", method: "tools/call", params: { name, arguments: args }, id: ++nextId }),
	});
	const text = await (await anonymous(() => m.mcpRoute.POST(request))).text();
	const { result } = JSON.parse(text.split("\n").find((line) => line.startsWith("data: ")).slice(6));
	return result.isError ? JSON.parse(result.content[0].text) : result.structuredContent;
}

test("the API and MCP read and write the newsletter's language; a newsletter without one reads English", async () => {
	const user = await customer("language-api@example.com");
	const path = `/api/v1/newsletters/${user.newsletterId}`;
	assert.equal((await callApi("GET", path, { key: user.key })).body.language, "en");

	const saved = await callApi("PATCH", path, { key: user.key, body: { language: "ru" } });
	assert.equal(saved.status, 200);
	assert.equal(saved.body.language, "ru");
	assert.equal((await callTool(user.key, "get_newsletter", { id: user.newsletterId })).language, "ru", "MCP reads what REST wrote");

	assert.equal((await callTool(user.key, "update_newsletter", { id: user.newsletterId, language: "en" })).language, "en");

	const refused = await callApi("PATCH", path, { key: user.key, body: { language: "fr" } });
	assert.equal(refused.status, 400);
	assert.equal(refused.body.error.code, "validation_failed");
});

test("saving the General page with a language keeps it, and saving another section leaves it as it was", async () => {
	const user = await customer("language-general@example.com");
	const general = { id: user.newsletterId, section: "general", name: "Field notes", slug: user.slug, language: "ru" };
	assert.equal((await as(user, () => m.newsletters.saveNewsletter(null, form(general)))).ok, true);
	const path = `/api/v1/newsletters/${user.newsletterId}`;
	assert.equal((await callApi("GET", path, { key: user.key })).body.language, "ru");

	const sender = { id: user.newsletterId, section: "sender", fromName: "Jane", fromEmail: `hello@${user.slug}.mailcheapmail.com`, postalAddress: "1 Main St, Paris" };
	assert.equal((await as(user, () => m.newsletters.saveNewsletter(null, form(sender)))).ok, true);
	assert.equal((await callApi("GET", path, { key: user.key })).body.language, "ru");
});

test("the signup form's code from the API is in Russian for a Russian newsletter", async () => {
	const user = await customer("language-embed@example.com");
	await callApi("PATCH", `/api/v1/newsletters/${user.newsletterId}`, { key: user.key, body: { language: "ru", signupForm: { enabled: true } } });
	const { body } = await callApi("GET", `/api/v1/newsletters/${user.newsletterId}/signup-form`, { key: user.key });
	assert.equal(body.buttonText, "Подписаться");
	assert.ok(body.html.includes("Подписаться</button>"));
});

// What the signup's own work sends, after the response.
async function signUp(user, email) {
	const before = sesEmails.length;
	const result = await runWithRequest({ headers: { "x-forwarded-for": `192.0.2.${++nextIp}` } }, () => m.archive.subscribe(null, form({ newsletter: user.slug, email })));
	assert.equal(result.ok, true);
	await flushAfter();
	return sesEmails.slice(before).find((message) => message.to === email);
}

test("a Russian newsletter's welcome email, sent when someone signs up, carries the Russian footer", async () => {
	const user = await customer("language-welcome@example.com", { welcomeEnabled: "on", welcomeSubject: "Hi", welcomeContent: "Thanks." });
	await callApi("PATCH", `/api/v1/newsletters/${user.newsletterId}`, { key: user.key, body: { language: "ru" } });
	const email = await signUp(user, "reader-ru@example.org");
	assert.ok(email, "the welcome email went out");
	assert.ok(email.html.includes("Вы получаете это письмо, потому что подписаны на «Field notes»."));
	assert.ok(email.text.includes("Отписаться: "));
});

test("a Russian newsletter's confirmation email is built-in Russian, and an English one still reads English", async () => {
	const russian = await customer("language-confirm-ru@example.com", { requireConfirmation: "on" });
	await callApi("PATCH", `/api/v1/newsletters/${russian.newsletterId}`, { key: russian.key, body: { language: "ru" } });
	const ru = await signUp(russian, "confirm-ru@example.org");
	assert.equal(ru.subject, "Подтвердите подписку на рассылку «Field notes»");
	assert.ok(ru.html.includes("Вы получаете это письмо, потому что подписаны на «Field notes»."));

	const english = await customer("language-confirm-en@example.com", { requireConfirmation: "on" });
	const en = await signUp(english, "confirm-en@example.org");
	assert.equal(en.subject, "Confirm your subscription to Field notes");
	assert.doesNotMatch(en.html, /[А-Яа-я]/);
});
