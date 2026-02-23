import { Request, Response } from 'express';
import App from '../models/App';
import { writeAuditLog } from '../utils/auditLogger';

// Get all apps (paginated if page/limit query provided, otherwise returns all)
export const getApps = async (req: Request, res: Response) => {
  try {
    const { status, role, search, type, page, limit } = req.query;

    const filter: Record<string, any> = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (type && type !== 'all') {
      filter.type = type;
    }

    if (role) {
      filter.allowedRoles = { $in: [role] };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { url: { $regex: search, $options: 'i' } },
      ];
    }

    // If page & limit are provided, paginate; otherwise return all
    if (page && limit) {
      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.max(1, Math.min(100, parseInt(limit as string, 10) || 10));
      const skip = (pageNum - 1) * limitNum;

      const [apps, total] = await Promise.all([
        App.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
        App.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / limitNum);

      return res.json({
        success: true,
        data: apps,
        count: apps.length,
        total,
        page: pageNum,
        totalPages,
      });
    }

    const apps = await App.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: apps, count: apps.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching apps', error: (err as Error).message });
  }
};

// Get single app by ID
export const getAppById = async (req: Request, res: Response) => {
  try {
    const app = await App.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ success: false, message: 'App not found' });
    }
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching app', error: (err as Error).message });
  }
};

// Create a new app
export const createApp = async (req: Request, res: Response) => {
  try {
    const app = new App(req.body);
    const savedApp = await app.save();

    await writeAuditLog({
      action: 'APP_REGISTERED',
      entity: 'App',
      entityId: savedApp._id.toString(),
      entityName: savedApp.title,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Registered new app "${savedApp.title}" (${savedApp.url})`,
      metadata: { url: savedApp.url, type: savedApp.type, status: savedApp.status },
      ip: req.ip,
    });

    res.status(201).json({ success: true, data: savedApp });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error creating app', error: (err as Error).message });
  }
};

// Update an app
export const updateApp = async (req: Request, res: Response) => {
  try {
    const app = await App.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!app) {
      return res.status(404).json({ success: false, message: 'App not found' });
    }

    await writeAuditLog({
      action: 'APP_UPDATED',
      entity: 'App',
      entityId: app._id.toString(),
      entityName: app.title,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Updated app "${app.title}"`,
      metadata: { updatedFields: Object.keys(req.body) },
      ip: req.ip,
    });

    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error updating app', error: (err as Error).message });
  }
};

// Delete an app
export const deleteApp = async (req: Request, res: Response) => {
  try {
    const app = await App.findByIdAndDelete(req.params.id);
    if (!app) {
      return res.status(404).json({ success: false, message: 'App not found' });
    }

    await writeAuditLog({
      action: 'APP_UNREGISTERED',
      entity: 'App',
      entityId: req.params.id,
      entityName: app.title,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Unregistered app "${app.title}" (${app.url})`,
      ip: req.ip,
    });

    res.json({ success: true, message: 'App deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting app', error: (err as Error).message });
  }
};

// Update app status
export const updateAppStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    if (!['online', 'offline', 'maintenance'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const app = await App.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!app) {
      return res.status(404).json({ success: false, message: 'App not found' });
    }

    await writeAuditLog({
      action: 'APP_STATUS_CHANGED',
      entity: 'App',
      entityId: app._id.toString(),
      entityName: app.title,
      actor: req.headers['x-user'] as string || 'admin',
      details: `Changed status of "${app.title}" to ${status}`,
      metadata: { newStatus: status },
      ip: req.ip,
    });

    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Error updating app status', error: (err as Error).message });
  }
};
