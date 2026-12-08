const Hub = require('../models/Hub');
const cache = require('../utils/cache');

const HUBS_CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs
const getAllHubs = async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      hubs,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/hubs/:id
const updateHub = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isOperational, name, city, pincode } = req.body;

    const updates = {};
    if (typeof isOperational === 'boolean') {
      updates.isOperational = isOperational;
    }
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid hub fields provided for update.',
      });
    }

    const hub = await Hub.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    // Invalidate hubs cache when an agent updates a hub
    cache.del(HUBS_CACHE_KEY);

    res.status(200).json({
      success: true,
      hub,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllHubs,
  updateHub,
};
