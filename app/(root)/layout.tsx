import { ReactNode } from "react";

import { Navbar } from "@/modules/home/components/Navbar";
import { currentUserRole } from "@/modules/auth/actions";

async function RootLayout(
    { children }: { children: ReactNode }
) {
  const UserRole = await currentUserRole();

  return (
    <main className="flex min-h-screen flex-col">
      <Navbar userRole={UserRole}/>
      <div className="flex flex-1 flex-col px-bujn4 pb-4">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background dark:bg-[radial-gradient(#393e4a_1px,transparent_1px)] dark:bg-size-[16px_16px] bg-[radial-gradient(#dadde2_1px,transparent_1px)] bg-size-[16px_16px]" />
      </div>
      {children}
    </main>
  )
}

export default RootLayout;
