const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all Auction Managers
 * @route   GET /api/v1/admin/managers
 * @access  Private (Admin)
 */
const getAllManagers = asyncHandler(async (req, res) => {
  const managers = await User.find({ role: 'manager' }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, managers, 'Managers fetched successfully.'));
});

/**
 * @desc    Get single manager by id
 * @route   GET /api/v1/admin/managers/:id
 * @access  Private (Admin)
 */
const getManagerById = asyncHandler(async (req, res) => {
  const manager = await User.findOne({ _id: req.params.id, role: 'manager' });
  if (!manager) throw new ApiError(404, 'Manager not found.');
  res.status(200).json(new ApiResponse(200, manager, 'Manager fetched successfully.'));
});

/**
 * @desc    Update a manager's details (name, phone, active status)
 * @route   PUT /api/v1/admin/managers/:id
 * @access  Private (Admin)
 */
const updateManager = asyncHandler(async (req, res) => {
  const { name, phone, isActive } = req.body;

  const manager = await User.findOne({ _id: req.params.id, role: 'manager' });
  if (!manager) throw new ApiError(404, 'Manager not found.');

  if (name !== undefined) manager.name = name;
  if (phone !== undefined) manager.phone = phone;
  if (isActive !== undefined) manager.isActive = isActive;

  await manager.save();

  await AuditLog.create({
    actor: req.user._id,
    action: 'UPDATE_MANAGER',
    entityType: 'User',
    entityId: manager._id,
    details: req.body,
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, manager, 'Manager updated successfully.'));
});

/**
 * @desc    Delete (deactivate) a manager account
 * @route   DELETE /api/v1/admin/managers/:id
 * @access  Private (Admin)
 */
const deleteManager = asyncHandler(async (req, res) => {
  const manager = await User.findOne({ _id: req.params.id, role: 'manager' });
  if (!manager) throw new ApiError(404, 'Manager not found.');

  await manager.deleteOne();

  await AuditLog.create({
    actor: req.user._id,
    action: 'DELETE_MANAGER',
    entityType: 'User',
    entityId: manager._id,
    details: { email: manager.email },
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, null, 'Manager deleted successfully.'));
});

/**
 * @desc    Get all users in the system (any role) with optional role filter
 * @route   GET /api/v1/admin/users?role=player
 * @access  Private (Admin)
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
      'Users fetched successfully.'
    )
  );
});

/**
 * @desc    Get audit logs, optionally filtered by entityType/actor
 * @route   GET /api/v1/admin/audit-logs
 * @access  Private (Admin)
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.entityType) filter.entityType = req.query.entityType;
  if (req.query.actor) filter.actor = req.query.actor;

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, { logs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }, 'Audit logs fetched.')
  );
});

module.exports = {
  getAllManagers,
  getManagerById,
  updateManager,
  deleteManager,
  getAllUsers,
  getAuditLogs,
};
