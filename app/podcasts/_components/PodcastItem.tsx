import cn from "clsx";
import { IconHeart } from "../icons";
import { Podcast } from "../types";
import styles from "../Podcasts.module.scss";

interface PodcastItemProps extends Podcast {
	onToggleLike: (id: number) => void;
	onSelect: (id: number) => void;
	isPlaying: boolean;
}

const PodcastItem = ({ id, title, author, time, likes, isLike, onToggleLike, onSelect, isPlaying }: PodcastItemProps) => (
	<div className={cn(styles.item, { [styles.itemActive]: isPlaying }, "ff")} onClick={() => onSelect(id)}>
		<div className={styles.info}>
			<div className={styles.titleInfo}>{title}</div>
			<div className={styles.descInfo}>podcast host — {author}</div>
		</div>
		<div className={styles.divider} />
		<div className={styles.act}>
			<div className={styles.like}>
				<span className={styles.cnt}>{likes}</span>
				<button
					className={cn(styles.likeBtn, { [styles.active]: isLike })}
					onClick={e => { e.stopPropagation(); onToggleLike(id); }}
					aria-label={isLike ? "unlike" : "like"}
				>
					<IconHeart filled={isLike} />
				</button>
			</div>
			<div className={styles.time}>{time}</div>
		</div>
	</div>
);

export default PodcastItem;