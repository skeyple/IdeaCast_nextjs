"use client";

import { useState, useEffect } from "react";
import cn from "clsx";
import { IconClose, IconSkipBack, IconSkipFwd, IconPlay, IconPause } from "../icons";
import { Podcast, TRANSCRIPT, VOCAB, TranscriptPart } from "../types";
import VocabModal from "./VocabModal";
import styles from "../Podcasts.module.scss";

interface PlayerProps {
	podcast: Podcast | null;
	onClose: () => void;
}

const Player = ({ podcast, onClose }: PlayerProps) => {
	const [isPlaying, setIsPlaying] = useState(true);
	const [transcriptOpen, setTranscriptOpen] = useState(false);
	const [activeTab, setActiveTab] = useState<"transcript" | "vocab">("transcript");
	const [vocabKey, setVocabKey] = useState<string | null>(null);
	const [progress] = useState(38);

	useEffect(() => { setIsPlaying(true); setTranscriptOpen(false); }, [podcast]);

	if (!podcast) return null;

	const transcript = TRANSCRIPT[podcast.id];
	const allVocabKeys = Object.keys(VOCAB);

	const renderTranscriptText = (parts: TranscriptPart[]) =>
		parts.map((part, i) =>
			typeof part === "string"
				? <span key={i}>{part}</span>
				: <span key={i} className={styles.tWord} onClick={() => setVocabKey(part.key)}>{part.word}</span>
		);

	return (
		<>
			<div className={cn(styles.playerPanel, { [styles.playerPanelOpen]: !!podcast })}>
				{/* header */}
				<div className={styles.playerTop}>
					<div className={styles.playerMeta}>
						<div className={styles.playerEpisode}>ep. {podcast.id}</div>
						<div className={styles.playerTitle}>{podcast.title}</div>
						<div className={styles.playerHost}>podcast host — {podcast.author}</div>
					</div>
					<button className={styles.playerCloseBtn} onClick={onClose} aria-label="close player">
						<IconClose />
					</button>
				</div>
				<div className={styles.progressWrap}>
					<span className={styles.timeLabel}>
						{Math.floor(progress * parseInt(podcast.time) / 100)}:00
					</span>
					<div className={styles.progressTrack}>
						<div className={styles.progressFill} style={{ width: `${progress}%` }} />
						<div className={styles.progressDot} style={{ left: `${progress}%` }} />
					</div>
					<span className={styles.timeLabel}>{podcast.time}</span>
				</div>
				<div className={styles.controls2}>
					<button className={styles.ctrlBtn} aria-label="skip back"><IconSkipBack /></button>
					<button
						className={styles.playBtn}
						onClick={() => setIsPlaying(p => !p)}
						aria-label={isPlaying ? "pause" : "play"}
					>
						{isPlaying ? <IconPause /> : <IconPlay />}
					</button>
					<button className={styles.ctrlBtn} aria-label="skip forward"><IconSkipFwd /></button>
				</div>

				<button
					className={styles.transcriptToggle}
					onClick={() => setTranscriptOpen(p => !p)}
				>
					{transcriptOpen ? "▴ close transcript" : "▾ open transcript"}
				</button>

				<div className={cn(styles.transcriptDrawer, { [styles.transcriptDrawerOpen]: transcriptOpen })}>
					<div className={styles.transcriptInner}>
						<div className={styles.tTabs}>
							<button
								className={cn(styles.tTab, { [styles.tTabActive]: activeTab === "transcript" })}
								onClick={() => setActiveTab("transcript")}
							>transcript</button>
							<button
								className={cn(styles.tTab, { [styles.tTabActive]: activeTab === "vocab" })}
								onClick={() => setActiveTab("vocab")}
							>vocabulary</button>
						</div>

						{activeTab === "transcript" && transcript && (
							<>
								<div className={styles.vocabHint}>
									hover <span>underlined words</span> to see explanation
								</div>
								{transcript.blocks.map((block, i) => (
									<div key={i} className={styles.tBlock}>
										<div className={styles.tTimestamp}>
											{block.ts}{block.playing ? " · ▶ now playing" : ""}
										</div>
										<div className={cn(styles.tText, { [styles.tTextPlaying]: block.playing })}>
											{renderTranscriptText(block.text)}
										</div>
									</div>
								))}
							</>
						)}

						{activeTab === "vocab" && (
							<div className={styles.vocabGrid}>
								{allVocabKeys.map(key => (
									<div key={key} className={styles.vocabCard} onClick={() => setVocabKey(key)}>
										<div className={styles.vocabCardWord}>{key.replace(/_/g, " ")}</div>
										<div className={styles.vocabCardPh}>{VOCAB[key].ph}</div>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</div>

			<VocabModal vocabKey={vocabKey} onClose={() => setVocabKey(null)} />
		</>
	);
};

export default Player;