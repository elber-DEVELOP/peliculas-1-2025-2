const fs = require('fs').promises;
const os = require('os');
const path = require('path');

const collectionNames = ['medias', 'generos', 'directores', 'productoras', 'tipos'];
const relationCollections = {
  genero_id: 'generos',
  director_id: 'directores',
  productora_id: 'productoras',
  tipo_id: 'tipos'
};
const dataDirectory = process.env.VERCEL === '1'
  ? os.tmpdir()
  : path.join(__dirname, '..', '..', 'data');
const dataFile = path.join(dataDirectory, 'catalog.json');
let writeQueue = Promise.resolve();
let tempFileCounter = 0;

function emptyDatabase() {
  return Object.fromEntries(collectionNames.map((name) => [name, []]));
}

async function readDatabase() {
  try {
    const contents = await fs.readFile(dataFile, 'utf8');
    const database = JSON.parse(contents);
    for (const name of collectionNames) {
      if (!Array.isArray(database[name])) {
        throw new Error('El archivo local del catálogo tiene un formato inválido.');
      }
    }
    return database;
  } catch (error) {
    if (error.code === 'ENOENT') return emptyDatabase();
    throw error;
  }
}

async function writeDatabase(database) {
  await fs.mkdir(dataDirectory, { recursive: true });
  tempFileCounter += 1;
  const tempFile = `${dataFile}.${process.pid}.${tempFileCounter}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(database, null, 2), 'utf8');
  await fs.rename(tempFile, dataFile);
}

function serializeRecord(record) {
  return JSON.parse(JSON.stringify(record.toObject({ versionKey: false })));
}

function ensureUnique(Model, database, collection, record, excludedId) {
  for (const [keys, options] of Model.schema.indexes()) {
    if (!options.unique || Object.keys(keys).length !== 1) continue;
    const field = Object.keys(keys)[0];
    const value = record[field];
    if (value == null) continue;

    const exists = database[collection].some((item) =>
      item._id !== excludedId && item[field] === value
    );
    if (exists) {
      const error = new Error(`Ya existe un registro con ${field}: ${value}`);
      error.code = 11000;
      throw error;
    }
  }
}

function populateRecord(record, database, populate) {
  if (!record || !populate.length) return record;
  const populated = { ...record };
  for (const field of populate) {
    const relationCollection = relationCollections[field];
    const relationId = record[field];
    if (!relationCollection || !relationId) continue;
    populated[field] = database[relationCollection].find(
      (item) => item._id === String(relationId)
    ) || null;
  }
  return populated;
}

function withWriteLock(operation) {
  const result = writeQueue.then(async () => {
    const database = await readDatabase();
    const value = await operation(database);
    await writeDatabase(database);
    return value;
  });
  writeQueue = result.catch(() => {});
  return result;
}

async function getAll(collection, populate = []) {
  await writeQueue;
  const database = await readDatabase();
  return database[collection]
    .slice()
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map((record) => populateRecord(record, database, populate));
}

async function getById(collection, id, populate = []) {
  await writeQueue;
  const database = await readDatabase();
  const record = database[collection].find((item) => item._id === String(id));
  return populateRecord(record || null, database, populate);
}

async function validateRecord(Model, data, existing) {
  const record = existing ? Model.hydrate(existing) : new Model();
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    record.set(data);
  } else {
    const error = new Error('El cuerpo de la solicitud debe ser un objeto.');
    error.status = 400;
    throw error;
  }

  await record.validate();

  const serialized = serializeRecord(record);
  const now = new Date().toISOString();
  serialized.createdAt = existing ? existing.createdAt : now;
  serialized.updatedAt = now;
  return serialized;
}

async function create(collection, Model, data) {
  return withWriteLock(async (database) => {
    const record = await validateRecord(Model, data);
    ensureUnique(Model, database, collection, record);
    database[collection].push(record);
    return record;
  });
}

async function update(collection, Model, id, data) {
  return withWriteLock(async (database) => {
    const index = database[collection].findIndex((item) => item._id === String(id));
    if (index === -1) return null;
    const record = await validateRecord(Model, data, database[collection][index]);
    ensureUnique(Model, database, collection, record, String(id));
    database[collection][index] = record;
    return record;
  });
}

async function remove(collection, id, protectFromMedia) {
  return withWriteLock((database) => {
    if (protectFromMedia && database.medias.some((item) =>
      String(item[protectFromMedia]) === String(id)
    )) {
      const error = new Error('No se puede eliminar porque está asociado a películas o series.');
      error.code = 'REFERENCE_CONFLICT';
      throw error;
    }

    const index = database[collection].findIndex((item) => item._id === String(id));
    if (index === -1) return null;
    database[collection].splice(index, 1);
    return true;
  });
}

module.exports = { create, getAll, getById, remove, update };
