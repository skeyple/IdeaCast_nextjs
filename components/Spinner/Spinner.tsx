import styles from './Spinner.module.scss';

const Spinner = () => (
	<div className={styles.spinner}>
		<div className={styles.ring} />
	</div>
);

export default Spinner;