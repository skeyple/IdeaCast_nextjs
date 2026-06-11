"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Spinner from "../Spinner";

export default function AnimationProvider({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const [isAnimating, setIsAnimating] = useState(false);
	const prevPathname = useRef(pathname);

	useEffect(() => {
		if (prevPathname.current !== pathname) {
			prevPathname.current = pathname;
			setIsAnimating(true);

			const timer = setTimeout(() => {
				setIsAnimating(false);
			}, 600);

			return () => clearTimeout(timer);
		}
	}, [pathname]);

	return (
		<>
			<div key={pathname}>{children}</div>
			<AnimatePresence>
				{isAnimating && (
					<motion.div
						key="overlay"
						initial={{ opacity: 1 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: .4 }}
						style={{
							position: "fixed",
							inset: 0,
							background: "rgba(0, 0, 0, .4)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							zIndex: 999,
							pointerEvents: "none",
							backdropFilter: "blur(3px)",
							willChange: "backdrop-filter"
						}}
					>
						<Spinner />
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}