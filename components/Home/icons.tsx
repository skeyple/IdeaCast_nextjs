export const Logo = () => (
	<svg width="200" height="200" viewBox="0 0 262 262" fill="none" xmlns="http://www.w3.org/2000/svg">
		<g filter="url(#filter0_d_84_1016)">
			<path d="M237.792 16C210.178 16 187.792 38.3858 187.792 66V137.792C187.792 165.406 165.406 187.792 137.792 187.792H66C38.3858 187.792 16 210.178 16 237.792V16H237.792Z" fill="white" />
		</g>
		<path d="M72.6852 134.446H59.4791V72.0583H72.6852V134.446Z" fill="black" fillOpacity="0.6" />
		<path d="M61.7561 134.446H48.55V72.0583H61.7561V134.446Z" fill="black" />
		<path d="M158.25 85.2644H110.933C110.005 85.5366 109.285 86.294 109.069 87.2449V119.259C109.285 120.21 110.004 120.968 110.933 121.24H158.25V134.446H108.158C101.367 134.446 95.8626 128.941 95.8626 122.15V84.3533C95.8629 77.5631 101.367 72.0586 108.158 72.0583H158.25V85.2644Z" fill="black" fillOpacity="0.6" />
		<path d="M147.321 85.2644H98.1395V121.24H147.321V134.446H97.2287C90.4382 134.446 84.9334 128.941 84.9334 122.15V84.3537C84.9334 77.5632 90.4382 72.0583 97.2287 72.0583H147.321V85.2644Z" fill="black" />
		<defs>
			<filter id="filter0_d_84_1016" x="0" y="0" width="261.792" height="261.792" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
				<feFlood floodOpacity="0" result="BackgroundImageFix" />
				<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
				<feOffset dx="4" dy="4" />
				<feGaussianBlur stdDeviation="10" />
				<feComposite in2="hardAlpha" operator="out" />
				<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.43 0" />
				<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_84_1016" />
				<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_84_1016" result="shape" />
			</filter>
		</defs>
	</svg>
);

export const IconHeart = ({ filled }: { filled: boolean }) => (
	<svg width="26" height="26" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
		<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
	</svg>
);

export const IconPlay = () => (
	<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
);

export const IconPause = () => (
	<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
);

export const IconSkipBack = () => (
	<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
		<polygon points="19,20 9,12 19,4" /><line x1="5" y1="19" x2="5" y2="5" />
	</svg>
);

export const IconSkipFwd = () => (
	<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
		<polygon points="5,4 15,12 5,20" /><line x1="19" y1="5" x2="19" y2="19" />
	</svg>
);

