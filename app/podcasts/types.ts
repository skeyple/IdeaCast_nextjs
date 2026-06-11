export interface Podcast {
	id: number;
	title: string;
	author: string;
	time: string;
	likes: string;
	isLike: boolean;
}

export interface VocabEntry {
	ph: string;
	def: string;
	ex: string;
	also: string;
}

export type TranscriptPart = string | { word: string; key: string };

export interface TranscriptBlock {
	ts: string;
	playing?: boolean;
	text: TranscriptPart[];
}

// ─── data ──────────────────────────────────────────────────────────────────────

export const INITIAL_DATA: Podcast[] = [
	{ id: 1, title: "Studying abroad: ISPU students", author: "Anton", time: "35 min", likes: "1.2K", isLike: true },
	{ id: 2, title: "Made in ISPU: engineering stories", author: "Maria", time: "42 min", likes: "980", isLike: false },
	{ id: 3, title: "Campus life after COVID", author: "Denis", time: "28 min", likes: "2.1K", isLike: false },
	{ id: 4, title: "Research or industry: what to choose", author: "Olga", time: "51 min", likes: "1.7K", isLike: true },
	{ id: 5, title: "Exchange semester in Prague", author: "Ivan", time: "39 min", likes: "640", isLike: false },
	{ id: 6, title: "How we built a startup at university", author: "Sergey", time: "44 min", likes: "3.0K", isLike: false },
	{ id: 7, title: "Made in ISPU: engineering stories", author: "Maria", time: "42 min", likes: "980", isLike: false },
	{ id: 8, title: "Campus life after COVID", author: "Denis", time: "28 min", likes: "2.1K", isLike: false },
	{ id: 9, title: "Research or industry: what to choose", author: "Olga", time: "51 min", likes: "1.7K", isLike: true },
	{ id: 10, title: "Exchange semester in Prague", author: "Ivan", time: "39 min", likes: "640", isLike: false },
	{ id: 11, title: "How we built a startup at university", author: "Sergey", time: "44 min", likes: "3.0K", isLike: false },
	{ id: 12, title: "Made in ISPU: engineering stories", author: "Maria", time: "42 min", likes: "980", isLike: false },
];

export const TRANSCRIPT: Record<number, { blocks: TranscriptBlock[] }> = {
	1: {
		blocks: [
			{
				ts: "00:00 — 00:42",
				text: [
					"Welcome to IdeaCast. Today we discuss what it means to ",
					{ word: "study abroad", key: "study_abroad" },
					" and deal with ",
					{ word: "culture shock", key: "culture_shock" },
					" when you ",
					{ word: "step out of your comfort zone", key: "comfort_zone" },
					".",
				],
			},
			{
				ts: "00:43 — 01:55",
				playing: true,
				text: [
					"So, what was the biggest ",
					{ word: "adjustment", key: "adjustment" },
					" for you? Was it the academic environment or the social side? Because the ",
					{ word: "learning curve", key: "learning_curve" },
					" hits harder when you're doing everything in a second language.",
				],
			},
			{
				ts: "01:56 — 03:10",
				text: [
					"The hardest part was the ",
					{ word: "unspoken rules", key: "unspoken_rules" },
					". I kept ",
					{ word: "second-guessing myself", key: "second_guessing" },
					" because the style was so ",
					{ word: "confrontational", key: "confrontational" },
					" in a good way — students actually ",
					{ word: "push back", key: "push_back" },
					" on the professor.",
				],
			},
		],
	},
};

export const VOCAB: Record<string, VocabEntry> = {
	study_abroad: { ph: "/ˈstʌdi əˈbrɔːd/", def: "To attend an educational institution in a foreign country for a period of time, usually as part of your home degree programme.", ex: "She decided to study abroad in Berlin for her third year.", also: "See also: exchange programme, semester abroad" },
	culture_shock: { ph: "/ˈkʌltʃə ʃɒk/", def: "The feeling of disorientation and anxiety from suddenly experiencing an unfamiliar culture and its customs.", ex: "The first two weeks were pure culture shock — I couldn't figure out why no one talked on the subway.", also: "See also: homesickness, acculturation" },
	comfort_zone: { ph: "/ˈkʌmfət zəʊn/", def: "To deliberately do something unfamiliar or challenging that goes beyond what feels safe or easy for you.", ex: "Joining the debate club in a foreign language was the ultimate way to step out of my comfort zone.", also: "See also: take a risk, push yourself" },
	adjustment: { ph: "/əˈdʒʌstmənt/", def: "The process of changing your behaviour or thinking to fit a new situation.", ex: "The adjustment to a smaller apartment took a week, but the social adjustment took much longer.", also: "See also: adaptation, transition" },
	learning_curve: { ph: "/ˈlɜːnɪŋ kɜːv/", def: "The rate at which someone learns something new. A steep learning curve means something is hard to learn quickly.", ex: "The learning curve for academic German was brutal — the vocabulary alone felt like a separate subject.", also: "See also: steep curve, pick up quickly" },
	unspoken_rules: { ph: "/ʌnˈspəʊkən ruːlz/", def: "Social norms understood by everyone in a group but never explicitly stated or written down.", ex: "One of the unspoken rules in German lecture halls is that you never leave before the professor wraps up.", also: "See also: social norms, implicit expectations" },
	second_guessing: { ph: "/ˌsɛkənd ˈɡɛsɪŋ maɪˈsɛlf/", def: "Doubting your decisions after the fact, or constantly questioning whether what you're doing is right.", ex: "I kept second-guessing myself every time I opened my mouth in seminar.", also: "See also: self-doubt, overthinking" },
	confrontational: { ph: "/ˌkɒnfrənˈteɪʃənəl/", def: "Tending to deal with situations in a direct and challenging way; openly debating or disagreeing with ideas.", ex: "The seminar style felt confrontational at first, but I came to see it as intellectual honesty.", also: "See also: direct, assertive" },
	push_back: { ph: "/pʊʃ bæk/", def: "To resist or disagree with an idea by giving counter-arguments or refusing to accept something without question.", ex: "Students were actually encouraged to push back on the reading assignments in class.", also: "See also: challenge, disagree, resist" },
};