"use client";

import React, { useCallback, useState } from 'react';
import styles from './Home.module.scss';
import { IconHeart, IconMenu, IconSearch, IconIdeaCast } from './icons';
import cn from "clsx";
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useRouter } from "next/navigation";

interface Podcast {
	id: number;
	title: string;
	time: string;
	author: string;
	likes: string;
	isLike: boolean;
}

const INITIAL_DATA: Podcast[] = [
	{ id: 1, title: "Studying abroad: ISPU students", time: "35 min", author: "Anton", likes: "1.2K", isLike: true },
	{ id: 2, title: "Studying abroad: ISPU students", time: "35 min", author: "Anton", likes: "1.2K", isLike: false },
	{ id: 3, title: "Studying abroad: ISPU students", time: "35 min", author: "Anton", likes: "1.2K", isLike: true },
	{ id: 4, title: "Studying abroad: ISPU students", time: "35 min", author: "Anton", likes: "1.2K", isLike: false },
	{ id: 5, title: "Studying abroad: ISPU students", time: "35 min", author: "Anton", likes: "1.2K", isLike: false },
];

interface ItemPodcastProps extends Podcast {
	onToggleLike: (id: number) => void;
	onClick: () => void;
}

const ItemPodcast = ({ id, title, time, author, likes, isLike, onToggleLike, onClick }: ItemPodcastProps) => (
	<div className={styles.item} onClick={onClick}>
		<div className={styles.info}>
			<div className={styles.titleInfo}>{title}</div>
			<div className={styles.descInfo}>podcast host - {author}</div>
		</div>
		<div className={styles.sep} />
		<div className={styles.act}>
			<div className={styles.like}>
				<div className={styles.cnt}>{likes}</div>
				<div
					onClick={() => onToggleLike(id)}
					className={cn(styles.btn, { [styles.active]: isLike })}
				>
					<IconHeart filled={isLike} />
				</div>
			</div>
			<div className={styles.time}>{time}</div>
		</div>
	</div>
);

const Home: React.FC = () => {
	const router = useRouter();
	const [search, setSearch] = useState("");
	const [filterOpen, setFilterOpen] = useState(false);
	const [sortBy, setSortBy] = useState<'date' | 'most_played' | 'most_liked'>("date");
	const titleRef = useScrollReveal<HTMLHeadingElement>();
	const listRef = useScrollReveal<HTMLHeadingElement>({ threshold: 0.1 });
	const [podcasts, setPodcasts] = useState<Podcast[]>(INITIAL_DATA);
	const handleToggleLike = useCallback((id: number) => {
		setPodcasts(prev =>
			prev.map(p => p.id === id ? { ...p, isLike: !p.isLike } : p)
		);
	}, []);
	return (
		<div className={styles.home}>
			<section id="home">
				<div ref={titleRef} className={cn(styles.title, 'reveal')} data-reveal="scale_1-1">
					<IconIdeaCast w={1156} h={120} />
				</div>
				<div className={styles.sep} />
				<div className={styles.label}>ideas worth learning</div>
			</section >
			<section id="podcasts">
				<div className={styles.listContainer}>
					<div className={styles.listHeader}>our recordings</div>
					<div className={styles.controls}>
						<div className={styles.filterBtnWrap}>
							<div
								className={styles.filterBtn}
							>
								<div className={styles.content} onClick={() => setFilterOpen(p => !p)}>
									<span>filters</span>
									<IconMenu w={24} h={24} isOpen={filterOpen} />
								</div>
								{filterOpen && <div className={styles.optionsWrap}>
									<div className={styles.sep} />
									<div className={styles.options}>
										{(["date", "most_played", "most_liked"] as ('date' | 'most_played' | 'most_liked')[]).map(x => (<div className={styles.itemOption} onClick={() => setSortBy(x)} key={x}>
											<div className={styles.titleitem}>{x.replace("_", " ")}</div>
											<div className={cn(styles.selItem, { [styles.active]: sortBy === x })} />
										</div>))}
									</div>
								</div>}
							</div>
						</div>
						<div className={styles.searchWrap}>
							<input
								className={styles.searchInput}
								placeholder="find your podcast here"
								value={search}
								onChange={e => setSearch(e.target.value)}
							/>
							<div className={styles.searchIcon}>
								<IconSearch w={22} h={22} />
							</div>
						</div>
					</div>

					<div ref={listRef} className={cn(styles.listWrapper, 'reveal')} data-reveal="up_100px">
						<div className={styles.header}>all podcasts</div>
						{podcasts.map(podcast => (
							<ItemPodcast
								key={podcast.id}
								{...podcast}
								onToggleLike={handleToggleLike}
								onClick={() => router.push("/podcasts")}
							/>
						))}
						<div className={styles.seeMore} onClick={() => router.push("/podcasts")}>see more</div>
					</div>
				</div>
			</section>
		</div >);
}

export default Home;
