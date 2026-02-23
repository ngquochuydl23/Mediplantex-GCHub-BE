import { Router, IRouter } from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  addAppToCategory,
  removeAppFromCategory,
} from '../controllers/categoryController';

const router: IRouter = Router();

router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);
router.post('/:id/apps', addAppToCategory);
router.delete('/:id/apps', removeAppFromCategory);

export default router;
