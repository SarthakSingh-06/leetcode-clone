import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserRole } from "@/prisma/generated/prisma/enums";
import { getCurrentUserData } from "@/modules/auth/actions";
import { CreateProblemForm } from "@/modules/problems/components/create-problem-form";

async function CreateProblemPage() {

    const user = await getCurrentUserData();

    if (!user || !("role" in user) || user.role !== UserRole.ADMIN) redirect("/");

    return (
        <section className='flex flex-col items-center justify-center  mx-4 my-4'>
            <div className='flex flex-row justify-between items-center w-full'>
                <Link href={"/"}>
                    <Button variant={"outline"} size={"icon"}>
                        <ArrowLeft className='size-4' />
                    </Button>
                </Link>
                <h1 className='text-3xl font-bold text-cyan-400'>Welcome {user?.firstName || 'Admin'}! Create a Problem</h1>
                <ThemeToggle />
            </div>
            <CreateProblemForm />
        </section>
    );
};

export default CreateProblemPage;
