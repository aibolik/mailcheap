"use client";

import { Eye } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCompact, formatNumber } from "@/lib/format";
import { readerCopy } from "@/lib/reader-copy";
import { getReaderLanguage } from "@/lib/reader-language";

export default function BadgeViews({ views, isCompact = false, language }) {
	const lang = getReaderLanguage({ language });
	const exact = formatNumber(views, lang);
	const copy = readerCopy(lang).archive;

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<span className="inline-flex items-center gap-1 tabular-nums">
					<Eye aria-hidden="true" className="size-3.5" />
					{isCompact ? formatCompact(views, lang) : exact}
					<span className="sr-only">{copy.viewLabel(views)}</span>
				</span>
			</TooltipTrigger>
			<TooltipContent>{copy.humansRead(exact, views)}</TooltipContent>
		</Tooltip>
	);
}
