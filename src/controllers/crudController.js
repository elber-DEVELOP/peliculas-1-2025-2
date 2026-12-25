const Media = require('../models/media');
const fileStore = require('../storage/fileStore');

function createCrudController(Model, {
  collection,
  populate = [],
  protectFromMedia
} = {}) {
  const useMongo = () => process.env.DATA_STORE === 'mongo';
  const withRelations = (query) => populate.reduce(
    (result, relation) => result.populate(relation),
    query
  );

  return {
    async getAll(req, res) {
      if (!useMongo()) {
        return res.json(await fileStore.getAll(collection, populate));
      }
      const records = await withRelations(Model.find()).sort({ createdAt: -1 });
      res.json(records);
    },
    async getById(req, res) {
      if (!useMongo()) {
        const record = await fileStore.getById(collection, req.params.id, populate);
        if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
        return res.json(record);
      }
      const record = await withRelations(Model.findById(req.params.id));
      if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
      res.json(record);
    },
    async create(req, res) {
      if (!useMongo()) {
        const record = await fileStore.create(collection, Model, req.body);
        return res.status(201).json(record);
      }
      const record = await Model.create(req.body);
      res.status(201).json(record);
    },
    async update(req, res) {
      if (!useMongo()) {
        const record = await fileStore.update(collection, Model, req.params.id, req.body);
        if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
        return res.json(record);
      }
      const record = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });
      if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
      res.json(record);
    },
    async delete(req, res) {
      if (!useMongo()) {
        const deleted = await fileStore.remove(collection, req.params.id, protectFromMedia);
        if (!deleted) return res.status(404).json({ error: 'Registro no encontrado' });
        return res.json({ eliminado: true });
      }
      if (protectFromMedia && await Media.exists({ [protectFromMedia]: req.params.id })) {
        return res.status(409).json({ error: 'No se puede eliminar porque está asociado a películas o series' });
      }
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) return res.status(404).json({ error: 'Registro no encontrado' });
      res.json({ eliminado: true });
    }
  };
}

module.exports = createCrudController;
