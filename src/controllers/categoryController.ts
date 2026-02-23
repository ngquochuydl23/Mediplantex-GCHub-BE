import { Request, Response } from 'express';
import Category from '../models/Category';
import { writeAuditLog } from '../utils/auditLogger';

// Get all categories with populated apps
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Category.find().populate('items').sort({ createdAt: 1 });
    res.json({ success: true, data: categories, count: categories.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching categories', error: (err as Error).message });
  }
};

// Get a single category by ID
export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const category = await Category.findById(req.params.id).populate('items');
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching category', error: (err as Error).message });
  }
};

// Create a new category
export const createCategory = async (req: Request, res: Response) => {
  try {
    const category = new Category(req.body);
    const saved = await category.save();

    await writeAuditLog({
      action: 'CATEGORY_CREATED',
      entity: 'Category',
      entityId: saved._id.toString(),
      entityName: saved.label,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Created category "${saved.label}"`,
      ip: req.ip,
    });

    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error creating category', error: (err as Error).message });
  }
};

// Update a category
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await writeAuditLog({
      action: 'CATEGORY_UPDATED',
      entity: 'Category',
      entityId: category._id.toString(),
      entityName: category.label,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Updated category "${category.label}"`,
      metadata: { updatedFields: Object.keys(req.body) },
      ip: req.ip,
    });

    res.json({ success: true, data: category });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error updating category', error: (err as Error).message });
  }
};

// Delete a category
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await writeAuditLog({
      action: 'CATEGORY_DELETED',
      entity: 'Category',
      entityId: req.params.id,
      entityName: category.label,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Deleted category "${category.label}"`,
      ip: req.ip,
    });

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting category', error: (err as Error).message });
  }
};

// Add app to category
export const addAppToCategory = async (req: Request, res: Response) => {
  try {
    const { appId } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { items: appId } },
      { new: true }
    ).populate('items');

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await writeAuditLog({
      action: 'APP_ADDED_TO_CATEGORY',
      entity: 'Category',
      entityId: category._id.toString(),
      entityName: category.label,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Added app to category "${category.label}"`,
      metadata: { appId },
      ip: req.ip,
    });

    res.json({ success: true, data: category });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error adding app to category', error: (err as Error).message });
  }
};

// Remove app from category
export const removeAppFromCategory = async (req: Request, res: Response) => {
  try {
    const { appId } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $pull: { items: appId } },
      { new: true }
    ).populate('items');

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await writeAuditLog({
      action: 'APP_REMOVED_FROM_CATEGORY',
      entity: 'Category',
      entityId: category._id.toString(),
      entityName: category.label,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Removed app from category "${category.label}"`,
      metadata: { appId },
      ip: req.ip,
    });

    res.json({ success: true, data: category });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error removing app from category', error: (err as Error).message });
  }
};
