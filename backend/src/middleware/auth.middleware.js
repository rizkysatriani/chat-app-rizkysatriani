import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const protectRoute = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;

        if (!token) {
            return res.status(401).json({message: "Unauthorized - No Token Provided"});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (!decoded || !decoded.userId) {
            return res.status(401).json({message: "Unauthorized - Invalid Token"});
        }

        const user = await prisma.user.findUnique({
            where: {id: decoded.userId},
            select: {
                id: true,
                email: true,
                fullname: true,
                profilePict: true,
                createdAt: true,
                updatedAt: true
            },
        });

        if (!user) {
            return res.status(401).json({message: "User Not Found"});
        }

        req.user = user
        next()
    } catch (error) {
        console.error('Error in protectRoute middleware:', error);
        res.status(500).json({message: "Internal server error"});
    }
}
