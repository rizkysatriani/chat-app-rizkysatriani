import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js";
import cloudinary from "../lib/cloudinary.js";

const prisma = new PrismaClient();

export const signup = async (req, res) => {
    const {email, fullname, password} = req.body

    try {
        if (!email || !fullname || !password) {
            return res.status(400).json({message: "All fields are required"})
        }

        if (password.length < 6) {
            return res.status(400).json({message: "Password must be at least 6 characters"})
        }

        const existringUser = await prisma.user.findUnique({where: {email}})

        if (existringUser) {
            return res.status(400).json({message: "Email already exists"})
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = await prisma.user.create({
            data: {
                email,
                fullname,
                password: hashedPassword
            },
        });

        generateToken(newUser.id, res)

        res.status(201).json({message: "User created successfully", user: {
            id: newUser.id, 
            email: newUser.email, 
            fullname: newUser.fullname,
            profilePict: newUser.profilePict,
        }})
    } catch (error) {
        console.error("Error in signup controller:", error)
        res.status(500).json({message: "Internal server error"})
    }
};

export const login = async (req, res) => {
    const {email, password} = req.body

    try {
        const user = await prisma.user.findUnique({where: { email } })

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({message: "Invalid credentials"})
        }

        generateToken(user.id, res)

        res.status(200).json({
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            profilePict: user.profilePict,
        })
    } catch (error) {
        console.error("Error in login controller:", error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const logout = async (req, res) => {
    try {
        res.cookie("jwt", "", {maxAge: 0})
        res.status(200).json({message: "Logged out successfully"})

    } catch (error) {
        console.error("Error in logout controller:", error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const updateProfile = async (req, res) => {
    const { profilePict } = req.body
    const userId = req.user.id

    try {
        if (!profilePict) {
            return res.status(400).json({message: "Profile picture is required"})
        }

        const uploadResponse = await cloudinary.uploader.upload(profilePict)

        const updatedUser = await prisma.user.update({
            where: {id: userId},
            data: {profilePict: uploadResponse.secure_url}
        })

        res.status(200).json(updatedUser)
    } catch (error) {
        console.error("Error in updateProfile controller:", error)
        res.status(500).json({message: "Internal server error"});
    }
}

export const checkAuth = async (req, res) => {
    try {
        res.status(200).json(req.user)
    } catch (error) {
        console.error("Error in checkAuth controller:", error)
        res.status(500).json({message: "Internal server error"})
    }
}
