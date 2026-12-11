"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header/Header";
import TracingWorkspace from "@/components/TracingWorkspace/TracingWorkspace";
import styles from "./workspace.module.css";

export default function ActivityWorkspaceClient({ activity }) {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          setUserName(data.user.firstName);
        } else {
          window.location.replace("/login");
        }
      })
      .catch(() => window.location.replace("/login"));
  }, []);

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        <Header
          userName={userName}
          showBack={true}
          backUrl={`/tracing-line/${activity.module}`}
        />

        <TracingWorkspace key={activity.id} activity={activity} />
      </div>
    </main>
  );
}
