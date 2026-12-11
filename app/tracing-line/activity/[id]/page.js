import Link from "next/link";
import { getAllTracingActivities, getTracingActivity } from "@/lib/tracing-data";
import ActivityWorkspaceClient from "./workspace";
import styles from "./workspace.module.css";

export async function generateStaticParams() {
  const activities = getAllTracingActivities();
  return activities.map((act) => ({
    id: act.id,
  }));
}

export default async function ActivityPage({ params }) {
  const { id } = await params;
  const activity = getTracingActivity(id);

  if (!activity) {
    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.notFoundCard}>
            <span className={styles.notFoundIcon}>🔍</span>
            <h1 className={styles.notFoundTitle}>Activity Not Found</h1>
            <p className={styles.notFoundDesc}>
              We couldn&apos;t find this drawing activity. Let&apos;s pick another fun one!
            </p>
            <Link href="/tracing-line" className={styles.backBtn}>
              <span>🎨</span> Tracing Activities
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <ActivityWorkspaceClient activity={activity} />;
}
