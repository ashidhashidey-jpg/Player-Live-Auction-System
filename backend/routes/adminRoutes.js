console.log("ADMIN ROUTES LOADED");
const express = require('express');
const router = express.Router();

const {
  getAllManagers,
  getManagerById,
  updateManager,
  deleteManager,
  getAllUsers,
  getAuditLogs,
} = require('../controllers/adminController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect, authorize('admin'));

router.get('/managers', getAllManagers);
router.get('/managers/:id', getManagerById);
router.put('/managers/:id', updateManager);
router.delete('/managers/:id', deleteManager);

router.get('/users', getAllUsers);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
