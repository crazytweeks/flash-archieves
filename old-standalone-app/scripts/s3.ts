import {
  CreateBucketCommand,
  DeleteBucketCommand,
  DeleteBucketCorsCommand,
  DeleteBucketPolicyCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetBucketCorsCommand,
  GetBucketLocationCommand,
  GetBucketPolicyCommand,
  ListBucketsCommand,
  ListObjectsV2Command,
  PutBucketCorsCommand,
  PutBucketPolicyCommand,
  S3Client,
} from '@aws-sdk/client-s3';

const env = Bun.env;

const config = {
  region: env.S3_REGION || 'us-east-1',
  endpoint: env.S3_ENDPOINT,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY || '',
    secretAccessKey: env.S3_SECRET_KEY || '',
  },
  forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
};

const client = new S3Client(config);

async function s3Operation() {
  const [action, arg1, arg2] = Bun.argv.slice(2);
  const defaultBucket = env.S3_BUCKET;

  try {
    switch (action) {
      case 'list-buckets': {
        const data = await client.send(new ListBucketsCommand({}));
        console.log('Buckets:');
        data.Buckets?.forEach((b) => console.log(` - ${b.Name} (Created: ${b.CreationDate})`));
        break;
      }

      case 'create-bucket': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        await client.send(new CreateBucketCommand({ Bucket: bucket }));
        console.log(`✅ Bucket '${bucket}' created.`);
        break;
      }

      case 'delete-bucket': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        await client.send(new DeleteBucketCommand({ Bucket: bucket }));
        console.log(`✅ Bucket '${bucket}' deleted.`);
        break;
      }

      case 'list-objects': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        const data = await client.send(
          new ListObjectsV2Command({ Bucket: bucket, Prefix: arg2 || '' })
        );
        console.log(`Objects in '${bucket}':`);
        if (!data.Contents || data.Contents.length === 0) {
          console.log(' (Empty)');
        } else {
          data.Contents.forEach((obj) => console.log(` - ${obj.Key} (${obj.Size} bytes)`));
        }
        break;
      }

      case 'delete-object': {
        const bucket = defaultBucket;
        if (!bucket) return console.error('❌ S3_BUCKET not set');
        if (!arg1) return console.error('❌ Object key required');
        await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: arg1 }));
        console.log(`✅ Object '${arg1}' deleted from '${bucket}'.`);
        break;
      }

      case 'cleanup-bucket': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');

        console.log(`Cleaning up bucket '${bucket}'...`);
        const listData = await client.send(new ListObjectsV2Command({ Bucket: bucket }));
        if (listData.Contents && listData.Contents.length > 0) {
          const deleteParams = {
            Bucket: bucket,
            Delete: {
              Objects: listData.Contents.map((obj) => ({ Key: obj.Key })),
            },
          };
          await client.send(new DeleteObjectsCommand(deleteParams));
          console.log(`✅ Deleted ${listData.Contents.length} objects.`);
        } else {
          console.log('Bucket already empty.');
        }
        break;
      }

      case 'bucket-size': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        const data = await client.send(new ListObjectsV2Command({ Bucket: bucket }));
        const totalSize = data.Contents?.reduce((acc, obj) => acc + (obj.Size || 0), 0) || 0;
        const count = data.Contents?.length || 0;
        console.log(`Bucket: ${bucket}`);
        console.log(` - Total Objects: ${count}`);
        console.log(` - Total Size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
        break;
      }

      case 'set-public': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');

        // S3 Public Policy (Read-Only for all)
        const policy = {
          Version: '2012-10-17',
          Statement: [
            {
              Sid: 'PublicRead',
              Effect: 'Allow',
              Principal: '*',
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${bucket}/*`],
            },
          ],
        };

        await client.send(
          new PutBucketPolicyCommand({
            Bucket: bucket,
            Policy: JSON.stringify(policy),
          })
        );
        console.log(`✅ Bucket '${bucket}' is now PUBLIC.`);
        break;
      }

      case 'set-private': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        await client.send(new DeleteBucketPolicyCommand({ Bucket: bucket }));
        console.log(`✅ Bucket '${bucket}' policy removed (Now PRIVATE).`);
        break;
      }

      case 'setup-default': {
        const bucket = defaultBucket;
        if (!bucket) return console.error('❌ S3_BUCKET not set in .env');

        console.log(`Setting up default bucket: ${bucket}...`);
        try {
          await client.send(new CreateBucketCommand({ Bucket: bucket }));
          console.log('- Created bucket.');
        } catch (e: any) {
          if (e.name === 'BucketAlreadyOwnedByYou' || e.name === 'BucketAlreadyExists') {
            console.log('- Bucket already exists.');
          } else {
            throw e;
          }
        }

        // Set to public
        const policy = {
          Version: '2012-10-17',
          Statement: [
            {
              Sid: 'PublicRead',
              Effect: 'Allow',
              Principal: '*',
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${bucket}/*`],
            },
          ],
        };
        await client.send(
          new PutBucketPolicyCommand({
            Bucket: bucket,
            Policy: JSON.stringify(policy),
          })
        );
        console.log(`- Set public access.`);
        console.log(`✅ Default setup complete for bucket '${bucket}'.`);
        break;
      }

      case 'get-bucket-region': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        const data = await client.send(new GetBucketLocationCommand({ Bucket: bucket }));
        // us-east-1 returns null/empty from LocationConstraint
        const region = data.LocationConstraint || 'us-east-1';
        console.log(`Bucket '${bucket}' region: ${region}`);
        break;
      }

      case 'get-upload-limit': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        try {
          const data = await client.send(new GetBucketPolicyCommand({ Bucket: bucket }));
          const policy = JSON.parse(data.Policy || '{}');
          const sizeRule = policy.Statement?.find((s: any) => s.Sid === 'MaxObjectSize');
          if (sizeRule) {
            const maxBytes = sizeRule.Condition?.NumericGreaterThan?.['s3:content-length'];
            if (maxBytes) {
              console.log(
                `Upload limit on '${bucket}': ${(maxBytes / 1024 / 1024).toFixed(0)} MB (${maxBytes} bytes)`
              );
            } else {
              console.log('MaxObjectSize policy exists but no byte condition found.');
            }
          } else {
            console.log(`No upload size limit set on '${bucket}'.`);
          }
        } catch (e: any) {
          if (e.name === 'NoSuchBucketPolicy') {
            console.log(`No policy on '${bucket}' — no upload limit enforced.`);
          } else {
            throw e;
          }
        }
        break;
      }

      case 'set-upload-limit': {
        // arg1 = bucket, arg2 = size in MB
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        if (!arg2) return console.error('❌ Size in MB required as second argument');
        const maxBytes = parseInt(arg2) * 1024 * 1024;
        // Merge with existing policy to preserve other statements (e.g. PublicRead)
        let existingStatements: any[] = [];
        try {
          const existing = await client.send(new GetBucketPolicyCommand({ Bucket: bucket }));
          const parsed = JSON.parse(existing.Policy || '{}');
          existingStatements = (parsed.Statement || []).filter(
            (s: any) => s.Sid !== 'MaxObjectSize'
          );
        } catch (e: any) {
          if (e.name !== 'NoSuchBucketPolicy') throw e;
        }
        const policy = {
          Version: '2012-10-17',
          Statement: [
            ...existingStatements,
            {
              Sid: 'MaxObjectSize',
              Effect: 'Deny',
              Principal: '*',
              Action: 's3:PutObject',
              Resource: `arn:aws:s3:::${bucket}/*`,
              Condition: {
                NumericGreaterThan: { 's3:content-length': maxBytes },
              },
            },
          ],
        };
        await client.send(
          new PutBucketPolicyCommand({ Bucket: bucket, Policy: JSON.stringify(policy) })
        );
        console.log(`✅ Upload limit set to ${arg2} MB on '${bucket}'.`);
        break;
      }

      case 'remove-upload-limit': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        try {
          const existing = await client.send(new GetBucketPolicyCommand({ Bucket: bucket }));
          const parsed = JSON.parse(existing.Policy || '{}');
          const filtered = (parsed.Statement || []).filter((s: any) => s.Sid !== 'MaxObjectSize');
          if (filtered.length === 0) {
            await client.send(new DeleteBucketPolicyCommand({ Bucket: bucket }));
          } else {
            await client.send(
              new PutBucketPolicyCommand({
                Bucket: bucket,
                Policy: JSON.stringify({ ...parsed, Statement: filtered }),
              })
            );
          }
          console.log(`✅ Upload size limit removed from '${bucket}'.`);
        } catch (e: any) {
          if (e.name === 'NoSuchBucketPolicy') {
            console.log('No policy on bucket — nothing to remove.');
          } else {
            throw e;
          }
        }
        break;
      }

      case 'show-config': {
        const maxUploadMb = env.S3_MAX_UPLOAD_SIZE_MB || '(not set)';
        const accessKeyDisplay = config.credentials.accessKeyId
          ? `${config.credentials.accessKeyId.substring(0, 4)}****`
          : '(not set)';
        console.log('Current S3 Configuration:');
        console.log(`  Region:            ${config.region}`);
        console.log(`  Endpoint:          ${config.endpoint || '(default AWS)'}`);
        console.log(`  Force Path Style:  ${config.forcePathStyle}`);
        console.log(`  Default Bucket:    ${defaultBucket || '(not set)'}`);
        console.log(`  Access Key:        ${accessKeyDisplay}`);
        console.log(
          `  Secret Key:        ${config.credentials.secretAccessKey ? '****' : '(not set)'}`
        );
        console.log(
          `  Max Upload Size:   ${maxUploadMb === '(not set)' ? maxUploadMb : `${maxUploadMb} MB`}`
        );
        break;
      }

      case 'get-cors': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        try {
          const data = await client.send(new GetBucketCorsCommand({ Bucket: bucket }));
          console.log(`CORS rules for '${bucket}':`);
          data.CORSRules?.forEach((rule, i) => {
            console.log(`  Rule ${i + 1}:`);
            console.log(`    Allowed Origins: ${rule.AllowedOrigins?.join(', ')}`);
            console.log(`    Allowed Methods: ${rule.AllowedMethods?.join(', ')}`);
            console.log(`    Allowed Headers: ${rule.AllowedHeaders?.join(', ') || '(none)'}`);
            console.log(`    Expose Headers:  ${rule.ExposeHeaders?.join(', ') || '(none)'}`);
            console.log(`    Max Age (s):     ${rule.MaxAgeSeconds ?? '(not set)'}`);
          });
        } catch (e: any) {
          if (e.name === 'NoSuchCORSConfiguration') {
            console.log(`No CORS configuration set on '${bucket}'.`);
          } else {
            throw e;
          }
        }
        break;
      }

      case 'set-cors-allow-all': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        await client.send(
          new PutBucketCorsCommand({
            Bucket: bucket,
            CORSConfiguration: {
              CORSRules: [
                {
                  AllowedOrigins: ['*'],
                  AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
                  AllowedHeaders: ['*'],
                  ExposeHeaders: ['ETag', 'Content-Length'],
                  MaxAgeSeconds: 3000,
                },
              ],
            },
          })
        );
        console.log(`✅ CORS set to allow all origins on '${bucket}'.`);
        break;
      }

      case 'set-cors-strict': {
        // arg1 = bucket, arg2 = comma-separated allowed origins
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        const origins = arg2 ? arg2.split(',').map((o) => o.trim()) : [];
        if (origins.length === 0) return console.error('❌ At least one origin required (arg2)');
        await client.send(
          new PutBucketCorsCommand({
            Bucket: bucket,
            CORSConfiguration: {
              CORSRules: [
                {
                  AllowedOrigins: origins,
                  AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
                  AllowedHeaders: [
                    'Authorization',
                    'Content-Type',
                    'x-amz-date',
                    'x-amz-content-sha256',
                  ],
                  ExposeHeaders: ['ETag', 'Content-Length'],
                  MaxAgeSeconds: 3000,
                },
              ],
            },
          })
        );
        console.log(`✅ CORS set for origins [${origins.join(', ')}] on '${bucket}'.`);
        break;
      }

      case 'remove-cors': {
        const bucket = arg1 || defaultBucket;
        if (!bucket) return console.error('❌ Bucket name required');
        await client.send(new DeleteBucketCorsCommand({ Bucket: bucket }));
        console.log(`✅ CORS configuration removed from '${bucket}'.`);
        break;
      }

      case 'test': {
        const bucket = defaultBucket;
        try {
          if (bucket) {
            await client.send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 1 }));
            console.log(`✅ S3 Connection SUCCESS. Default bucket '${bucket}' is accessible.`);
          } else {
            await client.send(new ListBucketsCommand({}));
            console.log('✅ S3 Connection SUCCESS. (No default bucket set, but can list buckets)');
          }
        } catch (e: any) {
          console.error(`❌ S3 Connection FAILED: ${e.message}`);
          console.log('\nAvailable buckets:');
          const data = await client.send(new ListBucketsCommand({}));
          data.Buckets?.forEach((b) => console.log(` - ${b.Name}`));
        }
        break;
      }

      default:
        console.error(`Unknown s3 action: ${action}`);
    }
  } catch (err: any) {
    console.error(`❌ S3 error: ${err.message}`);
  }
}

await s3Operation();
