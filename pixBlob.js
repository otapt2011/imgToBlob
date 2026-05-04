
  // Full image list – index 0..28 exactly matching data-index in HTML
  const fullImageList = [
    "https://media.pixverse.ai/profile-picture/profile_picture1.jpeg",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fcinematicoutfitposter_260429.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fcinematicoutfitposter_260429.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapex3-4.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapex3-4.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fmythic.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fmythic.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp_newyearquad_251230.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp_newyearquad_251230.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp-mv-251107.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp-mv-251107.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp-graffitiad_251109-%E5%B0%81%E9%9D%A2.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp-graffitiad_251109.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp_theroseandfreedom_251103.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp_theroseandfreedom_251103.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/studio%2Fimg%2Fa6b52dd4-f9f1-4afd-9502-5e7b399c8f9a.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2F82006403-5659-4b27-a627-0bfbf78d026b.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Ffamilyreunion_260201.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Ffamilyreunion_260201.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp_newpole_251023.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fapp_newpole_251023.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/studio%2Fimg%2F44cc7df8-704e-41d1-ab67-5d22bc498b29.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2F9340e806-4df0-416b-99e0-f182ef65376a.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2F4%E6%9C%8821%E6%97%A5+%281%29.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2F4%E6%9C%8821%E6%97%A5+%281%29.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fzhangzhongbao_260202.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fzhangzhongbao_260202.webp?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fappcreepy_smile_250516.jpg?x-oss-process=style/cover-webp",
    "https://media.pixverse.ai/asset%2Ftemplate%2Fappcreepy_smile_250516.webp?x-oss-process=style/cover-webp"
  ];

  let jaferDb = null;
  let dbCreated = false;

  // Helper: compute SHA-256 hash
  async function computeHash(buffer) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,'0')).join('');
  }

  // Create DB and table (in‑memory)
  async function createDatabase() {
    if (!window.JaferSQL) { alertify.error('JaferSQL not loaded'); return false; }
    try {
      await JaferSQL.jaferPreload();
      const db = await JaferSQL.jaferInit();
      db.jaferRun(`CREATE TABLE IF NOT EXISTS images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT UNIQUE,
        hash TEXT UNIQUE,
        blobData BLOB,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);
      jaferDb = db;
      dbCreated = true;
      alertify.success('Database ready');
      document.getElementById('storeAllToDbBtn').disabled = false;
      document.getElementById('exportDbBtn').disabled = false;
      document.getElementById('downloadDbBtn').disabled = false;
      document.getElementById('loadFromDbBtn').disabled = false;
      document.getElementById('saveToOpfsBtn').disabled = false;
      document.getElementById('loadFromOpfsBtn').disabled = false;
      return true;
    } catch(e) { alertify.error('DB creation failed: '+e.message); return false; }
  }

  // Store one blob (silent flag for bulk)
  async function storeBlobToDB(url, blob, silent = false) {
    if (!jaferDb) { 
      if (!silent) alertify.warning('Create DB first'); 
      return { stored: false, duplicate: false, error: true };
    }
    try {
      const arrayBuffer = await blob.arrayBuffer();
      const hash = await computeHash(new Uint8Array(arrayBuffer));
      const existing = jaferDb.jaferGet('SELECT id FROM images WHERE hash = ?', [hash]);
      if (existing) { 
        if (!silent) alertify.notify('⏩ Duplicate, not stored', 'warning', 1500);
        return { stored: false, duplicate: true, error: false };
      }
      const blobUint8 = new Uint8Array(arrayBuffer);
      jaferDb.jaferRun('INSERT INTO images (url, hash, blobData) VALUES (?, ?, ?)', [url, hash, blobUint8]);
      if (!silent) alertify.success('Stored: ' + url.split('/').pop());
      return { stored: true, duplicate: false, error: false };
    } catch(e) { 
      if (!silent) alertify.error('Store error: '+e.message);
      return { stored: false, duplicate: false, error: true };
    }
  }

  async function storeAllToDB() {
    if (!jaferDb) { alertify.warning('Create database first'); return; }
    let storedCount = 0, duplicateCount = 0;
    const cards = document.querySelectorAll('.image-card');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const blobImg = card.querySelector('.blob-img');
      if (blobImg.src && blobImg.src.startsWith('blob:')) {
        try {
          const resp = await fetch(blobImg.src);
          const blob = await resp.blob();
          const url = fullImageList[i];
          const result = await storeBlobToDB(url, blob, true);
          if (result.stored) storedCount++;
          if (result.duplicate) duplicateCount++;
        } catch(e) { console.warn(e); }
      }
    }
    alertify.success(`Stored ${storedCount} image(s) (${duplicateCount} duplicate(s) skipped).`);
  }

  async function exportAndDownloadDB() {
    if (!jaferDb) { alertify.warning('No database'); return; }
    const binary = jaferDb.jaferExport();
    const blob = new Blob([binary], {type: 'application/x-sqlite3'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'pixVimg.sqlite'; a.click();
    URL.revokeObjectURL(url);
    alertify.success('Database exported');
  }

  async function loadFromAssetsFile() {
    if (!window.JaferSQL) { alertify.error('JaferSQL not loaded'); return; }
    try {
      const response = await fetch('/assets/pixVimg.sqlite');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      const db = await JaferSQL.jaferInit(new Uint8Array(arrayBuffer));
      const rows = db.jaferAll('SELECT url, blobData FROM images ORDER BY id ASC');
      if (rows.length === 0) { alertify.message('No images in file'); return; }
      if (jaferDb) try { jaferDb.jaferClose(); } catch(e) {}
      jaferDb = db; dbCreated = true;
      const cards = document.querySelectorAll('.image-card');
      for (let i = 0; i < rows.length && i < cards.length; i++) {
        const row = rows[i];
        const blobUrl = URL.createObjectURL(new Blob([new Uint8Array(row.blobData)], {type: 'image/jpeg'}));
        const blobImg = cards[i].querySelector('.blob-img');
        if (blobImg) {
          if (blobImg.dataset.blobUrl) URL.revokeObjectURL(blobImg.dataset.blobUrl);
          blobImg.src = blobUrl;
          blobImg.dataset.blobUrl = blobUrl;
          const statusSpan = cards[i].querySelector('.status-span');
          if (statusSpan) statusSpan.innerText = 'Blob from file';
          const storeBtn = cards[i].querySelector('.store-single-btn');
          if (storeBtn) storeBtn.disabled = false;
        }
      }
      alertify.success(`Loaded ${rows.length} images from /assets/pixVimg.sqlite`);
      document.getElementById('storeAllToDbBtn').disabled = false;
      document.getElementById('exportDbBtn').disabled = false;
      document.getElementById('downloadDbBtn').disabled = false;
      document.getElementById('loadFromDbBtn').disabled = false;
      document.getElementById('saveToOpfsBtn').disabled = false;
      document.getElementById('loadFromOpfsBtn').disabled = false;
    } catch(err) { alertify.error('Load from /assets failed: '+err.message); }
  }

  async function saveToOPFS() {
    if (!jaferDb) { alertify.warning('No database'); return; }
    try {
      await JaferSQL.saveToOPFS(jaferDb, 'pixVimg_opfs.sqlite');
      alertify.success('Saved to OPFS');
    } catch(e) { alertify.error('OPFS save failed: '+e.message); }
  }

  async function loadFromOPFS() {
    if (!window.JaferSQL) { alertify.error('JaferSQL not loaded'); return; }
    try {
      const db = await JaferSQL.loadFromOPFS('pixVimg_opfs.sqlite');
      if (jaferDb) try { jaferDb.jaferClose(); } catch(e) {}
      jaferDb = db; dbCreated = true;
      const rows = jaferDb.jaferAll('SELECT url, blobData FROM images ORDER BY id ASC');
      const cards = document.querySelectorAll('.image-card');
      for (let i = 0; i < rows.length && i < cards.length; i++) {
        const row = rows[i];
        const blobUrl = URL.createObjectURL(new Blob([new Uint8Array(row.blobData)], {type: 'image/jpeg'}));
        const blobImg = cards[i].querySelector('.blob-img');
        if (blobImg) {
          if (blobImg.dataset.blobUrl) URL.revokeObjectURL(blobImg.dataset.blobUrl);
          blobImg.src = blobUrl;
          blobImg.dataset.blobUrl = blobUrl;
          const statusSpan = cards[i].querySelector('.status-span');
          if (statusSpan) statusSpan.innerText = 'Blob from OPFS';
          const storeBtn = cards[i].querySelector('.store-single-btn');
          if (storeBtn) storeBtn.disabled = false;
        }
      }
      alertify.success(`Loaded ${rows.length} images from OPFS`);
      document.getElementById('storeAllToDbBtn').disabled = false;
      document.getElementById('exportDbBtn').disabled = false;
      document.getElementById('downloadDbBtn').disabled = false;
      document.getElementById('loadFromDbBtn').disabled = false;
      document.getElementById('saveToOpfsBtn').disabled = false;
      document.getElementById('loadFromOpfsBtn').disabled = false;
    } catch(e) { alertify.error('OPFS load failed: '+e.message); }
  }

  // Convert a single image (called from button)
  async function convertOne(btnIndex, btnElement, blobImgElement, statusSpan) {
    const url = fullImageList[btnIndex];
    const originalHtml = btnElement.innerHTML;
    const parent = blobImgElement.parentElement;
    const overlay = parent.querySelector('.overlay');

    btnElement.disabled = true;
    btnElement.innerHTML = '<span class="loading-spinner b"></span> Fetching...';
    statusSpan.innerText = 'Fetching...';
    try {
      const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) throw new Error('Not an image');
      if (blobImgElement.dataset.blobUrl) URL.revokeObjectURL(blobImgElement.dataset.blobUrl);
      const blobUrl = URL.createObjectURL(blob);
      blobImgElement.src = blobUrl;
      blobImgElement.dataset.blobUrl = blobUrl;
      
      overlay.classList.add('hidden');

      statusSpan.innerText = '✓ Blob ready';
      const storeBtn = btnElement.closest('.image-card').querySelector('.store-single-btn');
      if (storeBtn) storeBtn.disabled = false;
      return true;
    } catch(err) {
      blobImgElement.src = '';
      overlay.classList.remove('hidden');
      statusSpan.innerText = '❌ Failed';
      alertify.notify(`❌ ${err.message}`, 'error', 2000);
      return false;
    } finally {
      btnElement.disabled = false;
      btnElement.innerHTML = originalHtml;
      if (statusSpan.innerText === '✓ Blob ready') setTimeout(() => { if(statusSpan.innerText === '✓ Blob ready') statusSpan.innerText = 'Ready'; }, 2000);
    }
  }

  async function convertAllSequentially() {
    const cards = document.querySelectorAll('.image-card');
    if (!cards.length) { alertify.warning('No images'); return; }
    const convertAllBtn = document.getElementById('convertAllBtn');
    const progressBar = document.getElementById('globalProgressBar');
    const progressSpan = document.getElementById('progressText');
    convertAllBtn.disabled = true;
    let completed = 0;
    const total = cards.length;
    progressBar.style.width = '0%';
    progressSpan.innerText = `0 / ${total}`;
    for (let i = 0; i < cards.length; i++) {
      const btn = cards[i].querySelector('.convert-btn');
      const blobImg = cards[i].querySelector('.blob-img');
      const statusSpan = cards[i].querySelector('.status-span');
      if (btn && blobImg && statusSpan) {
        const idx = parseInt(btn.getAttribute('data-index'));
        await convertOne(idx, btn, blobImg, statusSpan);
      }
      completed++;
      progressBar.style.width = `${(completed/total)*100}%`;
      progressSpan.innerText = `${completed} / ${total}`;
      if (i < total-1) await new Promise(r => setTimeout(r, 200));
    }
    convertAllBtn.disabled = false;
    alertify.success(`All conversions done! ${completed}/${total}`);
  }

  function loadFromUrl() {
    const cards = document.querySelectorAll('.image-card');
    for (let i = 0; i < cards.length && i < fullImageList.length; i++) {
      const originalImg = cards[i].querySelector('.original-img');
      if (originalImg) {
        originalImg.src = fullImageList[i];
        const parent = originalImg.parentElement;
        const overlay = parent.querySelector('.overlay');
        overlay.classList.add('hidden');
    }
    }
    alertify.success(`Loaded ${fullImageList.length} original image URLs`);
  }

  // DOMContentLoaded: attach all event listeners
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('createDbBtn').addEventListener('click', createDatabase);
    document.getElementById('storeAllToDbBtn').addEventListener('click', storeAllToDB);
    
    document.getElementById('exportDbBtn').addEventListener('click', exportAndDownloadDB);
    document.getElementById('downloadDbBtn').addEventListener('click', exportAndDownloadDB);
    document.getElementById('loadFromUrlBtn').addEventListener('click', loadFromUrl);
    document.getElementById('loadFromDbBtn').addEventListener('click', loadFromAssetsFile);
    document.getElementById('convertAllBtn').addEventListener('click', convertAllSequentially);
    document.getElementById('saveToOpfsBtn').addEventListener('click', saveToOPFS);
    document.getElementById('loadFromOpfsBtn').addEventListener('click', loadFromOPFS);

    // Attach individual convert button events
    document.querySelectorAll('.convert-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const idx = parseInt(btn.getAttribute('data-index'));
        const card = btn.closest('.image-card');
        const blobImg = card.querySelector('.blob-img');
        const statusSpan = card.querySelector('.status-span');
        if (isNaN(idx)) return;
        await convertOne(idx, btn, blobImg, statusSpan);
      });
    });
    // Attach individual store button events
    
    document.querySelectorAll('.store-single-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!jaferDb) { alertify.warning('Create DB first'); return; }
        const idx = parseInt(btn.getAttribute('data-index'));
        if (isNaN(idx)) return;
        const card = btn.closest('.image-card');
        const blobImg = card.querySelector('.blob-img');
        if (!blobImg.src.startsWith('blob:')) { alertify.warning('Convert image first'); return; }
        const url = fullImageList[idx];
        const resp = await fetch(blobImg.src);
        const blobData = await resp.blob();
        await storeBlobToDB(url, blobData, false);
      });
    });
  });

