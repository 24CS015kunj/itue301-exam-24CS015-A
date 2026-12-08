const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const ALLOWED_NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const generateTrackingId = () => {
  const timestampPart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SP-${timestampPart}-${randomPart}`;
};

const findParcelByIdOrTrackingId = async (idOrTracking) => {
  if (mongoose.Types.ObjectId.isValid(idOrTracking)) {
    const byId = await Parcel.findById(idOrTracking);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: idOrTracking });
};

// POST /api/v1/parcels
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Verify origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Selected origin hub was not found.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.',
      });
    }

    // Calculate charge strictly on the server (ignore any client-sent charge)
    const weight = Number(weightKg);
    const multiplier = serviceType === 'express' ? 1.5 : 1;
    const charge = Math.round((50 + 20 * weight) * multiplier);

    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: weight,
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city');

    // Fetch customer email for async notification event
    const customer = await Customer.findById(req.user.id).select('email');

    // Emit event asynchronously; do not await notification before responding
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown@swiftparcel.in',
    });

    res.status(201).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/parcels/my
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcels,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/parcels (Agent/Admin only - for managing parcels in AgentPanel)
const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

    res.status(200).json({
      success: true,
      parcels,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/parcels/:id/cancel
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTrackingId(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    // Ensure customers can only cancel their own parcels
    if (
      req.user.role === 'customer' &&
      parcel.customerId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with "booked" status can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/parcels/:id/status
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Target status is required.',
      });
    }

    const parcel = await findParcelByIdOrTrackingId(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const expectedNext = ALLOWED_NEXT_STATUS[parcel.status];

    if (!expectedNext || expectedNext !== status) {
      return res.status(400).json({
        success: false,
        message: expectedNext
          ? `Invalid status transition from "${parcel.status}" to "${status}". Expected "${expectedNext}".`
          : `Parcel with status "${parcel.status}" cannot be transitioned further.`,
      });
    }

    parcel.status = status;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
};
