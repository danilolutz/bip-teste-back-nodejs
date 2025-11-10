import HttpError from '../lib/http-error.js';

const validateRequest = schema => (req, res, next) => {
  const data = {
    body: req.body,
    params: req.params,
    query: req.query,
  };

  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    throw new HttpError(400, 'Validation error', error.details);
  }

  Object.assign(req, {
    body: value.body || {},
    params: value.params || {},
    query: value.query || {},
  });

  next();
};

export default validateRequest;
