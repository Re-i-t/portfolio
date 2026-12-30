// Studio のツール（サイト制作・バナー制作）で共通して使う処理：ブラウザ内への保存とファイルの書き出し
(() => {
  // このブラウザの中（IndexedDB）だけに保存する。どこにも送信しない
  function database(name, stores) {
    const db = new Promise((resolve, reject) => {
      const req = indexedDB.open(name, 1);
      req.onupgradeneeded = () => stores.forEach((s) => req.result.createObjectStore(s));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return async (table, mode, run) => {
      const tx = (await db).transaction(table, mode);
      const req = run(tx.objectStore(table));
      return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve(req?.result);
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
    };
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  // 圧縮なしの ZIP を作る（外部のライブラリを使わないため）
  function crc32(bytes) {
    let c = ~0;
    for (const b of bytes) { c ^= b; for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
    return ~c >>> 0;
  }
  function zip(files) {
    const enc = new TextEncoder();
    const parts = [];
    const index = [];
    let offset = 0;
    const DATE = 0x21; // 1980-01-01（ZIP で表せる最初の日付）
    files.forEach(([name, data]) => {
      const n = enc.encode(name);
      const common = new DataView(new ArrayBuffer(26));
      [[0, 20], [2, 0x800], [4, 0], [6, 0], [8, DATE], [22, n.length], [24, 0]].forEach(([o, v]) => common.setUint16(o, v, true));
      [[10, crc32(data)], [14, data.length], [18, data.length]].forEach(([o, v]) => common.setUint32(o, v, true));
      const shared = new Uint8Array(common.buffer);
      parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), shared, n, data);
      const tail = new DataView(new ArrayBuffer(14));
      tail.setUint32(10, offset, true);
      index.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), shared, new Uint8Array(tail.buffer), n);
      offset += 30 + n.length + data.length;
    });
    const size = index.reduce((s, x) => s + x.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...index, end.buffer], { type: 'application/zip' });
  }

  window.__KIT__ = { database, download, zip };
})();
