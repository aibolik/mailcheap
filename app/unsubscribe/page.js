import { cache } from "react";
import { CircleAlert, Link2Off, MailCheck, MailX } from "lucide-react";
import ScriptDocumentLang from "@/components/ScriptDocumentLang";
import StyleTheme from "@/components/StyleTheme";
import { Button } from "@/components/ui/button";
import { connectDb } from "@/lib/db";
import { findNewsletterAnywhere } from "@/lib/public-newsletters";
import { readerCopy } from "@/lib/reader-copy";
import { getReaderLanguage } from "@/lib/reader-language";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe";
import Contact from "@/models/Contact";

// The URL carries the unsubscribe token: keep it out of search results and referrer headers.
export async function generateMetadata({ searchParams }) {
	const { token } = await searchParams;
	const reference = verifyUnsubscribeToken(typeof token === "string" ? token : null);
	const subscription = reference ? await getSubscription(reference.contactId, reference.newsletterId) : null;
	return {
		title: readerCopy(subscription?.language).unsubscribe.metaTitle,
		robots: { index: false, follow: false },
		referrer: "no-referrer",
	};
}

const SUBSCRIBED_STATUSES = ["active", "dormant"];

export default async function UnsubscribePage({ searchParams }) {
	const { token, status } = await searchParams;
	const validToken = typeof token === "string" ? token : null;
	const reference = verifyUnsubscribeToken(validToken);
	const subscription = reference ? await getSubscription(reference.contactId, reference.newsletterId) : null;
	const view = getView({ reference, status, subscription });
	const copy = readerCopy(subscription?.language).unsubscribe;
	const { icon: Icon, title, description } = getContent(view, subscription?.newsletterName, copy);
	const hasForm = view === "confirm" || view === "error";

	return (
		<main lang={getReaderLanguage(subscription)} className="flex min-h-dvh items-center justify-center bg-background px-4 py-16">
			<ScriptDocumentLang language={subscription?.language} />
			<StyleTheme theme={subscription?.theme} />
			<div className="w-full max-w-sm rounded-xl bg-card p-6 text-center shadow-border sm:p-8">
				<div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
					<Icon className="size-5" aria-hidden="true" />
				</div>
				<h1 className="mt-4 text-lg font-theme-heading text-balance">{title}</h1>
				<p className="mt-1.5 text-sm leading-relaxed text-pretty text-muted-foreground">
					{description}
				</p>

				{hasForm && (
					<form method="post" action={`/api/unsubscribe?token=${validToken}`} className="mt-6">
						<input type="hidden" name="source" value="page" />
						<Button type="submit" size="lg" className="w-full">
							{copy.button}
						</Button>
					</form>
				)}
			</div>
		</main>
	);
}

// Once a request, for the title and the page.
const getSubscription = cache(async (contactId, newsletterId) => {
	try {
		await connectDb();
		const newsletter = await findNewsletterAnywhere({ _id: newsletterId });
		const contact =
			newsletter &&
			(await Contact.findOne({ accountId: newsletter.accountId, _id: contactId, newsletterId })
				.select({ status: 1 })
				.lean());
		return {
			newsletterName: newsletter?.name,
			theme: newsletter?.theme,
			language: newsletter?.language,
			isSubscribed: !contact || SUBSCRIBED_STATUSES.includes(contact.status),
		};
	} catch (error) {
		console.error("[unsubscribe] Could not load the subscription:", error.message);
		return { isSubscribed: true };
	}
});

function getView({ reference, status, subscription }) {
	if (!reference) return "invalid";
	if (status === "done" || status === "error") return status;
	return subscription?.isSubscribed === false ? "done" : "confirm";
}

function getContent(view, name, copy) {
	return {
		invalid: { icon: Link2Off, title: copy.invalidTitle, description: copy.invalidBody },
		confirm: { icon: MailX, title: copy.confirmTitle(name), description: copy.confirmBody },
		error: { icon: CircleAlert, title: copy.errorTitle, description: copy.errorBody(name) },
		done: { icon: MailCheck, title: copy.doneTitle, description: copy.doneBody(name) },
	}[view];
}
