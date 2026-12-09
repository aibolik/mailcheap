import { cache } from "react";
import { Link2Off } from "lucide-react";
import CardNotice from "@/components/CardNotice";
import FormKeep from "@/components/FormKeep";
import ScriptDocumentLang from "@/components/ScriptDocumentLang";
import StyleTheme from "@/components/StyleTheme";
import { getArchiveUrls } from "@/lib/archive-hosts";
import { connectDb } from "@/lib/db";
import { verifyKeepToken } from "@/lib/last-chance";
import { findNewsletterAnywhere } from "@/lib/public-newsletters";
import { readerCopy } from "@/lib/reader-copy";
import { getReaderLanguage } from "@/lib/reader-language";

// The URL carries the keep token: keep it out of search results and referrer headers.
const PRIVATE = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export async function generateMetadata({ searchParams }) {
	const { token } = await searchParams;
	const reference = verifyKeepToken(typeof token === "string" ? token : null);
	const newsletter = reference ? await getNewsletter(reference.newsletterId) : null;
	return { ...PRIVATE, title: readerCopy(newsletter?.language).keep.metaTitle };
}

export default async function KeepPage({ searchParams }) {
	const { token } = await searchParams;
	const validToken = typeof token === "string" ? token : null;
	const reference = verifyKeepToken(validToken);
	const newsletter = reference ? await getNewsletter(reference.newsletterId) : null;

	const copy = readerCopy(newsletter?.language).keep;
	const lang = getReaderLanguage(newsletter);

	return (
		<main lang={lang} className="flex min-h-dvh items-center justify-center bg-background px-4 py-16">
			<ScriptDocumentLang language={newsletter?.language} />
			<StyleTheme theme={newsletter?.theme} />
			{newsletter ? (
				<FormKeep
					token={validToken}
					newsletterName={newsletter.name}
					archiveUrl={newsletter.archiveEnabled ? getArchiveUrls(newsletter).siteIndex : null}
					language={newsletter.language}
				/>
			) : (
				<CardNotice icon={Link2Off} title={copy.invalidTitle}>
					{copy.invalidBody}
				</CardNotice>
			)}
		</main>
	);
}

// Once a request, for the title and the page.
const getNewsletter = cache(async (newsletterId) => {
	try {
		await connectDb();
		return await findNewsletterAnywhere({ _id: newsletterId });
	} catch (error) {
		console.error("[keep] Could not load the newsletter:", error.message);
		return null;
	}
});
