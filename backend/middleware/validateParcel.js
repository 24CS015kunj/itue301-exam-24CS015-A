const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || originHubId.trim() === '') {
    errors.push('Origin hub is required.');
  }

  if (
    !destinationCity ||
    typeof destinationCity !== 'string' ||
    destinationCity.trim().length < 2
  ) {
    errors.push('Destination city is required and must be at least 2 characters.');
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    Number.isNaN(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    errors.push('Weight must be a number between 0.1 and 30 kg.');
  }

  if (!['standard', 'express'].includes(serviceType)) {
    errors.push('Service type must be either "standard" or "express".');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

module.exports = validateParcel;
