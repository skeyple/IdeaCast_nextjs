import { IconClose } from "../icons";
import { VOCAB } from "../types";
import styles from "../Podcasts.module.scss";

interface VocabModalProps {
	vocabKey: string | null;
	onClose: () => void;
}

const VocabModal = ({ vocabKey, onClose }: VocabModalProps) => {
	if (!vocabKey) return null;
	const entry = VOCAB[vocabKey];
	if (!entry) return null;

	const word = vocabKey.replace(/_/g, " ");

	return (
		<div className={styles.modalOverlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
			<div className={styles.modal}>
				<button className={styles.modalClose} onClick={onClose} aria-label="close"><IconClose /></button>
				<div className={styles.modalLabel}>vocabulary</div>
				<div className={styles.modalWord}>{word}</div>
				<div className={styles.modalPhonetic}>{entry.ph}</div>
				<div className={styles.modalDivider} />
				<div className={styles.modalDef}>{entry.def}</div>
				<div className={styles.modalExample}>{entry.ex}</div>
				<div className={styles.modalAlso}>{entry.also}</div>
			</div>
		</div>
	);
};

export default VocabModal;