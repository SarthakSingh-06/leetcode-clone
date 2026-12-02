"use server";
import { prisma } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

async function onBoardUser() {
    try {
        const user = await currentUser();

        if (!user) {
            return {
                success: false,
                error: "No authenticated user found"
            };
        }

        const { id, firstName, lastName, imageUrl, emailAddresses } = user;
        const newUser = await prisma.user.upsert({
            where: {
                clerkId: id
            },
            update: {},
            create: {
                clerkId: id,
                firstName: firstName || null,
                lastName: lastName || null,
                imageUrl: imageUrl || null,
                email: emailAddresses[0]?.emailAddress || ""
            }
        });

        return { ...newUser };
    } catch (error) {
        console.error("Error occurred while onboarding user:", error);
        return {
            success: false,
            error: "Failed to onboard user"
        };
    }
};

async function currentUserRole() {
    try {
        const user = await currentUser();

        if (!user) {
            return {
                success: false,
                error: "No authenticated user found",
            };
        }
        const { id } = user;
        const userRole = await prisma.user.findUnique({
            where: { clerkId: id },
            select: { role: true },
        });

        return userRole?.role;
    } catch (error) {
        console.error("Error occurred while fetching user role:", error);
        return null;
    }
};

async function getCurrentUserData() {
    try {
        const user = await currentUser();

        if (!user) {
            return {
                success: false,
                error: "No authenticated user found"
            };
        }

        const { id } = user;
        const userData = await prisma.user.findUnique({
            where: { clerkId: id },
            select: { id: true, firstName: true, lastName: true, imageUrl: true, email: true },
        });

        return { ...userData };
    } catch (error) {
        console.error("Error occurred while fetching current user data:", error);
        return null;
    }
};

export {
    onBoardUser,
    currentUserRole,
    getCurrentUserData,
};
