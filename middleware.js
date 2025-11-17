// ------------------------ IMPORTS ------------------------
const ExpressError = require('./utils/ExpressError'); // Corrected path
const { listingSchema, reviewSchema } = require('./schema.js'); // import reviewSchema too

// ------------------------ VALIDATION MIDDLEWARE ------------------------
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) {
    const msg = error.details.map(el => el.message).join(', ');
    throw new ExpressError(400, msg);
  } else {
    next();
  }
};

module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    const msg = error.details.map(el => el.message).join(', ');
    throw new ExpressError(400, msg);
  } else {
    next();
  }
};

// ------------------------ AUTHENTICATION MIDDLEWARE ------------------------
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.session.returnTo = req.originalUrl;
    req.flash('error', 'You must be logged in to create listings!');
    return res.redirect('/login');
  }
  next();
};

// ------------------------ REDIRECT URL MIDDLEWARE ------------------------
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};
