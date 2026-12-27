"use client";

import styles from "../components/Error/Error.module.css";

type ErrorProps = {
  error: Error;
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  return (
    <div className={`${styles.container} container`}>
      <h2 className={styles.title}>There was an error, please try again...</h2>
      <p className={styles.text}>{error.message}</p>
      <button onClick={reset} className={styles.btn}>Try again</button>
    </div>
  );
}