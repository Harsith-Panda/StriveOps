require("dotenv").config();
const jwt = require("jsonwebtoken");
const { PrismaClient} = require('@prisma/client');
const prisma = new PrismaClient();

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
};

const roleMiddleware = (role) => async (req, res, next) => {
    const membership = await prisma.academyMembership.findFirst({
        where: {
          userId: req.user.userId,
          academyId: req.params.academyId,
          role,
          approved: true,
        },
      });

      if (!membership) return res.status(403).json({ message: "Forbidden" });

      next();
}

module.export = {authMiddleware, roleMiddleware}
