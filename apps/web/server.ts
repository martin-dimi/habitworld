/**
 * TanStack Start production server (Bun).
 * Adapted from the official start-bun example.
 * Serves static assets from dist/client and routes everything else
 * through the built TanStack Start handler at dist/server/server.js.
 */

import path from 'node:path';

const SERVER_PORT = Number(process.env.PORT ?? 3000);
const CLIENT_DIRECTORY = './dist/client';
const SERVER_ENTRY_POINT = './dist/server/server.js';

const MAX_PRELOAD_BYTES = Number(
  process.env.ASSET_PRELOAD_MAX_SIZE ?? 5 * 1024 * 1024,
);
const ENABLE_ETAG = (process.env.ASSET_PRELOAD_ENABLE_ETAG ?? 'true') === 'true';
const ENABLE_GZIP = (process.env.ASSET_PRELOAD_ENABLE_GZIP ?? 'true') === 'true';
const GZIP_MIN_BYTES = Number(process.env.ASSET_PRELOAD_GZIP_MIN_SIZE ?? 1024);
const GZIP_TYPES = (
  process.env.ASSET_PRELOAD_GZIP_MIME_TYPES ??
  'text/,application/javascript,application/json,application/xml,image/svg+xml'
)
  .split(',')
  .map((v) => v.trim())
  .filter(Boolean);

function computeEtag(data: Uint8Array): string {
  const hash = Bun.hash(data);
  return `W/"${hash.toString(16)}-${data.byteLength.toString()}"`;
}

function isMimeTypeCompressible(mimeType: string): boolean {
  return GZIP_TYPES.some((type) =>
    type.endsWith('/') ? mimeType.startsWith(type) : mimeType === type,
  );
}

function compressDataIfAppropriate(
  data: Uint8Array,
  mimeType: string,
): Uint8Array | undefined {
  if (!ENABLE_GZIP) return undefined;
  if (data.byteLength < GZIP_MIN_BYTES) return undefined;
  if (!isMimeTypeCompressible(mimeType)) return undefined;
  try {
    return Bun.gzipSync(data.buffer as ArrayBuffer);
  } catch {
    return undefined;
  }
}

interface InMemoryAsset {
  raw: Uint8Array;
  gz?: Uint8Array;
  etag?: string;
  type: string;
  immutable: boolean;
}

function createResponseHandler(
  asset: InMemoryAsset,
): (req: Request) => Response {
  return (req: Request) => {
    const headers: Record<string, string> = {
      'Content-Type': asset.type,
      'Cache-Control': asset.immutable
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600',
    };

    if (ENABLE_ETAG && asset.etag) {
      const ifNone = req.headers.get('if-none-match');
      if (ifNone && ifNone === asset.etag) {
        return new Response(null, {
          status: 304,
          headers: { ETag: asset.etag },
        });
      }
      headers.ETag = asset.etag;
    }

    if (
      ENABLE_GZIP &&
      asset.gz &&
      req.headers.get('accept-encoding')?.includes('gzip')
    ) {
      headers['Content-Encoding'] = 'gzip';
      headers['Content-Length'] = String(asset.gz.byteLength);
      return new Response(new Uint8Array(asset.gz), { status: 200, headers });
    }

    headers['Content-Length'] = String(asset.raw.byteLength);
    return new Response(new Uint8Array(asset.raw), { status: 200, headers });
  };
}

async function initializeStaticRoutes(clientDirectory: string) {
  const routes: Record<string, (req: Request) => Response | Promise<Response>> =
    {};
  const glob = new Bun.Glob('**/*');

  for await (const relativePath of glob.scan({ cwd: clientDirectory })) {
    const filepath = path.join(clientDirectory, relativePath);
    const route = `/${relativePath.split(path.sep).join(path.posix.sep)}`;
    const file = Bun.file(filepath);

    if (!(await file.exists()) || file.size === 0) continue;

    const type = file.type || 'application/octet-stream';

    if (file.size <= MAX_PRELOAD_BYTES) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const gz = compressDataIfAppropriate(bytes, type);
      const etag = ENABLE_ETAG ? computeEtag(bytes) : undefined;
      routes[route] = createResponseHandler({
        raw: bytes,
        gz,
        etag,
        type,
        immutable: true,
      });
    } else {
      routes[route] = () =>
        new Response(Bun.file(filepath), {
          headers: {
            'Content-Type': type,
            'Cache-Control': 'public, max-age=3600',
          },
        });
    }
  }

  return routes;
}

async function initializeServer() {
  const serverModule = (await import(SERVER_ENTRY_POINT)) as {
    default: { fetch: (request: Request) => Response | Promise<Response> };
  };
  const handler = serverModule.default;

  const routes = await initializeStaticRoutes(CLIENT_DIRECTORY);

  const server = Bun.serve({
    port: SERVER_PORT,
    routes: {
      ...routes,
      '/*': (req: Request) => {
        try {
          return handler.fetch(req);
        } catch (error) {
          console.error('[server]', error);
          return new Response('Internal Server Error', { status: 500 });
        }
      },
    },
    error(error) {
      console.error('[server]', error);
      return new Response('Internal Server Error', { status: 500 });
    },
  });

  console.log(`web listening on http://localhost:${server.port}`);
}

initializeServer().catch((error: unknown) => {
  console.error('[server] failed to start:', error);
  process.exit(1);
});
