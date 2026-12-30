// Cloudflare sends static files whole, but Safari and iPhones ask for videos in
// parts (HTTP Range). This small Worker answers those requests for .mp4 files.
// Every other file is served by Cloudflare directly (see wrangler.jsonc).

function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (!m[1] && !m[2])) return null; // not a single range: send the whole file
  let start, end;
  if (!m[1]) {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
    if (Number(m[2]) === 0) return 'invalid';
  } else {
    start = Number(m[1]);
    end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (m[2] && Number(m[2]) < start) return null;
  }
  return start >= size ? 'invalid' : { start, end };
}

async function copyPart(body, writable, start, end) {
  const reader = body.getReader();
  const writer = writable.getWriter();
  let pos = 0;
  try {
    while (pos <= end) {
      const { done, value } = await reader.read();
      if (done) break;
      const from = Math.max(0, start - pos);
      const to = Math.min(value.length, end + 1 - pos);
      if (from < to) await writer.write(value.subarray(from, to));
      pos += value.length;
    }
    await writer.close();
  } catch (e) {
    await writer.abort(e).catch(() => {});
  } finally {
    await reader.cancel().catch(() => {});
  }
}

// Cloudflare does not tell the Worker how big a file is, so count it once and
// remember it for this version of the file.
const sizes = new Map();

async function sizeOf(request, env, etag) {
  if (etag && sizes.has(etag)) return sizes.get(etag);
  const file = await env.ASSETS.fetch(new Request(request.url));
  let size = 0;
  const reader = file.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
  }
  if (etag) sizes.set(etag, size);
  return size;
}

export default {
  async fetch(request, env, ctx) {
    const range = request.headers.get('Range');
    const ifRange = request.headers.get('If-Range');
    const file = await env.ASSETS.fetch(request);
    if (file.status !== 200) return file;

    const etag = file.headers.get('ETag');
    const headers = new Headers(file.headers);
    headers.set('Accept-Ranges', 'bytes');
    const whole = () => new Response(file.body, { status: 200, headers });
    if (request.method !== 'GET' || !range || (ifRange && ifRange !== etag)) return whole();

    const size = await sizeOf(request, env, etag);
    const part = parseRange(range, size);
    if (!part) return whole();

    if (part === 'invalid') {
      await file.body.cancel();
      headers.delete('Content-Length');
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }

    const length = part.end - part.start + 1;
    headers.set('Content-Range', `bytes ${part.start}-${part.end}/${size}`);
    headers.set('Content-Length', String(length));
    const { readable, writable } = new FixedLengthStream(length);
    ctx.waitUntil(copyPart(file.body, writable, part.start, part.end));
    return new Response(readable, { status: 206, headers });
  },
};
