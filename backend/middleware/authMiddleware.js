const jwt = require('jsonwebtoken');

function protect(req, res, next) {
  const token = req.header('Authorization');

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);
    req.admin = decoded; //The user's ID Role are now securely attached to the request
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token. ' });
  }
}

//Check if the login user has the correct role level
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    //req.admin.role comes from the token payload we decoded in protect()
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        message: `Access forbidden. Your role (${req.admin?.role || 'None'}) is not authorized.`
      });
    }
    next();
  };
}

module.exports = { protect, authorizeRoles };