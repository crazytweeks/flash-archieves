'use server';
import type { ServerComponentProps } from 'payload';

import styles from './BeforeDashboardServer.module.css';

export const BeforeDashboardServer = async (_props: ServerComponentProps) => {
  // const { payload } = props

  // const { docs } = await payload.find({ collection: 'plugin-collection' })

  return (
    <div className={styles.wrapper}>
      <h1>Added by the plugin: Before Dashboard Server</h1>
      Docs from Local API:
      {/* {docs.map((doc) => (
        <div key={doc.id}>{doc.id}</div>
      ))} */}
      <h4 className="text-red-500 text-center">UNDER CONSTRUCTION</h4>
    </div>
  );
};
