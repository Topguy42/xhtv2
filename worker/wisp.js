/* global WebSocketPair */
const CONNECT = 0x01;
const DATA = 0x02;
const CONTINUE = 0x03;
const CLOSE = 0x04;

const REASON = { VOLUNTARY: 0x02, UNEXPECTED: 0x03, INVALID: 0x41, UNREACHABLE: 0x42 };

const BUFFER_SIZE = 128;
const MAX_STREAMS = 128;
const CHUNK_SIZE = 64 * 1024;

const decoder = new TextDecoder();

function packet(type, streamId, payload = new Uint8Array(0)) {
  const out = new Uint8Array(5 + payload.length);
  const view = new DataView(out.buffer);
  view.setUint8(0, type);
  view.setUint32(1, streamId, true);
  out.set(payload, 5);
  return out;
}

const continuePacket = streamId => {
  const payload = new Uint8Array(4);
  new DataView(payload.buffer).setUint32(0, BUFFER_SIZE, true);
  return packet(CONTINUE, streamId, payload);
};

export function handleWisp(connect) {
  const [client, server] = Object.values(new WebSocketPair());
  server.binaryType = 'arraybuffer';
  server.accept();

  const streams = new Map();

  const send = data => {
    try {
      server.send(data);
    } catch {
      /* socket already closed */
    }
  };

  const closeStream = (id, reason, notify = true) => {
    const stream = streams.get(id);
    if (!stream) return;
    streams.delete(id);
    try {
      stream.socket.close();
    } catch {
      /* socket already closed */
    }
    if (notify) send(packet(CLOSE, id, new Uint8Array([reason])));
  };

  const pump = async (id, stream) => {
    const reader = stream.socket.readable.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (let i = 0; i < value.length; i += CHUNK_SIZE) {
          send(packet(DATA, id, value.subarray(i, i + CHUNK_SIZE)));
        }
      }
      closeStream(id, REASON.VOLUNTARY);
    } catch {
      closeStream(id, stream.opened ? REASON.UNEXPECTED : REASON.UNREACHABLE);
    }
  };

  const open = (id, payload) => {
    if (streams.has(id) || streams.size >= MAX_STREAMS) {
      return send(packet(CLOSE, id, new Uint8Array([REASON.INVALID])));
    }
    if (payload.length < 3 || payload[0] !== 0x01) {
      return send(packet(CLOSE, id, new Uint8Array([REASON.INVALID])));
    }

    const port = new DataView(payload.buffer, payload.byteOffset).getUint16(1, true);
    const hostname = decoder.decode(payload.subarray(3));

    let socket;
    try {
      socket = connect({ hostname, port });
    } catch {
      return send(packet(CLOSE, id, new Uint8Array([REASON.UNREACHABLE])));
    }

    const stream = { socket, writer: socket.writable.getWriter(), queue: Promise.resolve(), opened: false };
    streams.set(id, stream);
    socket.opened.then(
      () => {
        stream.opened = true;
      },
      () => closeStream(id, REASON.UNREACHABLE)
    );
    send(continuePacket(id));
    pump(id, stream);
  };

  const write = (id, payload) => {
    const stream = streams.get(id);
    if (!stream) return;
    stream.queue = stream.queue
      .then(() => stream.writer.write(payload))
      .then(() => {
        if (streams.get(id) === stream) send(continuePacket(id));
      })
      .catch(() => closeStream(id, REASON.UNEXPECTED));
  };

  server.addEventListener('message', event => {
    if (!(event.data instanceof ArrayBuffer) || event.data.byteLength < 5) return;
    const bytes = new Uint8Array(event.data);
    const type = bytes[0];
    const id = new DataView(event.data).getUint32(1, true);
    const payload = bytes.subarray(5);

    if (type === CONNECT) open(id, payload);
    else if (type === DATA) write(id, payload);
    else if (type === CLOSE) closeStream(id, REASON.VOLUNTARY, false);
  });

  const shutdown = () => {
    for (const id of [...streams.keys()]) closeStream(id, REASON.VOLUNTARY, false);
  };
  server.addEventListener('close', shutdown);
  server.addEventListener('error', shutdown);

  send(continuePacket(0));

  return new Response(null, { status: 101, webSocket: client });
}
