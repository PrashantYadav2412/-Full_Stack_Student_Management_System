import { Router } from 'express';
import { createStudentController } from '../controllers/studentController.js';

/**
 * Mounts RESTful student CRUD, search, and CSV export endpoints.
 */
export function createStudentRouter(repository) {
  const router = Router();
  const controller = createStudentController(repository);

  router.get('/', controller.list);
  router.get('/export', controller.exportCsv);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
