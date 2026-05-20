import { MongoClient } from 'mongodb';

const env = Bun.env;
const url = env.DATABASE_URL;

if (!url) {
  console.error('❌ DATABASE_URL not set in .env');
  process.exit(1);
} else {
  console.log(`📡 Using Database: ${url.replace(/:([^:@]+)@/, ':****@')}`);
}

const client = new MongoClient(url);

async function dbOperation() {
  const [action, arg] = Bun.argv.slice(2);

  try {
    await client.connect();
    const db = client.db();

    switch (action) {
      case 'test':
        await db.command({ ping: 1 });
        console.log('✅ Database connection successful!');
        break;
      case 'list': {
        const collections = await db.listCollections().toArray();
        console.log('Collections:');
        collections.forEach((c) => console.log(` - ${c.name}`));
        break;
      }
      case 'cleanup': {
        const cols = await db.listCollections().toArray();
        for (const col of cols) {
          await db.collection(col.name).drop();
          console.log(`Dropped collection: ${col.name}`);
        }
        console.log('✅ Database cleanup complete.');
        break;
      }
      case 'remove':
        if (!arg) {
          console.error('❌ Collection name required');
          return;
        }
        await db.collection(arg).drop();
        console.log(`✅ Collection '${arg}' removed.`);
        break;
      default:
        console.error(`Unknown db action: ${action}`);
    }
  } catch (err: any) {
    console.error(`❌ Database error: ${err.message}`);
  } finally {
    await client.close();
  }
}

await dbOperation();