export const IconClose = () => (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
		<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

export const IconMenu = ({ w, h, isOpen }: { w: number, h: number, isOpen: boolean }) => {
	return (
		<svg width={w} height={h} viewBox="0 0 44 26" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M1.25 1.25L42.75 1.25"
				stroke="white"
				strokeWidth="2.5"
				strokeLinecap="round"
				style={{
					transition: 'transform 0.3s ease',
					transformBox: 'fill-box',
					transformOrigin: 'center',
					transform: isOpen
						? 'translateY(11.75px) rotate(45deg)'
						: 'none',
				}}
			/>
			<path
				d="M1.25 24.75H42.75"
				stroke="white"
				strokeWidth="2.5"
				strokeLinecap="round"
				style={{
					transition: 'transform 0.3s ease',
					transformBox: 'fill-box',
					transformOrigin: 'center',
					transform: isOpen
						? 'translateY(-11.75px) rotate(-45deg)'
						: 'none',
				}}
			/>
		</svg>
	);
};

export const IconSearch = ({ w, h }: { w: number, h: number }) => {
	return (
		<svg
			width={w}
			height={h}
			viewBox="0 0 48 49"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M16.6912 25.5147C15.8088 23.75 14.4853 20.7875 14.4853 17.1324C14.4853 8.36077 21.5961 1.25 30.3676 1.25C39.1392 1.25 46.25 8.36077 46.25 17.1324C46.25 25.9039 39.1392 33.0147 30.3676 33.0147C27.832 33.0147 25.4352 32.4205 23.3088 31.3638"
				stroke="white"
				strokeWidth="2.5"
				strokeLinecap="round"
			/>
			<path
				d="M16.6912 25.9559L1.25 41.397L7.42647 47.5735L16.25 38.75"
				stroke="white"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
};

export const IconIdeaCast = ({ w, h }: { w: number, h: number } = { w: 1156, h: 120 }) => {
	return (
		<svg
			width={w}
			height={h}
			viewBox="0 0 1156 120"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M1113.36 116.77H1085.38V26.4024H1043.08V3.4856H1155.5V26.4024H1113.36V116.77Z"
				fill="white"
			/>
			<path
				d="M952.482 119.384C915.535 119.384 896.356 105.982 894.943 79.1771H921.349C921.784 85.4459 924.446 89.9313 929.336 92.6334C934.226 95.3354 942.213 96.6865 953.297 96.6865C971.552 96.6865 980.68 92.0389 980.68 82.7438C980.68 76.1508 975.627 72.2598 965.521 71.0709L932.596 67.0178C920.751 65.7208 912.112 62.5324 906.679 57.4525C901.246 52.2646 898.529 45.0771 898.529 35.8901C898.529 24.5414 903.039 15.8948 912.058 9.95026C921.186 3.89765 934.443 0.871338 951.83 0.871338C985.625 0.871338 1003.55 13.1387 1005.62 37.6734H979.213C978.453 32.5935 975.899 28.9728 971.552 26.8111C967.314 24.5414 960.577 23.4065 951.341 23.4065C934.389 23.4065 925.913 27.3515 925.913 35.2416C925.913 40.7538 930.531 44.0503 939.768 45.1311L972.53 49.1842C996.328 52.2105 1008.23 63.1809 1008.23 82.0953C1008.23 94.0925 1003.45 103.334 993.883 109.818C984.321 116.195 970.52 119.384 952.482 119.384Z"
				fill="white"
			/>
			<path
				d="M860.087 116.77H831.842L823.889 92.715H763.992L756.038 116.77H727.631L765.29 3.4856H822.59L860.087 116.77ZM786.068 26.4024L771.621 69.9607H816.26L801.813 26.4024H786.068Z"
				fill="white"
			/>
			<path
				d="M517.62 116.77H489.376L481.423 92.715H421.526L413.572 116.77H385.165L422.824 3.4856H480.124L517.62 116.77ZM443.601 26.4024L429.155 69.9607H473.793L459.347 26.4024H443.601Z"
				fill="white"
			/>
			<path
				d="M350.309 116.77H251.839V3.4856H349.162V25.4272H280.02V47.694H343.591V69.6356H280.02V94.8279H350.309V116.77Z"
				fill="white"
			/>
			<path
				d="M145.994 116.77H82.7844V3.4856H142.914C168.306 3.4856 186.998 7.98228 198.992 16.9756C210.986 25.969 216.982 40.0008 216.982 59.0711C216.982 78.7915 211.202 93.3651 199.64 102.792C188.079 112.11 170.197 116.77 145.994 116.77ZM110.661 26.565V93.6902H145.345C160.796 93.6902 171.926 90.9813 178.733 85.5636C185.648 80.1459 189.105 71.3151 189.105 59.0711C189.105 47.5856 185.486 39.2965 178.246 34.2039C171.115 29.1113 159.5 26.565 143.4 26.565H110.661Z"
				fill="white"
			/>
			<path
				d="M46.1851 119.384H20.9141V0H46.1851V119.384Z"
				fill="white"
				fillOpacity="0.6"
			/>
			<path d="M25.271 119.384H0V0H25.271V119.384Z" fill="white" />
			<path
				d="M691.032 25.2715H600.474C598.707 25.7943 597.336 27.239 596.92 29.0498V90.333C597.336 92.1452 598.708 93.5911 600.477 94.1133H691.032V119.384H595.177C582.182 119.384 571.648 108.85 571.648 95.8555V23.5283C571.648 10.5341 582.182 6.73702e-07 595.177 0H691.032V25.2715Z"
				fill="white"
				fillOpacity="0.6"
			/>
			<path
				d="M670.118 25.271H576.005V94.1128H670.118V119.384H574.262C561.268 119.384 550.734 108.85 550.734 95.8556V23.5282C550.734 10.5339 561.268 6.73702e-07 574.262 0H670.118V25.271Z"
				fill="white"
			/>
			<path
				d="M569.905 101.084V88.0129H575.873V89.1754C575.873 92.0192 578.179 94.3247 581.023 94.3247C581.093 94.3247 581.164 94.3224 581.234 94.3196V101.084H569.905Z"
				fill="white"
			/>
			<path
				d="M569.905 18.2997V31.3709H575.873V30.2085C575.873 27.3646 578.179 25.0591 581.023 25.0591C581.093 25.0591 581.164 25.0614 581.234 25.0642V18.2997H569.905Z"
				fill="white"
			/>
		</svg>
	);
};
