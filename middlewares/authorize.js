const ROLES = {
  user: ["products:read", "orders:create", "profile:update"],
  moderator: ["products:read", "products:update", "reviews:approve"],
  admin: ["*"], // All permissions
};

export function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden. Insufficient permissions.",
      });
    }

    next();
  };
}

export function authorizePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: false,
        message: "Authentication required",
      });
    }

    const userPermission = ROLES[req.user.role] || [];

    if (userPermission.includes("*")) {
      return next();
    }

    if (!userPermission.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: `Permission denied: ${permission} required`,
      });
    }
    next();
  };
}
