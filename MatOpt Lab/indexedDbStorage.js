const DB_NAME = "sci-data-ml-workspace";
const DB_VERSION = 1;
const PROJECT_STORE = "projects";

let dbPromise;

function openDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error("IndexedDB is not available in this browser context."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROJECT_STORE)) {
        const store = db.createObjectStore(PROJECT_STORE, { keyPath: "projectId" });
        store.createIndex("projectName", "projectName", { unique: false });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open IndexedDB."));
    request.onblocked = () => reject(new Error("IndexedDB upgrade is blocked by another tab."));
  });

  return dbPromise;
}

function runTransaction(mode, callback) {
  return openDatabase().then((db) => new Promise((resolve, reject) => {
    const transaction = db.transaction(PROJECT_STORE, mode);
    const store = transaction.objectStore(PROJECT_STORE);
    const request = callback(store);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB request failed."));
    transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed."));
  }));
}

async function getAllProjects() {
  const projects = await runTransaction("readonly", (store) => store.getAll());
  return projects.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

async function getProject(projectId) {
  return runTransaction("readonly", (store) => store.get(projectId));
}

async function saveProject(project) {
  return runTransaction("readwrite", (store) => store.put(project));
}

async function deleteProject(projectId) {
  return runTransaction("readwrite", (store) => store.delete(projectId));
}

async function clearProjects() {
  return runTransaction("readwrite", (store) => store.clear());
}
