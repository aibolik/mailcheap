import { formatNumber } from "../format.js";
import { pluralRu, withNewsletterName } from "../reader-language.js";

// Formal вы. A newsletter's name never changes its form: it sits in «» after a noun that takes the case instead
// («от рассылки «Заметки»»). Names of Gmail's tabs are the ones Gmail shows in Russian.

function counted(count, one, few, many) {
	return `${formatNumber(count, "ru")} ${pluralRu(count, one, few, many)}`;
}

// "рассылка «Name»" in the case the sentence needs, or the whole phrase for a newsletter without a name.
function named(name, noun, withoutName) {
	return withNewsletterName(name, (n) => `${noun} «${n}»`, withoutName);
}

const ru = {
	footer: {
		reason: (name) =>
			withNewsletterName(
				name,
				(n) => `Вы получаете это письмо, потому что подписаны на «${n}».`,
				"Вы получаете это письмо, потому что подписаны на эту рассылку."
			),
		unsubscribe: "Отписаться",
		unsubscribeLine: (url) => `Отписаться: ${url}`,
		readOnline: "Читать в браузере",
		readOnlineLine: (url) => `Читать в браузере: ${url}`,
		by: (name) => `Автор: ${name}`,
	},
	confirmation: {
		subject: (name) => `Подтвердите подписку на ${named(name, "рассылку", "рассылку")}`,
		preview: (name) => `Одно нажатие — и вы подписаны. Без подтверждения ${named(name, "рассылка", "рассылка")} не придёт.`,
		headline: "Одно нажатие — и вы подписаны.",
		intro: (name) => `Вы запросили подписку на ${named(name, "рассылку", "рассылку")}.`,
		nextStep: "Подтвердите адрес, и следующий выпуск придёт вам на почту.",
		button: "Подтвердить подписку",
		ignore: "Не подписывались? Просто не отвечайте на это письмо — больше мы не напишем.",
	},
	lastChance: {
		subject: (name) => `Вы ещё хотите получать ${named(name, "рассылку", "эту рассылку")}?`,
		preview: "Нажмите кнопку — и письма будут приходить дальше.",
		headline: (name) => `Вы ещё хотите получать ${named(name, "рассылку", "эту рассылку")}?`,
		body: "Вы давно не открывали эти письма, поэтому я уточняю, прежде чем перестать их присылать.",
		button: "Да, присылайте дальше",
		goodbye: (name) => `Если вы не ответите, это будет последнее письмо ${named(name, "рассылки", "этой рассылки")}.`,
	},
	welcome: {
		subject: (name) => `Добро пожаловать в ${named(name, "рассылку", "рассылку")}`,
		thanks: (name) => `Спасибо, что подписались на ${named(name, "рассылку", "рассылку")}.`,
		next: "Следующий выпуск придёт вам на почту. Чтобы поздороваться, просто ответьте на это письмо.",
	},
	unsubscribe: {
		metaTitle: "Отписка",
		button: "Отписаться",
		invalidTitle: "Эта ссылка не работает",
		invalidBody: "Откройте ссылку из письма ещё раз или ответьте на письмо и попросите удалить вас из рассылки.",
		confirmTitle: (name) => `Отписаться от ${named(name, "рассылки", "этой рассылки")}?`,
		confirmBody: "Вы больше не будете получать её письма.",
		errorTitle: "Что-то пошло не так",
		errorBody: (name) => `Вы всё ещё подписаны на ${named(name, "рассылку", "эту рассылку")}. Попробуйте ещё раз через минуту.`,
		doneTitle: "Вы отписались",
		doneBody: (name) => `Письма ${named(name, "рассылки", "этой рассылки")} больше не будут приходить.`,
	},
	confirm: {
		metaTitle: "Подтвердите подписку",
		invalidTitle: "Эта ссылка не работает",
		invalidBody: "Возможно, ссылке больше 30 дней. Подпишитесь снова и перейдите по ссылке из последнего письма.",
		successBeforeName: "Следующий выпуск рассылки «",
		successBeforeFrom: "» придёт от ",
		successAfterFrom: ". Если письмо попадёт в «Промоакции», перетащите его в «Несортированные».",
		archive: "Читать прошлые выпуски",
		pendingTitle: (name) => `Подтвердите подписку на ${named(name, "рассылку", "рассылку")}`,
		pendingBody: "Одно нажатие — и следующий выпуск придёт вам на почту.",
		button: "Подтвердить подписку",
		confirming: "Подтверждаем…",
		successTitle: "Вы подписаны",
	},
	keep: {
		metaTitle: "Оставить подписку",
		invalidTitle: "Эта ссылка не работает",
		invalidBody: "Возможно, ссылке больше 90 дней. Подпишитесь снова, чтобы и дальше получать рассылку.",
		formInvalid: (name) =>
			`Возможно, ссылке больше 90 дней или вы отписались. Подпишитесь снова, чтобы получать ${named(name, "рассылку", "рассылку")}.`,
		signUpAgain: "Подписаться снова",
		successTitle: (name) => `Вы и дальше будете получать ${named(name, "рассылку", "эту рассылку")}`,
		successBody: "Спасибо, что ответили. Следующий выпуск придёт вам на почту.",
		archive: "Читать прошлые выпуски",
		promptTitle: (name) => `Оставить подписку на ${named(name, "рассылку", "эту рассылку")}?`,
		promptBody: "Одно нажатие — и письма будут приходить дальше.",
		busy: "Слишком много нажатий из вашей сети. Попробуйте ещё раз через несколько минут.",
		button: "Да, присылайте дальше",
		saving: "Сохраняем…",
	},
	signup: {
		button: "Подписаться",
		placeholder: "name@example.com",
		firstName: "Имя",
		emailLabel: "Эл. почта",
		subscribeTo: (name) => `Подписаться на ${named(name, "рассылку", "рассылку")}`,
		subscribedTitle: "Вы подписаны",
		subscribedBody: "Следующий выпуск придёт вам на почту.",
		checkInbox: "Проверьте почту",
		confirmBefore: "Перейдите по ссылке, которую мы отправили на ",
		confirmAfter: ", чтобы подтвердить подписку. Без этого выпуски не придут.",
		notThere: "Письма нет? Загляните в «Промоакции» или «Спам».",
		archiveSuccess: "Вы подписаны. Следующий выпуск придёт вам на почту.",
		notYet: "Подписка ещё не подтверждена",
		notYetBefore: "Перейдите по ссылке, которую мы только что отправили на ",
		notYetAfter: ". Без этого выпуски не придут.",
		openInbox: (name) => `Открыть ${name}`,
		checkSpam: "Нет во входящих? Проверьте «Промоакции» и «Спам».",
		donePendingTitle: "Проверьте почту",
		donePendingText: "Перейдите по ссылке из письма, чтобы подтвердить подписку. Без этого выпуски не придут.",
		doneSubscribedTitle: "Вы подписаны",
		doneSubscribedText: (name) => `Следующий выпуск ${named(name, "рассылки", "рассылки")} придёт вам на почту.`,
		failedTitle: "Не получилось",
		expired: "Эта страница устарела. Вернитесь и подпишитесь снова.",
		backTo: (host) => `Вернуться на ${host}`,
		tryAgain: "Что-то пошло не так. Попробуйте ещё раз.",
		openLabel: "Открыть ",
		noticeTitle: "Форма подписки",
		closedForNow: "Подписка пока закрыта.",
		wrongSite: "Эта форма не работает на этом сайте.",
	},
	// Keyed by the English a signup answers with (app/api/embed/[id]/route.js, app/archive/actions.js, lib/contacts.js, lib/import-checks.js, lib/global-suppressions.js).
	signupErrors: {
		messages: {
			"Enter a valid email": "Введите корректный адрес",
			"Couldn't sign you up. Try again in a minute.": "Не удалось оформить подписку. Попробуйте ещё раз через минуту.",
			"Couldn't sign you up. Try again from the form.": "Не удалось оформить подписку. Попробуйте ещё раз из формы.",
			"Too many signups from your network. Try again in a few minutes.":
				"Слишком много подписок из вашей сети. Попробуйте ещё раз через несколько минут.",
			"This newsletter is not taking signups": "Эта рассылка сейчас не принимает подписки",
			"This address can't be added": "Этот адрес нельзя добавить",
			"This address can't receive email": "На этот адрес нельзя доставить письмо",
			"This email's domain can't receive email": "Домен этого адреса не принимает почту",
			"This form isn't taking signups": "Эта форма сейчас не принимает подписки",
			"This form doesn't take signups on this site": "Эта форма не принимает подписки с этого сайта",
			"One second, then try again.": "Подождите секунду и попробуйте ещё раз.",
			"This form expired. Reload the page and try again.": "Эта форма устарела. Обновите страницу и попробуйте ещё раз.",
			"This address signed up too many times today. Try again tomorrow.":
				"С этим адресом сегодня подписывались слишком много раз. Попробуйте завтра.",
			"This form is busy. Try again in a few minutes.": "Форма сейчас перегружена. Попробуйте ещё раз через несколько минут.",
			"This form was already used. Reload the page to sign up another address.":
				"Эту форму уже использовали. Обновите страницу, чтобы подписать другой адрес.",
		},
		suggestion: { pattern: /^Did you mean (.+)\?$/, replacement: "Вы имели в виду $1?" },
	},
	archive: {
		featured: "Избранное",
		latest: "Последний выпуск",
		allIssues: "Все выпуски",
		keepReading: "Читайте также",
		allIssuesLink: "Все выпуски →",
		subscribe: "Подписаться",
		free: "Бесплатно. Отписаться можно в любой момент.",
		joinReaders: (count) => `Уже ${counted(count, "читатель", "читателя", "читателей")}`,
		joinLine: (count) => `Уже ${counted(count, "читатель", "читателя", "читателей")}. Бесплатно, отписаться можно в любой момент.`,
		subscribeTo: (name) => `Подписаться на ${named(name, "рассылку", "рассылку")}`,
		writes: "Ведёт рассылку",
		issueCount: (count) => counted(count, "выпуск", "выпуска", "выпусков"),
		issuesBy: (name) => `Выпуски автора ${name}`,
		byPrefix: "Автор: ",
		viewLabel: (count) => ` ${pluralRu(count, "просмотр", "просмотра", "просмотров")}`,
		humansRead: (exact, count) => `${exact} ${pluralRu(count, "человек прочитал", "человека прочитали", "человек прочитали")} это`,
		shareOn: (name) => `Поделиться в ${name}`,
	},
	appearance: {
		label: "Оформление",
		system: "Как в системе",
		light: "Светлая",
		dark: "Тёмная",
	},
};

export default ru;
