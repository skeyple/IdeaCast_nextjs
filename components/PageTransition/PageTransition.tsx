"use client";

import { motion } from "framer-motion";

export default function PageTransition({ children }: { children: React.ReactNode }) {
	return (
		<>
			<motion.div
				initial={{ opacity: 0, scale: 1.08 }}
				animate={{ opacity: 1, scale: 1 }}
				exit={{ opacity: 1, scale: 1.08 }}
				transition={{ duration: .4, ease: [0.4, 0, 0.2, 1] }}
			>
				{children}
			</motion.div>
		</>
	);
}