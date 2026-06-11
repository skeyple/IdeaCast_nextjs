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
