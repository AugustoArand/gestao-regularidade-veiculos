import express from 'express';
import VehicleController from '../controllers/VehicleController.js';

const router = express.Router();

// Rotas para veículos
router.get('/vehicles/statistics', VehicleController.getStatistics);
router.get('/vehicles', VehicleController.getAllVehicles);
router.get('/vehicles/:id', VehicleController.getVehicleById);
router.post('/vehicles', VehicleController.createVehicle);
router.put('/vehicles/:id/documents', VehicleController.updateVehicleDocuments);
router.post('/vehicles/:id/fines', VehicleController.addFine);
router.delete('/vehicles/:id/fines/:multaId', VehicleController.payFine);
router.delete('/vehicles/:id', VehicleController.deleteVehicle);

export default router;